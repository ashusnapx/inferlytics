export class PiiRedactor {
  private static readonly EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
  private static readonly PHONE_REGEX = /(?:(?:\+?1\s*(?:[.-]\s*)?)?(?:\(\s*([2-9]1[02-9]|[2-9][02-8]1|[2-9][02-8][02-9])\s*\)|([2-9]1[02-9]|[2-9][02-8]1|[2-9][02-8][02-9]))\s*(?:[.-]\s*)?)?([2-9]1[02-9]|[2-9][02-9]1|[2-9][02-9]{2})\s*(?:[.-]\s*)?([0-9]{4})(?:\s*(?:#|x\.?|ext\.?|extension)\s*(\d+))?/g;
  private static readonly CC_REGEX = /\b(?:\d[ -]*?){13,16}\b/g;
  private static readonly SSN_REGEX = /\b\d{3}[-.]?\d{2}[-.]?\d{4}\b/g;

  static redact(text: string | null | undefined): string {
    if (!text) return '';

    return text
      .replace(this.EMAIL_REGEX, '[EMAIL REDACTED]')
      .replace(this.PHONE_REGEX, '[PHONE REDACTED]')
      .replace(this.CC_REGEX, '[CREDIT CARD REDACTED]')
      .replace(this.SSN_REGEX, '[SSN REDACTED]');
  }
}
