// Safelight — founded and principally authored by Anthony Reimche.
// Copyright (C) 2026 Anthony Reimche. Licensed under the GNU GPL v3 with an
// attribution-preservation term (GPL v3 §7b) — see LICENSE. This notice must
// be preserved in derived versions.

import { buildPartialBag, buildPartialParams, groupSuggestions, type ParamBag } from "./preset-helpers";
import { useOpeningFocus } from "./opening-focus";
import { React, api } from "./rt";
import type { DevelopParams } from "./safelight";
import { cls } from "./styles";

export interface PresetSaveResult {
  name: string;
  group: string;
  params: Partial<DevelopParams>;
  paramBag: ParamBag;
}

export interface PresetSaveDialogProps {
  /** Live params the preset is captured from. */
  params: DevelopParams;
  /** Live extension-stage params, offered as savable fields alongside the core
   *  adjustments. */
  paramBag: ParamBag;
  /** Existing group names, offered as autocomplete. */
  groups: string[];
  initialName?: string;
  initialGroup?: string;
  /** Label for the confirm button (defaults to "Save preset"). */
  saveLabel?: string;
  onSave: (result: PresetSaveResult) => void;
  onCancel: () => void;
}

/** Save Preset dialogue: name + group + a checklist of which adjustments to keep,
 *  so a preset can carry as little as a single slider. Changed global
 *  adjustments are pre-checked; per-image edits (crop, retouch, spatial
 *  extension tools) are offered only under "Show all". */
export function PresetSaveDialog({
  params,
  paramBag,
  groups,
  initialName,
  initialGroup,
  saveLabel = "Save preset",
  onSave,
  onCancel,
}: PresetSaveDialogProps) {
  const { Button, Checkbox, TextInput } = api.ui;
  const { Dialog } = api.components;
  const headingId = React.useId();
  const nameId = React.useId();
  useOpeningFocus(nameId);
  const fields = React.useMemo(() => api.presets.fields(params, paramBag), [params, paramBag]);
  const [name, setName] = React.useState(initialName ?? "");
  const [group, setGroup] = React.useState(initialGroup ?? "");
  const [showAll, setShowAll] = React.useState(false);
  const [selected, setSelected] = React.useState<Set<string>>(
    () => new Set(fields.filter((f) => f.scope !== "per-image" && f.changed).map((f) => f.id)),
  );

  const visible = showAll ? fields : fields.filter((f) => f.scope !== "per-image" && f.changed);
  const toggle = (id: string) =>
    setSelected((s) => {
      const next = new Set(s);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const canSave = name.trim().length > 0 && selected.size > 0;
  const submit = () => {
    if (!canSave) return;
    onSave({
      name: name.trim(),
      group: group.trim(),
      params: buildPartialParams(params, fields, selected),
      paramBag: buildPartialBag(paramBag, fields, selected),
    });
  };

  return (
    <Dialog
      labelledBy={headingId}
      onClose={onCancel}
      onSubmit={submit}
      footer={
        <>
          <Button variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
          <Button variant="primary" disabled={!canSave} onClick={submit}>
            {saveLabel}
          </Button>
        </>
      }
    >
      <div className={`${cls.fields} ${cls.fieldsDivided}`}>
        <div id={headingId} className={cls.dialogHeading}>
          {saveLabel}
        </div>
        <TextInput id={nameId} value={name} placeholder="Preset name" aria-label="Preset name" onChange={setName} />
        <TextInput
          value={group}
          placeholder="Group (optional)"
          aria-label="Preset group (optional)"
          suggestions={groupSuggestions(groups, group)}
          onChange={setGroup}
        />
      </div>

      <div className={cls.include}>
        <span>Include</span>
        <span className={cls.showAll}>
          <Checkbox checked={showAll} onChange={setShowAll} label="Show all" />
        </span>
      </div>

      <div className={cls.fieldList}>
        {visible.length === 0 ? (
          <div className={cls.fieldEmpty}>No adjustments on this photo. Enable “Show all” to save defaults.</div>
        ) : (
          visible.map((f) => (
            <div key={f.id} className={cls.field}>
              <span className={cls.fieldLabel}>
                <Checkbox checked={selected.has(f.id)} onChange={() => toggle(f.id)} label={f.label} />
              </span>
              {f.extension && f.scope === "per-image" && <span className={cls.fieldTag}>per-image</span>}
              {f.value && <span className={cls.fieldValue}>{f.value}</span>}
            </div>
          ))
        )}
      </div>
    </Dialog>
  );
}
