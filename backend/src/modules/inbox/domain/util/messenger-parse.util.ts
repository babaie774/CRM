import { normalizePhone } from '@modules/base/core/domain/util';

import { ChannelCredentials } from '../entity';
import { ChannelKind } from '../enum';
import { InboundMessage } from '../interface';

type Json = Record<string, unknown>;

const isObject = (value: unknown): value is Json =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
const asObject = (value: unknown): Json => (isObject(value) ? value : {});
const asList = (value: unknown): unknown[] =>
  Array.isArray(value) ? value : [];
const asText = (value: unknown): string | null =>
  typeof value === 'string' || typeof value === 'number' ? String(value) : null;

const phoneOf = (value: unknown): string | null => {
  const text = asText(value);
  return text ? normalizePhone(text.startsWith('+') ? text : `+${text}`) : null;
};

const fullName = (from: Json): string | null => {
  const name = [asText(from.first_name), asText(from.last_name)]
    .filter(Boolean)
    .join(' ');
  return name || null;
};

/** Telegram Bot API update; Bale's bot API uses the same shape. */
const parseTelegramStyle = (body: Json): InboundMessage[] => {
  const message = asObject(body.message ?? body.edited_message);
  const chatId = asText(asObject(message.chat).id);
  const contact = asObject(message.contact);
  const text =
    asText(message.text) ??
    asText(contact.phone_number) ??
    asText(message.caption);
  if (!chatId || !text) return [];
  return [
    {
      chatId,
      text,
      messageId: asText(message.message_id),
      name: fullName(asObject(message.from)),
      phone: contact.phone_number ? phoneOf(contact.phone_number) : null,
    },
  ];
};

/** Rubika bot API v3 update ({ update: { chat_id, new_message } }). */
const parseRubika = (body: Json): InboundMessage[] => {
  const update = asObject(body.update ?? body);
  const message = asObject(update.new_message);
  const chatId = asText(update.chat_id);
  const text = asText(message.text);
  if (!chatId || !text) return [];
  return [
    {
      chatId,
      text,
      messageId: asText(message.message_id),
      name: null,
      phone: null,
    },
  ];
};

/** WhatsApp Cloud API webhook: entry[].changes[].value.messages[]. */
const parseWhatsApp = (body: Json): InboundMessage[] =>
  asList(body.entry).flatMap(entry =>
    asList(asObject(entry).changes).flatMap(change => {
      const value = asObject(asObject(change).value);
      const names = new Map(
        asList(value.contacts).map(item => {
          const contact = asObject(item);
          return [
            asText(contact.wa_id),
            asText(asObject(contact.profile).name),
          ] as const;
        })
      );
      return asList(value.messages).flatMap(item => {
        const message = asObject(item);
        const from = asText(message.from);
        const text = asText(asObject(message.text).body);
        if (!from || !text) return [];
        return [
          {
            chatId: from,
            text,
            messageId: asText(message.id),
            name: names.get(from) ?? null,
            phone: phoneOf(from),
          },
        ];
      });
    })
  );

/**
 * Eitaa has no public incoming-message webhook, so a small bridge posts
 * { chat_id, text, message_id?, name?, phone? } for each message.
 */
const parseBridge = (body: Json): InboundMessage[] => {
  const chatId = asText(body.chat_id);
  const text = asText(body.text);
  if (!chatId || !text) return [];
  return [
    {
      chatId,
      text,
      messageId: asText(body.message_id),
      name: asText(body.name),
      phone: body.phone ? phoneOf(body.phone) : null,
    },
  ];
};

/** Reads the incoming text messages of one webhook call; other updates give none. */
export const parseInbound = (
  kind: ChannelKind,
  body: unknown
): InboundMessage[] => {
  const json = asObject(body);
  switch (kind) {
    case ChannelKind.TELEGRAM:
    case ChannelKind.BALE:
      return parseTelegramStyle(json);
    case ChannelKind.RUBIKA:
      return parseRubika(json);
    case ChannelKind.WHATSAPP:
      return parseWhatsApp(json);
    case ChannelKind.EITAA:
      return parseBridge(json);
    default:
      return [];
  }
};

/** The secrets each messenger needs before it can send. */
export const requiredCredentials = (
  kind: ChannelKind
): (keyof ChannelCredentials)[] => {
  if (kind === ChannelKind.WEBSITE) return [];
  if (kind === ChannelKind.WHATSAPP)
    return ['phoneNumberId', 'accessToken', 'verifyToken'];
  return ['botToken'];
};

export const missingCredentials = (
  kind: ChannelKind,
  credentials: ChannelCredentials
): string[] =>
  requiredCredentials(kind).filter(key => !credentials[key]?.trim());
