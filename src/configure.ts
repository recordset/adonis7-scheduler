import type Configure from '@adonisjs/core/commands/configure'
import { stubsRoot } from './stubs/main.js'

export async function configure(command: Configure) {
  const codemods = await command.createCodemods()

  await codemods.updateRcFile((rcFile) => {
    rcFile
      .addProvider('@recordset/adonis7-scheduler/scheduler_provider')
      .addCommand('@recordset/adonis7-scheduler/commands')
  })

  await codemods.makeUsingStub(stubsRoot, 'config/scheduler.stub', {
    tasksPath: 'app/tasks',
  })
}
