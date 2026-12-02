// Safelight — founded and principally authored by Anthony Reimche.
// Copyright (C) 2026 Anthony Reimche. Licensed under the GNU GPL v3 with an
// attribution-preservation term (GPL v3 §7b) — see LICENSE. This notice must
// be preserved in derived versions.

// The look core gave the Presets panel, its dialogue bodies and its tooltip
// with Tailwind utilities, as plain CSS (the app's Tailwind build never scans
// an extension). `:where()` drops every rule to zero specificity, so a
// stylesheet that restyles buttons or inputs wins over them as it wins over
// core's layered utilities. Small text and headings take core's text tokens,
// which Larger text and Lowercase headings retune.

import type { UITokens } from "./safelight";

const P = "safelight-presets";

export const cls = {
  toolbar: `${P}-toolbar`,
  empty: `${P}-empty`,
  sections: `${P}-sections`,
  rows: `${P}-rows`,
  groupHeader: `${P}-group-header`,
  caret: `${P}-caret`,
  groupName: `${P}-group-name`,
  count: `${P}-count`,
  row: `${P}-row`,
  apply: `${P}-apply`,
  delete: `${P}-delete`,
  message: `${P}-message`,
  fields: `${P}-fields`,
  fieldsDivided: `${P}-fields-divided`,
  dialogHeading: `${P}-dialog-heading`,
  error: `${P}-error`,
  include: `${P}-include`,
  showAll: `${P}-show-all`,
  fieldList: `${P}-field-list`,
  fieldEmpty: `${P}-field-empty`,
  field: `${P}-field`,
  fieldLabel: `${P}-field-label`,
  fieldTag: `${P}-field-tag`,
  fieldValue: `${P}-field-value`,
  tooltip: `${P}-tooltip`,
  tipName: `${P}-tip-name`,
  tipRule: `${P}-tip-rule`,
  tipList: `${P}-tip-list`,
  tipRow: `${P}-tip-row`,
  tipLabel: `${P}-tip-label`,
  tipValue: `${P}-tip-value`,
} as const;

const TRUNCATE = "overflow: hidden; text-overflow: ellipsis; white-space: nowrap;";

/** The tooltip's `color: inherit` stands where core names `--color-text`:
 *  that variable doesn't exist, so core's declaration resolves to the
 *  inherited colour. */
export function presetsCss(t: UITokens): string {
  return `
:where(.${cls.toolbar}) { margin-bottom: 0.5rem; display: flex; flex-wrap: wrap; gap: 0.25rem; }
:where(.${cls.empty}) { font-size: ${t.textXs}; color: ${t.textMuted}; }
:where(.${cls.sections} > :not(:last-child)) { margin-block: 0 0.25rem; }
:where(.${cls.rows} > :not(:last-child)) { margin-block: 0 0.125rem; }
:where(.${cls.groupHeader}) { display: flex; width: 100%; align-items: center; gap: 0.25rem; padding: 0.125rem 0.25rem; font-size: ${t.textXs}; text-transform: ${t.headingCase}; letter-spacing: ${t.headingTracking}; color: ${t.textMuted}; }
:where(.${cls.caret}) { display: inline-block; width: 0.75rem; }
:where(.${cls.groupName}) { ${TRUNCATE} }
:where(.${cls.count}) { margin-left: auto; font-variant-numeric: tabular-nums; opacity: 0.6; }
:where(.${cls.row}) { position: relative; display: flex; align-items: center; justify-content: space-between; border-radius: 0.25rem; padding: 0.25rem 0.5rem; font-size: ${t.textSm}; color: ${t.textSecondary}; }
:where(.${cls.apply}) { min-width: 0; flex: 1; ${TRUNCATE} text-align: left; }
:where(.${cls.delete}) { margin-left: 0.25rem; color: ${t.textMuted}; opacity: 0; }

:where(.${cls.message}) { font-size: 12px; color: ${t.textPrimary}; }
:where(.${cls.fields}) { padding: 0.75rem; }
:where(.${cls.fields} > :not(:last-child)) { margin-block: 0 0.5rem; }
:where(.${cls.fieldsDivided}) { border-bottom: 1px solid ${t.border}; }
:where(.${cls.dialogHeading}) { font-size: ${t.textXs}; text-transform: ${t.headingCase}; letter-spacing: ${t.headingTracking}; color: ${t.textMuted}; }
:where(.${cls.error}) { font-size: ${t.textXs}; color: ${t.danger}; }
:where(.${cls.include}) { display: flex; align-items: center; justify-content: space-between; padding: 0.375rem 0.75rem; font-size: ${t.textXs}; text-transform: ${t.headingCase}; letter-spacing: ${t.headingTracking}; color: ${t.textMuted}; }
:where(.${cls.showAll}) { display: flex; align-items: center; text-transform: none; letter-spacing: normal; }
:where(.${cls.fieldList}) { min-height: 0; flex: 1; overflow-y: auto; padding: 0 0.5rem 0.5rem; }
:where(.${cls.fieldEmpty}) { padding: 0.5rem 0.25rem; font-size: ${t.textSm}; color: ${t.textMuted}; }
:where(.${cls.field}) { display: flex; align-items: center; gap: 0.5rem; border-radius: 0.25rem; padding: 0.25rem; font-size: ${t.textSm}; color: ${t.textSecondary}; }
:where(.${cls.fieldLabel}) { min-width: 0; flex: 1; }
:where(.${cls.fieldTag}) { flex-shrink: 0; font-size: ${t.textXs}; color: ${t.textMuted}; }
:where(.${cls.fieldValue}) { flex-shrink: 0; font-variant-numeric: tabular-nums; color: ${t.textMuted}; }

:where(.${cls.tooltip}) { pointer-events: none; position: fixed; z-index: 1000; width: 12rem; border-radius: 0.25rem; border: 1px solid ${t.border}; background-color: ${t.surface1}; padding: 0.5rem; font-size: ${t.textSm}; box-shadow: ${t.shadowMenu}; }
:where(.${cls.tipName}) { margin-bottom: 0.25rem; ${TRUNCATE} font-weight: 600; color: inherit; }
:where(.${cls.tipRule}) { margin-bottom: 0.25rem; border-top: 1px solid ${t.border}; }
:where(.${cls.tipList}) { display: flex; flex-direction: column; gap: 0.125rem; }
:where(.${cls.tipRow}) { display: flex; justify-content: space-between; gap: 0.5rem; }
:where(.${cls.tipLabel}) { ${TRUNCATE} color: ${t.textSecondary}; }
:where(.${cls.tipValue}) { flex-shrink: 0; font-variant-numeric: tabular-nums; color: inherit; }

@media (hover: hover) {
  :where(.${cls.groupHeader}:hover) { color: ${t.textSecondary}; }
  :where(.${cls.row}:hover) { background-color: ${t.surface2}; }
  :where(.${cls.apply}:hover) { color: ${t.textPrimary}; }
  :where(.${cls.delete}:hover) { color: ${t.danger}; }
  :where(.${cls.row}:hover .${cls.delete}) { opacity: 1; }
  :where(.${cls.field}:hover) { background-color: ${t.surface2}; }
}
`;
}
