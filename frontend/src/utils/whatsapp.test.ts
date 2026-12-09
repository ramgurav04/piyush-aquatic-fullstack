import { describe, expect, it } from 'vitest';
import { getWhatsAppUrl } from './whatsapp';

describe('WhatsApp contact link', () => {
  it('creates a link only when a number is configured', () => {
    expect(getWhatsAppUrl(undefined, 'Hello there')).toBeNull();
    expect(getWhatsAppUrl('+91 98765-43210', 'Hello & welcome')).toBe(
      'https://wa.me/919876543210?text=Hello%20%26%20welcome'
    );
  });
});
