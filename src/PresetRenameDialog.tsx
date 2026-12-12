// Safelight — founded and principally authored by Anthony Reimche.
// Copyright (C) 2026 Anthony Reimche. Licensed under the GNU GPL v3 with an
// attribution-preservation term (GPL v3 §7b) — see LICENSE. This notice must
// be preserved in derived versions.

import { useOpeningFocus } from "./opening-focus";
import { React, api } from "./rt";
import { cls } from "./styles";

interface Props {
  initialName: string;
  /** Return an error string for an invalid name (e.g. collision), else null. */
  validate?: (name: string) => string | null;
  onRename: (name: string) => void;
  onCancel: () => void;
}

/** Single-field modal for renaming a preset. */
export function PresetRenameDialog({ initialName, validate, onRename, onCancel }: Props) {
  const { Button, TextInput } = api.ui;
  const { Dialog } = api.components;
  const [name, setName] = React.useState(initialName);
  const fieldId = React.useId();
  const t = api.i18n.useT();
  useOpeningFocus(fieldId, true);

  const trimmed = name.trim();
  const error = validate?.(trimmed) ?? null;
  const canSave = trimmed.length > 0 && !error;
  const submit = () => {
    if (canSave) onRename(trimmed);
  };

  return (
    <Dialog
      title={t("Rename preset")}
      onClose={onCancel}
      onSubmit={submit}
      footer={
        <>
          <Button variant="secondary" onClick={onCancel}>
            {t("Cancel")}
          </Button>
          <Button variant="primary" disabled={!canSave} onClick={submit}>
            {t("Rename")}
          </Button>
        </>
      }
    >
      <TextInput
        id={fieldId}
        value={name}
        placeholder={t("Preset name")}
        aria-label={t("Preset name")}
        onChange={setName}
      />
      {error && <div className={cls.error}>{error}</div>}
    </Dialog>
  );
}
