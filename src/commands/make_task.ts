import { BaseCommand, args } from '@adonisjs/core/ace'
import type { CommandOptions } from '@adonisjs/core/types/ace'
import { stubsRoot } from '../stubs/main.js'

export default class MakeTask extends BaseCommand {
  static commandName = 'make:task'
  static description = 'Generate a new task class'
  static options: CommandOptions = {}

  @args.string({ description: 'Name of the task class' })
  declare name: string

  async run() {
    const codemods = await this.createCodemods()
    await codemods.makeUsingStub(stubsRoot, 'task/main.stub', {
      name: this.name,
    })
  }
}
