import { Exception } from '@adonisjs/core/exceptions'

export class RuntimeException extends Exception {
  public static undefinedTaskSchedule(task: string) {
    return new this(`${task} is not defined on schedule value`)
  }

  public static undefinedTaskHandle(task: string) {
    return new this(`${task} is not defined on handle value`)
  }

  public static undefinedInstanceTask(task: string) {
    return new this(`${task} is not extend of class Task`)
  }

  public static notFoundTask(dir: string) {
    return new this(`Not found task dir ${dir}`)
  }
}
