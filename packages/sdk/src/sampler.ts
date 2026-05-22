export class EventSampler {
  static shouldSample(samplingRate: number = 1.0, traceId?: string): boolean {
    if (samplingRate >= 1.0) return true;
    if (samplingRate <= 0.0) return false;

    // Use traceId to ensure consistent sampling for all spans within the same trace (Distributed Trace Sampling!)
    if (traceId) {
      const hash = this.hashCode(traceId);
      const normalized = Math.abs(hash % 1000) / 1000;
      return normalized < samplingRate;
    }

    return Math.random() < samplingRate;
  }

  private static hashCode(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = (hash << 5) - hash + char;
      hash |= 0; // Convert to 32bit integer
    }
    return hash;
  }
}
