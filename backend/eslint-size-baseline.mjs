/**
 * Frozen legacy files that already break the size rules in eslint.config.mjs
 * (complexity > 15, nesting depth > 4, functions over 80 lines).
 *
 * The size rules are off for these files only, so new or other files
 * are held to the rules. This list must only shrink:
 * - Do not add files.
 * - Remove a file once all its functions meet the rules.
 * architecture:check fails when a listed file no longer exists.
 */
export const SIZE_RULE_BASELINE_FILES = [];
