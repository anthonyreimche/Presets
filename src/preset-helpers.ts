// Safelight — founded and principally authored by Anthony Reimche.
// Copyright (C) 2026 Anthony Reimche. Licensed under the GNU GPL v3 with an
// attribution-preservation term (GPL v3 §7b) — see LICENSE. This notice must
// be preserved in derived versions.

// Pure helpers this extension keeps its own copy of, as core has them in
// presets-store.ts, catalog/types.ts and preset-summary.ts.

import type { DevelopParams, Preset, PresetField, TextSuggestion } from "./safelight";

/** Extension-stage params keyed by qualified name ("{stageId}.{key}"). */
export type ParamBag = Record<string, unknown>;

/** Return `base` if no preset uses it, else the first free "`base` N" suffix.
 *  Comparison is case-insensitive, matching the panel's collision check. */
export function nextAvailableName(presets: readonly Preset[], base: string): string {
  const taken = new Set(presets.map((p) => p.name.toLowerCase()));
  if (!taken.has(base.toLowerCase())) return base;
  for (let n = 2; ; n++) {
    const candidate = `${base} ${n}`;
    if (!taken.has(candidate.toLowerCase())) return candidate;
  }
}

/** A partial edit (preset, pasted settings) never carries a process version:
 *  applying one keeps the target's. */
export function withoutProcessVersion(p: Partial<DevelopParams>): Partial<DevelopParams> {
  const out = { ...p };
  delete out.processVersion;
  return out;
}

function copyKey<K extends keyof DevelopParams>(out: Partial<DevelopParams>, src: DevelopParams, k: K): void {
  out[k] = structuredClone(src[k]);
}

/** The selected fields' DevelopParams keys, copied from `params`. */
export function buildPartialParams(
  params: DevelopParams,
  fields: readonly PresetField[],
  selectedIds: ReadonlySet<string>,
): Partial<DevelopParams> {
  const out: Partial<DevelopParams> = {};
  for (const f of fields) {
    if (!selectedIds.has(f.id)) continue;
    for (const k of f.keys) copyKey(out, params, k);
  }
  return out;
}

/** The selected fields' paramBag keys, copied from `bag`. A key the bag holds
 *  no value for takes the field's default when it has one. */
export function buildPartialBag(
  bag: ParamBag,
  fields: readonly PresetField[],
  selectedIds: ReadonlySet<string>,
): ParamBag {
  const out: ParamBag = {};
  for (const f of fields) {
    if (!f.bagKeys || !selectedIds.has(f.id)) continue;
    for (const k of f.bagKeys) {
      const fallback = f.bagDefaults?.[k];
      if (bag[k] === undefined && fallback !== undefined) out[k] = structuredClone(fallback);
      else if (k in bag) out[k] = structuredClone(bag[k]);
    }
  }
  return out;
}

/** The group field's suggestions: every group while it is empty, then those
 *  holding the typed text, dropping one it already names exactly. A group typed
 *  in another case stays listed, showing the spelling the preset will join. */
export function groupSuggestions(groups: readonly string[], typed: string): TextSuggestion[] {
  const trimmed = typed.trim();
  const q = trimmed.toLowerCase();
  return groups.filter((g) => g !== trimmed && g.toLowerCase().includes(q)).map((value) => ({ value }));
}

/** Group names compare case-insensitively, as preset names do: a typed name
 *  matching an existing group takes that group's spelling. */
export function existingGroup(groups: readonly string[], typed: string): string {
  const trimmed = typed.trim();
  const q = trimmed.toLowerCase();
  return groups.find((g) => g.toLowerCase() === q) ?? trimmed;
}

/** Distinct group names in preset order, case-insensitively, each under the
 *  first spelling seen. */
export function groupNames(presets: readonly Preset[]): string[] {
  const names = new Map<string, string>();
  for (const p of presets) {
    if (p.group && !names.has(p.group.toLowerCase())) names.set(p.group.toLowerCase(), p.group);
  }
  return [...names.values()];
}
