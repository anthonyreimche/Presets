// Safelight — founded and principally authored by Anthony Reimche.
// Copyright (C) 2026 Anthony Reimche. Licensed under the GNU GPL v3 with an
// attribution-preservation term (GPL v3 §7b) — see LICENSE. This notice must
// be preserved in derived versions.

import { useOpeningFocus } from "./opening-focus";
import { groupSuggestions } from "./preset-helpers";
import { React, api } from "./rt";

interface Props {
  initialGroup?: string;
  /** Existing group names, offered as autocomplete. */
  groups: string[];
  /** Empty string moves the preset to the ungrouped section. */
  onMove: (group: string) => void;
  onCancel: () => void;
}

/** Single-field modal for moving a preset to another group. Typing a new name
 *  creates the group; clearing the field (or "Ungrouped") removes the grouping. */
export function PresetMoveDialog({ initialGroup, groups, onMove, onCancel }: Props) {
  const { Button, TextInput } = api.ui;
  const { Dialog } = api.components;
  const [group, setGroup] = React.useState(initialGroup ?? "");
  const fieldId = React.useId();
  const t = api.i18n.useT();
  useOpeningFocus(fieldId, true);

  const submit = () => onMove(group.trim());

  return (
    <Dialog
      title={t("Move to group")}
      onClose={onCancel}
      onSubmit={submit}
      footer={
        <>
          <Button variant="secondary" onClick={onCancel}>
            {t("Cancel")}
          </Button>
          <Button variant="primary" onClick={submit}>
            {t("Move")}
          </Button>
        </>
      }
    >
      <TextInput
        id={fieldId}
        value={group}
        placeholder={t("Group (leave empty for ungrouped)")}
        aria-label={t("Preset group")}
        suggestions={groupSuggestions(groups, group)}
        onChange={setGroup}
      />
    </Dialog>
  );
}
