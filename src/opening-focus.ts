// Safelight — founded and principally authored by Anthony Reimche.
// Copyright (C) 2026 Anthony Reimche. Licensed under the GNU GPL v3 with an
// attribution-preservation term (GPL v3 §7b) — see LICENSE. This notice must
// be preserved in derived versions.

import { React } from "./rt";

/** Focuses the field with this id once its dialogue is up, selecting its text
 *  with `select`. An effect rather than autoFocus: core's Dialog notes the focus
 *  to hand back on close in its own effect, which runs before this one, and
 *  autoFocus would already have moved focus into the card by then. */
export function useOpeningFocus(id: string, select = false): void {
  React.useEffect(() => {
    const field = document.getElementById(id);
    if (!(field instanceof HTMLInputElement)) return;
    field.focus();
    if (select) field.select();
  }, [id, select]);
}
