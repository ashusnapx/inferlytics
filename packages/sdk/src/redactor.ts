export class PIIRedactor {
  private static readonly EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
  private static readonly PHONE_REGEX = /(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/g;
  private static readonly SSN_REGEX = /\b\d{3}-\d{2}-\d{4}\b/g;
  private static readonly CREDIT_CARD_REGEX = /\b(?:\d[ -]*?){13,16}\b/g;

  static redact(text?: string): string | undefined {
    if (!text) return text;

    return text
      .replace(this.EMAIL_REGEX, '[REDACTED_EMAIL]')
      .replace(this.PHONE_REGEX, '[REDACTED_PHONE]')
      .replace(this.SSN_REGEX, '[REDACTED_SSN]')
      .replace(this.CREDIT_CARD_REGEX, '[REDACTED_CREDIT_CARD]');
  }
}
