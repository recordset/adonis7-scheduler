import type { ApplicationService } from '@adonisjs/core/types'
import '../types/providers.js'

export default class SchedulerProvider {
  constructor(protected app: ApplicationService) {}

  register() {
    this.app.container.singleton('recordset/scheduler', async () => {
      const { default: Scheduler } = await import('../scheduler/index.js')
      const logger = await this.app.container.make('logger')
      return new Scheduler(logger, this.app)
    })
  }

  async shutdown() {
    const scheduler = await this.app.container.make('recordset/scheduler')
    const tasks = scheduler.getRegisteredTasks()
    for (const task of tasks) {
      const useLock = (task.constructor as any).useLock
      if (useLock) {
        const locked = await task.locker.check()
        if (locked) {
          await task.locker.unlock()
        }
      }
    }
  }
}
