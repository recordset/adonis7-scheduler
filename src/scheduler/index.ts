import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { RuntimeException } from '../exceptions/index.js'
import { BaseTask, type LoggerService } from './task.js'
import NodeSchedule from 'node-schedule'
import cronstrue from 'cronstrue'
import type { ApplicationService } from '@adonisjs/core/types'
import type { SchedulerConfig } from '../types/config.js'

export default class Scheduler {
  private appRootPath: string
  private tasksPath: string
  private registeredTasks: BaseTask[]
  private logger: LoggerService
  private app: ApplicationService

  constructor(logger: LoggerService, app: ApplicationService) {
    this.app = app
    // Handle appRoot as both string (v6) and URL (v7)
    this.appRootPath =
      typeof this.app.appRoot === 'string'
        ? this.app.appRoot
        : this.app.appRoot instanceof URL
          ? fileURLToPath(this.app.appRoot)
          : String(this.app.appRoot)

    this.registeredTasks = []
    this.tasksPath = ''
    this.logger = logger

    this._configureTasksPath()
  }

  private _configureTasksPath() {
    const config = this.app.config.get<SchedulerConfig>('scheduler')
    const configTasksPath = config?.tasksPath || 'app/tasks'

    this.tasksPath = path.join(this.appRootPath, configTasksPath)
    this.tasksPath = path.normalize(this.tasksPath)
  }

  private async _fetchTask(task: typeof BaseTask) {
    const taskInstance = await this.app.container.make(task)

    taskInstance.init(this.appRootPath + '/tmp/adonis7-scheduler/locks', this.logger)

    const taskInstanceConstructor = taskInstance.constructor as typeof BaseTask

    if (!('schedule' in taskInstanceConstructor)) {
      throw RuntimeException.undefinedTaskSchedule(task.constructor.name)
    }

    if (!('handle' in taskInstance)) {
      throw RuntimeException.undefinedTaskHandle(task.constructor.name)
    }

    this.registeredTasks.push(taskInstance)

    const locked = await taskInstance.locker.check()
    if (locked) {
      await taskInstance.locker.unlock()
    }

    const humanCron = cronstrue.toString(taskInstanceConstructor.schedule)

    NodeSchedule.scheduleJob(
      taskInstanceConstructor.schedule,
      taskInstance._run.bind(taskInstance)
    )

    this.logger.info(
      `Task ${taskInstanceConstructor.name} registered with schedule ${taskInstanceConstructor.schedule} (${humanCron})`
    )
  }

  public getRegisteredTasks() {
    return this.registeredTasks
  }

  public async run(taskClasses: Array<typeof BaseTask> = []) {
    this.logger.info('Scanning tasks path %s', this.tasksPath)

    if (taskClasses.length === 0) {
      try {
        const taskFiles = fs.readdirSync(this.tasksPath)

        for (const file of taskFiles) {
          const isAllowed =
            ['.js', '.ts'].includes(path.extname(file)) && !file.includes('.map')
          if (isAllowed) {
            const filePath = path.join(this.tasksPath, file)

            try {
              const task = await import(filePath)
              await this._fetchTask(task.default)
            } catch (e) {
              if (e instanceof ReferenceError) {
                this.logger.error(
                  'Unable to import task class <%s>. Is it a valid javascript class?',
                  file
                )
                return
              } else {
                throw e
              }
            }
          }
        }
      } catch (e: unknown) {
        if (e && typeof e === 'object' && 'code' in e && e.code === 'ENOENT') {
          throw RuntimeException.notFoundTask(this.tasksPath)
        }
        throw e
      }
    }

    for (const task of taskClasses) {
      await this._fetchTask(task)
    }

    this.logger.info('scheduler running %d tasks', this.registeredTasks.length)
  }
}
