// Safelight — founded and principally authored by Anthony Reimche.
// Copyright (C) 2026 Anthony Reimche. Licensed under the GNU GPL v3 with an
// attribution-preservation term (GPL v3 §7b) — see LICENSE. This notice must
// be preserved in derived versions.

import { PresetMoveDialog } from "./PresetMoveDialog";
import { PresetOverwriteDialog } from "./PresetOverwriteDialog";
import { PresetRenameDialog } from "./PresetRenameDialog";
import { PresetSaveDialog, type PresetSaveDialogProps } from "./PresetSaveDialog";
import { PresetTooltip } from "./PresetTooltip";
import { existingGroup, groupNames, nextAvailableName, withoutProcessVersion, type ParamBag } from "./preset-helpers";
import { React, api } from "./rt";
import type { DevelopParams, NoticeHandle, NoticeOptions, Preset, PresetImportOutcome } from "./safelight";
import { cls } from "./styles";

/** The toolbar's buttons share its width from their labels' widths, each label
 *  kept on one line; a dock too narrow for all three wraps the row. */
const TOOL = { flex: "1 1 auto", whiteSpace: "nowrap" } as const;

interface PendingSave {
  name: string;
  group: string;
  params: Partial<DevelopParams>;
  paramBag?: ParamBag;
  /** Applied to the photo once the preset is kept: an import's look. */
  applyOnSave?: boolean;
}

function importNoticeFor(
  outcome: Exclude<PresetImportOutcome, { status: "imported" }>,
  file: string,
): NoticeOptions {
  switch (outcome.status) {
    case "no-importer":
      return {
        message: outcome.extension
          ? api.i18n.t("No installed extension can import {extension} presets.", { extension: outcome.extension })
          : api.i18n.t("No installed extension can import “{file}”.", { file }),
        tone: "warning",
        action: { label: api.i18n.t("Browse importers"), run: () => api.extensions.openStore("preset") },
      };
    case "no-settings":
      return { message: api.i18n.t("Couldn't find any develop settings in “{file}”.", { file }), tone: "warning" };
    case "failed":
      return { message: api.i18n.t("Couldn't read “{file}”: {reason}", { file, reason: outcome.reason }), tone: "error" };
    case "unreadable":
      return { message: api.i18n.t("“{file}” isn't a Safelight preset this version can read.", { file }), tone: "error" };
  }
}

// The Save and Update dialogues capture the live edit. Only this wrapper subscribes
// to it, and it is mounted only while a dialogue is open.
function LivePresetSaveDialog(props: Omit<PresetSaveDialogProps, "params" | "paramBag">) {
  const params = api.stores.useDevelopStore((s) => s.params);
  const paramBag = api.stores.useDevelopStore((s) => s.paramBag);
  return <PresetSaveDialog {...props} params={params} paramBag={paramBag} />;
}

