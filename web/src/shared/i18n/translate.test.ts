import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';

import { formatTomans } from '../utils/format';

import {
  DEFAULT_LOCALE_SETTINGS,
  decodeLocaleCookie,
  encodeLocaleCookie,
  setDictionary,
  setLocaleSettings,
} from './locale-state';
import { localized } from './localized';
import { translate } from './translate';

afterEach(() => {
  setLocaleSettings(DEFAULT_LOCALE_SETTINGS);
  setDictionary({});
});

const english = () => {
  setLocaleSettings({ ...DEFAULT_LOCALE_SETTINGS, locale: 'en' });
  setDictionary({
    ذخیره: 'Save',
    'صفحه {0} از {1}': 'Page {0} of {1}',
    '{0} تومان': '{0} tomans',
    '{0} میلیون تومان': '{0} million tomans',
    '{0} از {1}': '{0} of {1}',
    '{0} وظیفه از موعدش گذشته است': '{0} tasks are past their due date',
  });
};

test('Persian stays as written', () => {
  assert.equal(translate('ذخیره'), 'ذخیره');
});

test('English uses exact texts and templates', () => {
  english();
  assert.equal(translate('ذخیره'), 'Save');
  assert.equal(translate('صفحه 2 از 9'), 'Page 2 of 9');
  assert.equal(translate('ناشناخته'), 'ناشناخته');
  assert.equal(translate('5 میلیون تومان'), '5 million tomans');
  assert.equal(
    translate('2 وظیفه از موعدش گذشته است'),
    '2 tasks are past their due date'
  );
});

test('constants are read in the active language', () => {
  const text = localized({
    SAVE: 'ذخیره',
    PAGE: (p: string) => `صفحه ${p} از 3`,
  });
  english();
  assert.equal(text.SAVE, 'Save');
  assert.equal(text.PAGE('1'), 'Page 1 of 3');
});

test('money follows the business currency', () => {
  assert.equal(formatTomans(15_000), '۱٬۵۰۰ تومان');
  setLocaleSettings({ ...DEFAULT_LOCALE_SETTINGS, currency: 'IRR' });
  assert.equal(formatTomans(15_000), '۱۵٬۰۰۰ ریال');
  english();
  setLocaleSettings({
    ...DEFAULT_LOCALE_SETTINGS,
    locale: 'en',
    currency: 'USD',
  });
  assert.equal(formatTomans(25), '25 USD');
});

test('the cookie keeps all four settings', () => {
  const settings = {
    locale: 'en' as const,
    timeZone: 'Europe/Berlin',
    calendar: 'gregorian' as const,
    currency: 'EUR',
  };
  assert.deepEqual(decodeLocaleCookie(encodeLocaleCookie(settings)), settings);
  assert.deepEqual(decodeLocaleCookie('junk'), DEFAULT_LOCALE_SETTINGS);
});
