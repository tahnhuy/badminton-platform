import { env } from '../../shared/config/env';
import type { EmailAdapter, EmailMessage, EmailSendResult } from './email-adapter';

/**
 * Test/dev adapter. Nothing leaves the process; tests can inspect the captured
 * messages, and a failure can be simulated without a provider. In development
 * (no RESEND_API_KEY) the text body is printed to the server console so OTP
 * codes can be read without a real mailbox. Never in test or production.
 */
export const fakeEmailAdapter = {
  sent: [] as EmailMessage[],
  failNext: false,

  reset(): void {
    this.sent = [];
    this.failNext = false;
  },

  async send(message: EmailMessage): Promise<EmailSendResult> {
    if (this.failNext) {
      this.failNext = false;
      throw new Error('Simulated email provider failure');
    }
    this.sent.push(message);
    if (env.NODE_ENV === 'development') {
      console.info(`\n[dev email] to: ${message.to}\n[dev email] subject: ${message.subject}\n${message.text}\n`);
    }
    return { providerMessageId: `fake-${this.sent.length}` };
  },
} satisfies EmailAdapter & { sent: EmailMessage[]; failNext: boolean; reset(): void };
