import { BaseCommand } from '@adonisjs/core/ace'
import type { CommandOptions } from '@adonisjs/core/types/ace'
import '../types/providers.js'

export default class SchedulerRun extends BaseCommand {
  static commandName = 'scheduler:run'
  static description = 'Start the task scheduler'
  static options: CommandOptions = {
    startApp: true,
    staysAlive: true,
  }

  async run() {
    const scheduler = await this.app.container.make('recordset/scheduler')
    await scheduler.run()
  }
}
