import type { CommandMetaData } from '@adonisjs/ace/types'
import { readFile } from 'node:fs/promises'

let commandsMetaData: CommandMetaData[]

export async function getMetaData(): Promise<CommandMetaData[]> {
  if (commandsMetaData) {
    return commandsMetaData
  }
  const commandsIndex = await readFile(new URL('./commands.json', import.meta.url), 'utf-8')
  commandsMetaData = JSON.parse(commandsIndex).commands
  return commandsMetaData
}

export async function getCommand(metaData: CommandMetaData): Promise<unknown> {
  const commands = await getMetaData()
  const command = commands.find(({ commandName }) => metaData.commandName === commandName)
  if (!command) return null
  const filePath = (command as CommandMetaData & { filePath: string }).filePath
  const { default: commandConstructor } = await import(new URL(filePath, import.meta.url).href)
  return commandConstructor
}
