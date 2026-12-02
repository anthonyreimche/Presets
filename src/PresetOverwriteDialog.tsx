// Safelight — founded and principally authored by Anthony Reimche.
// Copyright (C) 2026 Anthony Reimche. Licensed under the GNU GPL v3 with an
// attribution-preservation term (GPL v3 §7b) — see LICENSE. This notice must
// be preserved in derived versions.

import { React, api } from "./rt";
import { cls } from "./styles";

interface Props {
  name: string;
  onOverwrite: () => void;
  onSaveAsNew: () => void;
  onCancel: () => void;
}

/** Shown when saving a preset whose name already exists. */
export function PresetOverwriteDialog({ name, onOverwrite, onSaveAsNew, onCancel }: Props) {
  const { Button } = api.ui;
  const { Dialog } = api.components;

  return (
    <Dialog
      title="Overwrite preset"
      onClose={onCancel}
      footer={
        <>
          <Button variant="primary" onClick={onOverwrite}>
            Overwrite
          </Button>
          <Button variant="secondary" onClick={onSaveAsNew}>
            Save as new
          </Button>
          <Button variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
        </>
      }
    >
      <p className={cls.message}>A preset named &ldquo;{name}&rdquo; already exists.</p>
    </Dialog>
  );
}
