/**
 * One wording for every destructive action in the app, so a delete always asks
 * first and always says what is about to go.
 *
 * `extra` carries the weight of the thing being deleted (row counts, whether
 * costs or quantities were entered) — the point is that you can tell an empty
 * placeholder from real work before you answer.
 *
 * Everything routed through here is a change to project state, so Ctrl+Z brings
 * it back; don't use it for anything outside the undo stack.
 */
export function confirmDelete(what: string, extra = ''): boolean {
  return window.confirm(
    `Delete ${what}?${extra ? `\n\n${extra}` : ''}\n\nThis can be undone with Ctrl+Z.`,
  );
}

/** Plural helper for the messages above: 1 row / 3 rows. */
export const count = (n: number, noun: string) => `${n} ${noun}${n === 1 ? '' : 's'}`;
