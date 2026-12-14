import { ChannelKind } from '../enum';

import { missingCredentials, parseInbound } from './messenger-parse.util';

describe('parseInbound', () => {
  it('reads a Telegram or Bale text and a shared contact', () => {
    const text = parseInbound(ChannelKind.BALE, {
      message: {
        message_id: 7,
        chat: { id: 1234 },
        from: { first_name: 'Sara', last_name: 'Ahmadi' },
        text: 'hello',
      },
    });
    expect(text).toEqual([
      {
        chatId: '1234',
        text: 'hello',
        messageId: '7',
        name: 'Sara Ahmadi',
        phone: null,
      },
    ]);
    const shared = parseInbound(ChannelKind.TELEGRAM, {
      message: {
        message_id: 8,
        chat: { id: 1234 },
        from: {},
        contact: { phone_number: '989121234567' },
      },
    });
    expect(shared[0].phone).toBe('09121234567');
  });

  it('reads Rubika and the Eitaa bridge', () => {
    expect(
      parseInbound(ChannelKind.RUBIKA, {
        update: { chat_id: 'b0X', new_message: { text: 'hi', message_id: 3 } },
      })
    ).toEqual([
      { chatId: 'b0X', text: 'hi', messageId: '3', name: null, phone: null },
    ]);
    expect(
      parseInbound(ChannelKind.EITAA, {
        chat_id: 55,
        text: 'سلام',
        phone: '+989351112233',
      })[0]
    ).toMatchObject({ chatId: '55', phone: '09351112233' });
  });

  it('reads every WhatsApp message with the profile name', () => {
    const result = parseInbound(ChannelKind.WHATSAPP, {
      entry: [
        {
          changes: [
            {
              value: {
                contacts: [{ wa_id: '989121112233', profile: { name: 'Ali' } }],
                messages: [
                  { from: '989121112233', id: 'wamid.1', text: { body: 'a' } },
                  { from: '989121112233', id: 'wamid.2', type: 'image' },
                ],
              },
            },
          ],
        },
      ],
    });
    expect(result).toEqual([
      {
        chatId: '989121112233',
        text: 'a',
        messageId: 'wamid.1',
        name: 'Ali',
        phone: '09121112233',
      },
    ]);
  });

  it('ignores updates without text', () => {
    expect(parseInbound(ChannelKind.TELEGRAM, { callback_query: {} })).toEqual(
      []
    );
    expect(parseInbound(ChannelKind.WHATSAPP, { entry: 'x' })).toEqual([]);
  });

  it('lists missing secrets per messenger', () => {
    expect(missingCredentials(ChannelKind.WEBSITE, {})).toEqual([]);
    expect(missingCredentials(ChannelKind.BALE, { botToken: ' ' })).toEqual([
      'botToken',
    ]);
    expect(
      missingCredentials(ChannelKind.WHATSAPP, {
        phoneNumberId: '1',
        accessToken: 'x',
      })
    ).toEqual(['verifyToken']);
  });
});
