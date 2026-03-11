import app from '@adonisjs/core/services/app'
import type Scheduler from '../scheduler/index.js'
import '../types/providers.js'

let scheduler: Scheduler

await app.booted(async () => {
  scheduler = await app.container.make('recordset/scheduler')
})

export { scheduler as default }
