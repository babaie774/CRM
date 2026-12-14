import { EN_MESSAGES_PART_1 } from './en-part-1-messages.constants';
import { EN_MESSAGES_PART_2 } from './en-part-2-messages.constants';
import { EN_MESSAGES_PART_3 } from './en-part-3-messages.constants';
import { EN_MESSAGES_PART_4 } from './en-part-4-messages.constants';

/**
 * English for every answer message (23.11), keyed by the Persian source.
 * `{0}`, `{1}` stand for the values a message carries, in order. Built from
 * the module message files; a missing entry falls back to Persian.
 */
export const EN_MESSAGES: Record<string, string> = {
  ...EN_MESSAGES_PART_1,
  ...EN_MESSAGES_PART_2,
  ...EN_MESSAGES_PART_3,
  ...EN_MESSAGES_PART_4,
};
