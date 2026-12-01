/**
 * Escapes special regular expression characters in untrusted user input
 * before constructing a RegExp filter for MongoDB queries.
 */
export const escapeRegex = (value = '') =>
  String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
