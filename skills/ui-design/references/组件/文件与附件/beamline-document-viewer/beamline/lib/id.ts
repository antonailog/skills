let sequence = 0;

/** An id for something made here and now (a sent message, a dropped file, a toast, a new rule): unique within the page
 *  and across reloads, short, and safe in a selector. For an id that must match on the server and the client, useId. */
export const localId = (prefix: string) => `${prefix}-${Date.now().toString(36)}${(++sequence).toString(36)}`;
