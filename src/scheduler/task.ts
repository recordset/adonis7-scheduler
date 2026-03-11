import ms from 'ms'
import Locker, { type LockerInterface } from './locker.js'
import { CronTime } from 'cron-time-generator'

export class CronTimeV2 extends CronTime {
  public static everySecond() {
    return '* * * * * *'
  }
  public static everyTwoSeconds() {
    return '*/2 * * * * *'
  }
  public static everyThreeSeconds() {
    return '*/3 * * * * *'
  }
  public static everyFourSeconds() {
    return '*/4 * * * * *'
  }
  public static everyFiveSeconds() {
    return '*/5 * * * * *'
  }
  public static everyTenSeconds() {
    return '*/10 * * * * *'
  }
  public static everyFifteenSeconds() {
    return '*/15 * * * * *'
  }
  public static everyThirtySeconds() {
    return '*/30 * * * * *'
  }
  public static everyMinute() {
    return '* * * * *'
  }
  public static everyTwoMinutes() {
    return '*/2 * * * *'
  }
  public static everyThreeMinutes() {
    return '*/3 * * * *'
  }
  public static everyFourMinutes() {
    return '*/4 * * * *'
  }
  public static everyFiveMinutes() {
    return '*/5 * * * *'
  }
  public static everyTenMinutes() {
    return '*/10 * * * *'
  }
  public static everyFifteenMinutes() {
    return '*/15 * * * *'
  }
  public static everyThirtyMinutes() {
    return '*/30 * * * *'
  }
}

export interface LoggerService {
  info(message: string, ...args: unknown[]): void
  warn(message: string, ...args: unknown[]): void
  error(message: unknown, ...args: unknown[]): void
}

export class BaseTask {
  public name!: string
  public locker!: LockerInterface
  public startedAt!: number
  public logger!: LoggerService

  public static get useLock(): boolean {
    return false
  }

  public static get schedule(): string {
    return '* * * * *'
  }

  constructor(
    protected tmpPath?: string,
    logger?: LoggerService
  ) {
    if (tmpPath && logger) {
      this.tmpPath = tmpPath
      this.logger = logger
      this.name = this._getName()
      this.locker = this._getLocker()
      this.startedAt = 0
    }
  }

  public init(tmpPath: string, logger: LoggerService) {
    this.tmpPath = tmpPath
    this.logger = logger
    this.name = this._getName()
    this.locker = this._getLocker()
    this.startedAt = 0
  }

  protected _getName(): string {
    return this.constructor.name
      .replace(/([A-Z])/g, ' $1')
      .split(' ')
      .splice(1)
      .map((str) => str.toLowerCase())
      .join('_')
      .toLowerCase()
  }

  protected _getLocker(): LockerInterface {
    return new Locker(this.name, this.tmpPath!)
  }

  public async _run() {
    const useLock = (this.constructor as unknown as typeof BaseTask).useLock

    if (useLock) {
      const locked = await this.locker.check()
      if (locked) {
        this.logger.warn(
          `${this.constructor.name}: Lock file exist so current task is running, let's skip`
        )
        return
      }
      await this.locker.lock()
    }

    this.startedAt = Date.now()

    try {
      await this.handle()
    } catch (e) {
      this.logger.error(e)
    }

    if (useLock) {
      await this.locker.unlock()
    }
  }

  public async handle() {}

  public duration(source = false): number | string {
    const duration = Date.now() - this.startedAt
    if (source) {
      return duration
    }
    return ms(duration)
  }
}