export function PresetsPanel() {
  const { Panel, ContextMenu } = api.components;
  const { Button, List, ListRow } = api.ui;
  const { useDevelopStore, useCatalogStore, usePresetsStore } = api.stores;
  const [hovered, setHovered] = React.useState<{ id: string; anchor: HTMLElement } | null>(null);
  const [saving, setSaving] = React.useState(false);
  const [updating, setUpdating] = React.useState<Preset | null>(null);
  const [renaming, setRenaming] = React.useState<Preset | null>(null);
  const [moving, setMoving] = React.useState<Preset | null>(null);
  const [menu, setMenu] = React.useState<{ preset: Preset; x: number; y: number } | null>(null);
  const [collision, setCollision] = React.useState<{ existing: Preset; pending: PendingSave } | null>(null);
  const [collapsed, setCollapsed] = React.useState<Set<string>>(new Set());
  const importNotice = React.useRef<NoticeHandle | null>(null);
  const photoId = useDevelopStore((s) => s.photoId);
  const photoName = useCatalogStore((s) => s.photos.find((p) => p.id === photoId)?.filename);
  const applyPreset = useDevelopStore((s) => s.applyPreset);
  const setPreviewParams = useDevelopStore((s) => s.setPreviewParams);
  const presets = usePresetsStore((s) => s.presets);
  const addPreset = usePresetsStore((s) => s.add);
  const updatePreset = usePresetsStore((s) => s.update);
  const renamePreset = usePresetsStore((s) => s.rename);
  const setPresetGroup = usePresetsStore((s) => s.setGroup);
  const removePreset = usePresetsStore((s) => s.remove);
  const importers = api.presets.useImporters();
  const t = api.i18n.useT();

  // Safety net: clear any lingering preview if the panel unmounts mid-hover.
  React.useEffect(() => () => setPreviewParams(null), [setPreviewParams]);

  // A preset carries only some adjustments; applying merges them over the
  // photo's current params (partial presets), so unselected settings are kept.
  // The live edit is read when a handler runs: the panel doesn't subscribe to
  // it, or every slider tick would re-render every preset row.
  const effective = (partial: Partial<DevelopParams>): DevelopParams =>
    api.develop.normalizeParams({
      ...useDevelopStore.getState().params,
      ...withoutProcessVersion(partial),
    });

  // The toolbar Export writes the live edit; name it after the open photo (sans
  // extension) so exports aren't all one collided file. No photo → generic name.
  const liveExportName = photoName?.replace(/\.[^.]+$/, "") || "preset";
  const exportLive = () => {
    const { params, paramBag } = useDevelopStore.getState();
    api.presets.exportFile(liveExportName, params, undefined, paramBag);
  };

  const groups = React.useMemo(() => groupNames(presets), [presets]);
  const groupsBesides = (id: string) => groupNames(presets.filter((p) => p.id !== id));

  // Ungrouped first, then each named group (insertion order), each keeping the
  // presets' stored order.
  const sections = React.useMemo(() => {
    const ungrouped = presets.filter((p) => !p.group);
    const named = groups.map((g) => ({
      group: g,
      items: presets.filter((p) => p.group?.toLowerCase() === g.toLowerCase()),
    }));
    return { ungrouped, named };
  }, [presets, groups]);

  // Always clear any hover preview before removing, so the viewport doesn't
  // keep showing a deleted preset's preview (the row unmounts, so its
  // onMouseLeave never fires).
  const deletePreset = (id: string) => {
    setPreviewParams(null);
    removePreset(id);
  };

  const confirmDelete = async (preset: Preset) => {
    const ok = await api.ui.confirmDialog({
      title: t("Delete preset"),
      message: t("Delete the preset “{name}”? This can’t be undone.", { name: preset.name }),
      confirmLabel: t("Delete"),
      variant: "danger",
    });
    if (ok) deletePreset(preset.id);
  };

  const applyKept = (pending: PendingSave) => {
    if (pending.applyOnSave) void applyPreset(effective(pending.params), pending.paramBag);
  };

  const commitSave = (typed: PendingSave) => {
    const pending = { ...typed, group: existingGroup(groups, typed.group) };
    const existing = presets.find((p) => p.name.toLowerCase() === pending.name.toLowerCase());
    if (existing) {
      setCollision({ existing, pending });
      return;
    }
    addPreset(pending.name, pending.params, pending.group, pending.paramBag);
    applyKept(pending);
  };

  const handleImport = async () => {
    const file = await api.presets.pickFile(api.presets.pickerAccept(importers));
    if (!file) return;
    importNotice.current?.close();
    importNotice.current = null;

    const outcome = await api.presets.importFile(file, importers);
    if (outcome.status !== "imported") {
      importNotice.current = api.ui.notify(importNoticeFor(outcome, file.name));
      return;
    }
    // Route through commitSave so a name clash offers Overwrite / Save-as-new.
    const { preset } = outcome;
    commitSave({
      name: preset.name,
      group: preset.group ?? "",
      params: preset.params,
      paramBag: preset.paramBag,
      applyOnSave: true,
    });
  };

  const renderPreset = (preset: Preset) => (
    <React.Fragment key={preset.id}>
      <ListRow
        label={preset.name}
        onClick={() => {
          setPreviewParams(null);
          void applyPreset(effective(preset.params), preset.paramBag);
        }}
        onMouseEnter={(e) => {
          setHovered({ id: preset.id, anchor: e.currentTarget });
          setPreviewParams(effective(preset.params), preset.paramBag);
        }}
        onMouseLeave={() => {
          setHovered((h) => (h?.id === preset.id ? null : h));
          setPreviewParams(null);
        }}
        onContextMenu={(e) => {
          e.preventDefault();
          // Drop the hover preview so the menu isn't shown over a previewed look.
          setPreviewParams(null);
          setHovered(null);
          setMenu({ preset, x: e.clientX, y: e.clientY });
        }}
        onRemove={() => void confirmDelete(preset)}
        removeLabel={t("Delete preset")}
      />
      {hovered?.id === preset.id && (
        <PresetTooltip
          name={preset.name}
          diffs={[
            ...api.presets.summarize(preset.params),
            ...api.presets.describeBag(preset.paramBag).map((label) => ({ label, value: t("adjusted") })),
          ]}
          anchor={hovered.anchor}
        />
      )}
    </React.Fragment>
  );

  return (
    <Panel id="Presets" title={t("Presets")} defaultOpen={false}>
      <div className={cls.toolbar}>
        <Button variant="secondary" size="sm" style={TOOL} onClick={() => setSaving(true)}>
          {t("Save preset…")}
        </Button>
        <Button variant="secondary" size="sm" style={TOOL} onClick={handleImport}>
          {t("Import")}
        </Button>
        <Button variant="secondary" size="sm" style={TOOL} onClick={exportLive}>
          {t("Export")}
        </Button>
      </div>

      {presets.length === 0 ? (
        <p className={cls.empty}>{t("No saved presets")}</p>
      ) : (
        <div className={cls.sections}>
          {sections.ungrouped.length > 0 && <List>{sections.ungrouped.map(renderPreset)}</List>}
          {sections.named.map(({ group, items }) => {
            const isCollapsed = collapsed.has(group);
            return (
              <div key={group}>
                <button
                  onClick={() =>
                    setCollapsed((s) => {
                      const next = new Set(s);
                      if (next.has(group)) next.delete(group);
                      else next.add(group);
                      return next;
                    })
                  }
                  className={cls.groupHeader}
                >
                  <span className={cls.caret}>{isCollapsed ? "▸" : "▾"}</span>
                  <span className={cls.groupName}>{group}</span>
                  <span className={cls.count}>{items.length}</span>
                </button>
                {!isCollapsed && <List>{items.map(renderPreset)}</List>}
              </div>
            );
          })}
        </div>
      )}

      {menu && (
        <ContextMenu
          x={menu.x}
          y={menu.y}
          items={[
            { label: t("Rename…"), onClick: () => setRenaming(menu.preset) },
            { label: t("Move to group…"), onClick: () => setMoving(menu.preset) },
            { label: t("Update with current settings"), onClick: () => setUpdating(menu.preset) },
            {
              label: t("Export…"),
              onClick: () =>
                api.presets.exportFile(menu.preset.name, menu.preset.params, menu.preset.group, menu.preset.paramBag),
            },
            "separator",
            { label: t("Delete"), danger: true, onClick: () => void confirmDelete(menu.preset) },
          ]}
          onClose={() => setMenu(null)}
        />
      )}

      {saving && (
        <LivePresetSaveDialog
          groups={groups}
          onSave={(result) => {
            setSaving(false);
            commitSave(result);
          }}
          onCancel={() => setSaving(false)}
        />
      )}

      {/* "Update with current settings": same dialogue as Save, but preloaded with
          the preset's name/group as a confirmation, writing back to the same
          preset id (with the current live params). */}
      {updating && (
        <LivePresetSaveDialog
          groups={groupsBesides(updating.id)}
          initialName={updating.name}
          initialGroup={updating.group}
          saveLabel={t("Update preset")}
          onSave={(result) => {
            updatePreset(
              updating.id,
              result.params,
              existingGroup(groupsBesides(updating.id), result.group),
              result.paramBag,
            );
            // A rename in this dialogue is honoured only when it doesn't collide
            // with a different preset; renamePreset trims and ignores empties.
            const collides = presets.some(
              (p) => p.id !== updating.id && p.name.toLowerCase() === result.name.toLowerCase(),
            );
            if (!collides) renamePreset(updating.id, result.name);
            setUpdating(null);
          }}
          onCancel={() => setUpdating(null)}
        />
      )}

      {renaming && (
        <PresetRenameDialog
          initialName={renaming.name}
          validate={(name) =>
            presets.some((p) => p.id !== renaming.id && p.name.toLowerCase() === name.toLowerCase())
              ? t("A preset with this name already exists.")
              : null
          }
          onRename={(name) => {
            renamePreset(renaming.id, name);
            setRenaming(null);
          }}
          onCancel={() => setRenaming(null)}
        />
      )}

      {moving && (
        <PresetMoveDialog
          initialGroup={moving.group}
          groups={groupsBesides(moving.id)}
          onMove={(group) => {
            setPresetGroup(moving.id, existingGroup(groupsBesides(moving.id), group));
            setMoving(null);
          }}
          onCancel={() => setMoving(null)}
        />
      )}

      {collision && (
        <PresetOverwriteDialog
          name={collision.existing.name}
          onOverwrite={() => {
            updatePreset(
              collision.existing.id,
              collision.pending.params,
              collision.pending.group,
              collision.pending.paramBag,
            );
            applyKept(collision.pending);
            setCollision(null);
          }}
          onSaveAsNew={() => {
            addPreset(
              nextAvailableName(presets, collision.pending.name),
              collision.pending.params,
              collision.pending.group,
              collision.pending.paramBag,
            );
            applyKept(collision.pending);
            setCollision(null);
          }}
          onCancel={() => setCollision(null)}
        />
      )}
    </Panel>
  );
}
