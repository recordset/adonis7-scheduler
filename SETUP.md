# Setup Guide — @recordset/adonis7-scheduler

## Requirements

- Node.js >= 20.6.0
- AdonisJS 7

## Step 1: Install

```bash
npm install @recordset/adonis7-scheduler
```

## Step 2: Configure

```bash
node ace configure @recordset/adonis7-scheduler
```

This automatically:

- Adds the provider to `adonisrc.ts`
- Registers scheduler commands
- Creates `config/scheduler.ts`

## Step 3: Create a Task

```bash
node ace make:task send_reminders
```

Edit the generated file at `app/tasks/send_reminders_task.ts`:

```typescript
import { BaseTask, CronTimeV2 } from "@recordset/adonis7-scheduler/task";

export default class SendRemindersTask extends BaseTask {
  static get schedule() {
    return CronTimeV2.everyThirtyMinutes();
  }

  static get useLock() {
    return true; // Prevent concurrent execution
  }

  async handle() {
    // Your task logic
    console.log("Sending reminders...");
    console.log(`Completed in ${this.duration()}`);
  }
}
```

## Step 4: Run the Scheduler

```bash
node ace scheduler:run
```

The scheduler will:

1. Scan the `tasksPath` directory for task files
2. Register each task with its cron schedule
3. Execute tasks according to their schedule
4. Log task registration and execution

## Production Deployment

Run the scheduler as a separate process alongside your web server:

```bash
# Web server
node bin/server.js

# Scheduler (separate process)
node ace scheduler:run
```

### With PM2

```javascript
// ecosystem.config.cjs
module.exports = {
  apps: [
    {
      name: "web",
      script: "./build/bin/server.js",
    },
    {
      name: "scheduler",
      script: "./build/ace.js",
      args: "scheduler:run",
    },
  ],
};
```

### With Docker

```dockerfile
# Scheduler service
CMD ["node", "ace", "scheduler:run"]
```

## File Locking

When `useLock` is enabled:

- A lock file is created in `tmp/adonis7-scheduler/locks/` before task execution
- If the lock file exists, the task is skipped
- The lock is released after the task completes
- Locks are cleaned up on application shutdown

This prevents the same task from running concurrently when multiple instances of the scheduler are running.

## Configuration Reference

```typescript
// config/scheduler.ts
import { defineConfig } from "@recordset/adonis7-scheduler/types";

export default defineConfig({
  tasksPath: "app/tasks", // Directory for task files
});
```

## Manual Setup (without configure)

If you prefer to set up manually instead of using `node ace configure`:

### 1. Update `adonisrc.ts`

```typescript
{
  providers: [
    // ...
    () => import('@recordset/adonis7-scheduler/scheduler_provider'),
  ],
  commands: [
    // ...
    () => import('@recordset/adonis7-scheduler/commands'),
  ],
}
```

### 2. Create `config/scheduler.ts`

```typescript
import { defineConfig } from "@recordset/adonis7-scheduler/types";

export default defineConfig({
  tasksPath: "app/tasks",
});
```

### 3. Create `app/tasks/` directory

```bash
mkdir -p app/tasks
```
