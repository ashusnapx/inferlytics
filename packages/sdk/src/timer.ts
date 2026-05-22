export class HighResTimer {
  private startTime: number;

  constructor() {
    this.startTime = performance.now();
  }

  static start(): HighResTimer {
    return new HighResTimer();
  }

  reset(): void {
    this.startTime = performance.now();
  }

  stop(): number {
    const elapsed = performance.now() - this.startTime;
    return Math.round(elapsed);
  }
}
