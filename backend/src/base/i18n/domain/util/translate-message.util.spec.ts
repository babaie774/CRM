import { requestLocale, translateMessage } from './translate-message.util';

describe('translateMessage', () => {
  it('leaves Persian alone unless English is asked for', () => {
    expect(translateMessage('مخاطب پیدا نشد', 'fa')).toBe('مخاطب پیدا نشد');
  });

  it('finds an exact message', () => {
    expect(translateMessage('مخاطب پیدا نشد', 'en')).toBe('Contact not found');
  });

  it('carries the values of a message with placeholders', () => {
    expect(
      translateMessage('این فیلدها خالی یا نامعتبرند: name, phone', 'en')
    ).toBe('These fields are empty or not valid: name, phone');
  });

  it('returns an unknown message as it is', () => {
    expect(translateMessage('پیام ناشناخته', 'en')).toBe('پیام ناشناخته');
  });
});

describe('requestLocale', () => {
  it('prefers the panel header, then Accept-Language', () => {
    expect(requestLocale({ 'x-crm-locale': 'EN' })).toBe('en');
    expect(requestLocale({ 'accept-language': 'en-US,en;q=0.9' })).toBe('en');
    expect(requestLocale({ 'accept-language': 'fa-IR' })).toBe('');
  });
});
