// The Presets panel against a fake API over real zustand stores: import
// feedback (a file nothing can read says why, a missing importer points at the
// Extensions store), presets previewed and applied at the open photo's process
// version, saving with name clashes, the row menu, groups, and export.

import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { PresetsPanel } from "../src/PresetsPanel";
import { React, initRuntime } from "../src/rt";
import type { Preset } from "../src/safelight";
import { cls } from "../src/styles";
import {
  CURRENT_PROCESS_VERSION,
  LEGACY_PROCESS_VERSION,
  fakeApi,
  normalizeParams,
  type Rig,
} from "./support/fake-api";

afterEach(cleanup);

const NO_XMP_IMPORTER = "No installed extension can import .xmp presets.";

const xmp = (name = "Warm Matte.xmp") => new File(["<x:xmpmeta/>"], name, { type: "application/rdf+xml" });

function mount(presets: Preset[] = []): Rig {
  const rig = fakeApi();
  rig.presets.setState({ presets });
  initRuntime(rig.api);
  render(<PresetsPanel />);
  return rig;
}

const button = (name: string) => screen.getByRole<HTMLButtonElement>("button", { name });

async function importFile(rig: Rig, file: File) {
  rig.choose(file);
  fireEvent.click(button("Import"));
  await waitFor(() => expect(rig.pickerAccepts.length).toBeGreaterThan(0));
}

const preset = (id: string, name: string, extra: Partial<Preset> = {}): Preset => ({
  id,
  name,
  params: { exposure: 0.5 },
  ...extra,
});

function openMenu(name: string) {
  fireEvent.contextMenu(button(name), { clientX: 40, clientY: 60 });
  return screen.getByRole("menu");
}

const menuItem = (label: string) => screen.getByRole("menuitem", { name: label });

describe("PresetsPanel", () => {
  it("renders inside core's Panel titled Presets, collapsed by default", () => {
    const rig = mount();
    expect(rig.panelProps.at(-1)).toEqual({ id: "Presets", title: "Presets", defaultOpen: false });
    expect(screen.getByRole("region", { name: "Presets" })).toBeTruthy();
  });

  it("draws its toolbar with the kit's small secondary Buttons", () => {
    mount();
    const toolbar = [...document.querySelectorAll<HTMLButtonElement>(`.${cls.toolbar} button`)];
    expect(toolbar.map((b) => [b.textContent, b.dataset.kit, b.dataset.variant, b.dataset.size])).toEqual([
      ["Save preset…", "button", "secondary", "sm"],
      ["Import", "button", "secondary", "sm"],
      ["Export", "button", "secondary", "sm"],
    ]);
  });

  it("keeps each toolbar label on one line, sizing the buttons to their labels", () => {
    mount();
    const toolbar = [...document.querySelectorAll<HTMLButtonElement>(`.${cls.toolbar} button`)];
    expect(toolbar.map((b) => [b.style.whiteSpace, b.style.flex])).toEqual([
      ["nowrap", "1 1 auto"],
      ["nowrap", "1 1 auto"],
      ["nowrap", "1 1 auto"],
    ]);
  });

  it("shows the toolbar and an empty-state line with no presets", () => {
    mount();
    expect([...document.querySelectorAll(`.${cls.toolbar} button`)].map((b) => b.textContent)).toEqual([
      "Save preset…",
      "Import",
      "Export",
    ]);
    expect(screen.getByText("No saved presets").className).toBe(cls.empty);
  });
});

describe("PresetsPanel import feedback", () => {
  it("explains a file type no extension imports in a notice whose button opens the store on Presets", async () => {
    const rig = mount();
    await importFile(rig, xmp());

    await waitFor(() => expect(rig.notices).toHaveLength(1));
    const { options } = rig.notices[0];
    expect(options).toMatchObject({ message: NO_XMP_IMPORTER, tone: "warning", action: { label: "Browse importers" } });
    options.action?.run();
    expect(rig.storeOpened).toEqual(["preset"]);
  });

  it("shows import feedback in core's notices, not in the panel", async () => {
    const rig = mount();
    await importFile(rig, xmp());
    await waitFor(() => expect(rig.notices).toHaveLength(1));
    expect(screen.queryByText(NO_XMP_IMPORTER)).toBeNull();
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("opens the picker on Safelight's own presets and every importer's file types", async () => {
    const rig = mount();
    act(() => rig.installImporter("test.dng", [".dcp"], async () => null));
    fireEvent.click(button("Import"));
    await waitFor(() => expect(rig.pickerAccepts).toEqual([".json,.xmp,.lrtemplate,.dcp"]));
  });

  it("does nothing when the picker is cancelled", async () => {
    const rig = mount();
    rig.choose(null);
    fireEvent.click(button("Import"));
    await waitFor(() => expect(rig.pickerAccepts).toHaveLength(1));
    expect(rig.notices).toEqual([]);
    expect(rig.presets.getState().presets).toEqual([]);
  });

  it("says so when the importer finds no develop settings, saving nothing", async () => {
    const rig = mount();
    act(() => rig.installImporter("test.lightroom.xmp", [".xmp"], async () => null));
    await importFile(rig, xmp());

    await waitFor(() =>
      expect(rig.notices.map((n) => n.options)).toEqual([
        { message: "Couldn't find any develop settings in “Warm Matte.xmp”.", tone: "warning" },
      ]),
    );
    expect(rig.presets.getState().presets).toEqual([]);
  });

  it("says why when the importer fails reading the file, saving nothing", async () => {
    const rig = mount();
    act(() =>
      rig.installImporter("test.lightroom.xmp", [".xmp"], async () => {
        throw new Error("unexpected end of file");
      }),
    );
    await importFile(rig, xmp());

    await waitFor(() =>
      expect(rig.notices.map((n) => n.options)).toEqual([
        { message: "Couldn't read “Warm Matte.xmp”: unexpected end of file", tone: "error" },
      ]),
    );
    expect(rig.presets.getState().presets).toEqual([]);
  });

  it("says so when a .json file isn't a Safelight preset", async () => {
    const rig = mount();
    await importFile(rig, new File(["{}"], "look.json", { type: "application/json" }));

    await waitFor(() =>
      expect(rig.notices.map((n) => n.options)).toEqual([
        { message: "“look.json” isn't a Safelight preset this version can read.", tone: "error" },
      ]),
    );
  });

  it("takes the notice down once an import succeeds, saving and applying the preset", async () => {
    const rig = mount();
    await importFile(rig, xmp());
    await waitFor(() => expect(rig.notices).toHaveLength(1));

    act(() =>
      rig.installImporter("test.lightroom.xmp", [".xmp"], async () => ({
        name: "Warm Matte",
        params: { exposure: 0.35 },
      })),
    );
    rig.pickerAccepts.length = 0;
    await importFile(rig, xmp());

    await screen.findByRole("button", { name: "Warm Matte" });
    expect(rig.notices.map((n) => n.closed)).toEqual([true]);
    expect(rig.presets.getState().presets.map((p) => [p.name, p.params])).toEqual([["Warm Matte", { exposure: 0.35 }]]);
    expect(rig.develop.getState().params.exposure).toBe(0.35);
  });

  it("offers Overwrite or Save as new when an imported preset's name is taken", async () => {
    const rig = mount([preset("p1", "Warm Matte")]);
    const file = new File(
      [JSON.stringify({ format: "safelight-preset", name: "warm matte", params: { contrast: 10 } })],
      "warm.safelight.json",
    );
    await importFile(rig, file);

    await screen.findByText("A preset named “Warm Matte” already exists.");
    fireEvent.click(button("Save as new"));
    expect(rig.presets.getState().presets.map((p) => p.name)).toEqual(["Warm Matte", "warm matte 2"]);
  });

  it("applies an imported preset whose name is taken only once it is kept, leaving the photo as it was on Cancel", async () => {
    const clash = () =>
      new File(
        [JSON.stringify({ format: "safelight-preset", name: "Warm Matte", params: { contrast: 25 } })],
        "warm.safelight.json",
      );
    const rig = mount([preset("p1", "Warm Matte")]);
    await importFile(rig, clash());
    await screen.findByRole("dialog", { name: "Overwrite preset" });
    expect(rig.applied).toEqual([]);
    fireEvent.click(button("Cancel"));
    expect(rig.applied).toEqual([]);
    expect(rig.develop.getState().params.contrast).toBe(0);

    rig.pickerAccepts.length = 0;
    await importFile(rig, clash());
    await screen.findByRole("dialog", { name: "Overwrite preset" });
    fireEvent.click(button("Overwrite"));
    expect(rig.develop.getState().params.contrast).toBe(25);

    act(() => rig.develop.setState({ params: normalizeParams({ processVersion: CURRENT_PROCESS_VERSION }) }));
    rig.pickerAccepts.length = 0;
    await importFile(rig, clash());
    await screen.findByRole("dialog", { name: "Overwrite preset" });
    fireEvent.click(button("Save as new"));
    expect(rig.develop.getState().params.contrast).toBe(25);
    expect(rig.applied).toHaveLength(2);
  });

  it("replaces an earlier import's notice with the next one's", async () => {
    const rig = mount();
    await importFile(rig, xmp());
    await waitFor(() => expect(rig.notices).toHaveLength(1));
    rig.pickerAccepts.length = 0;
    await importFile(rig, new File(["{}"], "look.json", { type: "application/json" }));
    await waitFor(() => expect(rig.notices).toHaveLength(2));
    expect(rig.notices.map((n) => n.closed)).toEqual([true, false]);
  });
});

describe("PresetsPanel process versions", () => {
  // Export and import drop a preset's version, but a hand-edited or
  // extension-written preset can still carry one; the open photo's must win.
  it.each([
    { open: LEGACY_PROCESS_VERSION, carried: CURRENT_PROCESS_VERSION },
    { open: CURRENT_PROCESS_VERSION, carried: LEGACY_PROCESS_VERSION },
  ])(
    "previews and applies a preset at the open photo's version ($open), not the preset's ($carried)",
    ({ open, carried }) => {
      const rig = fakeApi();
      rig.develop.setState({ params: normalizeParams({ processVersion: open }) });
      rig.presets.setState({
        presets: [preset("p1", "Warm Matte", { params: { exposure: 0.5, processVersion: carried } })],
      });
      initRuntime(rig.api);
      render(<PresetsPanel />);
      const row = button("Warm Matte");

      fireEvent.mouseEnter(row.parentElement as HTMLElement);
      expect(rig.previews.at(-1)?.params?.processVersion).toBe(open);
      expect(rig.develop.getState().previewParams?.exposure).toBe(0.5);

      fireEvent.click(row);
      expect(rig.applied.at(-1)?.params.processVersion).toBe(open);
      expect(rig.develop.getState().params.exposure).toBe(0.5);
      expect(rig.develop.getState().params.processVersion).toBe(open);
    },
  );
});

describe("PresetsPanel hover and apply", () => {
  it("merges a preset over the live edit, keeping adjustments it doesn't carry", () => {
    const rig = mount([preset("p1", "Bright")]);
    act(() =>
      rig.develop.setState({ params: normalizeParams({ processVersion: 2, contrast: 15 }), paramBag: { "a.b.c": 1 } }),
    );
    fireEvent.click(button("Bright"));
    expect(rig.applied).toEqual([
      { params: normalizeParams({ processVersion: 2, contrast: 15, exposure: 0.5 }), paramBag: undefined },
    ]);
    expect(rig.develop.getState().paramBag).toEqual({ "a.b.c": 1 });
  });

  it("previews on hover with the preset's bag, tooltips its changes, and clears both on leave", () => {
    const rig = mount([preset("p1", "Glow", { paramBag: { "test.glow.amount": 0.4 } })]);
    const row = button("Glow").parentElement as HTMLElement;

    fireEvent.mouseEnter(row);
    expect(rig.previews.at(-1)).toEqual({
      params: normalizeParams({ processVersion: 2, exposure: 0.5 }),
      paramBag: { "test.glow.amount": 0.4 },
    });
    const tip = screen.getByRole("tooltip");
    expect([...tip.querySelectorAll(`.${cls.tipRow}`)].map((r) => r.textContent)).toEqual([
      "exposure0.5",
      "test.glowadjusted",
    ]);

    fireEvent.mouseLeave(row);
    expect(rig.previews.at(-1)).toEqual({ params: null, paramBag: undefined });
    expect(screen.queryByRole("tooltip")).toBeNull();
  });

  it("clears the preview before applying", () => {
    const rig = mount([preset("p1", "Bright")]);
    fireEvent.mouseEnter(button("Bright").parentElement as HTMLElement);
    fireEvent.click(button("Bright"));
    expect(rig.previews.at(-1)?.params).toBeNull();
    expect(rig.develop.getState().previewParams).toBeNull();
  });

  it("clears a lingering preview when the panel unmounts", () => {
    const rig = mount([preset("p1", "Bright")]);
    fireEvent.mouseEnter(button("Bright").parentElement as HTMLElement);
    cleanup();
    expect(rig.previews.at(-1)?.params).toBeNull();
  });
});

describe("PresetsPanel saving", () => {
  function saveAs(name: string, group = "") {
    fireEvent.click(button("Save preset…"));
    fireEvent.change(screen.getByRole("textbox", { name: "Preset name" }), { target: { value: name } });
    fireEvent.change(screen.getByRole("combobox", { name: "Preset group (optional)" }), { target: { value: group } });
    fireEvent.click(button("Save preset"));
  }

  function editLive(rig: Rig) {
    act(() => rig.develop.setState({ params: normalizeParams({ processVersion: 2, exposure: 1.2 }) }));
  }

  it("focuses the name field on open and hands focus back to Save preset… on close, as core's Dialog does", () => {
    const rig = mount();
    editLive(rig);
    const trigger = button("Save preset…");
    trigger.focus();
    fireEvent.click(trigger);
    expect(document.activeElement).toBe(screen.getByRole("textbox", { name: "Preset name" }));
    fireEvent.click(button("Cancel"));
    expect(document.activeElement).toBe(trigger);
  });

  it("draws every dialogue's actions with the kit's Buttons: primary to go ahead, secondary otherwise", () => {
    const rig = mount([preset("a", "Warm")]);
    const look = (name: string) => [button(name).dataset.kit, button(name).dataset.variant];
    editLive(rig);
    fireEvent.click(button("Save preset…"));
    expect([look("Cancel"), look("Save preset")]).toEqual([
      ["button", "secondary"],
      ["button", "primary"],
    ]);
    fireEvent.click(button("Cancel"));
    saveAs("Warm");
    expect([look("Overwrite"), look("Save as new"), look("Cancel")]).toEqual([
      ["button", "primary"],
      ["button", "secondary"],
      ["button", "secondary"],
    ]);
    fireEvent.click(button("Cancel"));
    fireEvent.contextMenu(button("Warm"));
    fireEvent.click(menuItem("Rename…"));
    expect([look("Cancel"), look("Rename")]).toEqual([
      ["button", "secondary"],
      ["button", "primary"],
    ]);
    fireEvent.click(button("Cancel"));
    fireEvent.contextMenu(button("Warm"));
    fireEvent.click(menuItem("Move to group…"));
    expect([look("Cancel"), look("Move")]).toEqual([
      ["button", "secondary"],
      ["button", "primary"],
    ]);
  });

  it("saves the live edit's checked adjustments as a new preset", () => {
    const rig = mount();
    editLive(rig);
    saveAs("Bright", "Daylight");
    expect(rig.presets.getState().presets).toEqual([
      { id: "preset-1", name: "Bright", group: "Daylight", params: { exposure: 1.2 } },
    ]);
    expect(screen.queryByRole("textbox", { name: "Preset name" })).toBeNull();
  });

  it("overwrites a preset of the same name in place when asked", () => {
    const rig = mount([preset("p1", "Bright", { group: "Old" }), preset("p2", "Other")]);
    editLive(rig);
    saveAs("BRIGHT");
    screen.getByText("A preset named “Bright” already exists.");
    fireEvent.click(button("Overwrite"));
    expect(rig.presets.getState().presets).toEqual([
      { id: "p1", name: "Bright", group: undefined, params: { exposure: 1.2 } },
      preset("p2", "Other"),
    ]);
  });

  it("saves under the next free name when asked, or saves nothing on Cancel", () => {
    const rig = mount([preset("p1", "Bright"), preset("p2", "Bright 2")]);
    editLive(rig);
    saveAs("Bright");
    fireEvent.click(button("Cancel"));
    expect(rig.presets.getState().presets).toHaveLength(2);

    saveAs("Bright");
    fireEvent.click(button("Save as new"));
    expect(rig.presets.getState().presets.map((p) => p.name)).toEqual(["Bright", "Bright 2", "Bright 3"]);
  });

  it("asks about a clash in core's Dialog, closing on Escape", () => {
    const rig = mount([preset("p1", "Bright")]);
    editLive(rig);
    saveAs("Bright");
    const dialog = screen.getByRole("dialog", { name: "Overwrite preset" });
    const footer = dialog.querySelector("[data-kit='dialog-footer']");
    expect([...(footer?.querySelectorAll("button") ?? [])].map((b) => b.textContent)).toEqual([
      "Overwrite",
      "Save as new",
      "Cancel",
    ]);
    fireEvent.keyDown(button("Overwrite"), { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(rig.presets.getState().presets).toHaveLength(1);
  });
});

describe("PresetsPanel row menu", () => {
  it("offers core's preset actions at the click point", () => {
    mount([preset("p1", "Bright")]);
    const menu = openMenu("Bright");
    expect([menu.dataset.x, menu.dataset.y]).toEqual(["40", "60"]);
    expect([...menu.children].map((c) => (c.getAttribute("role") === "separator" ? "—" : c.textContent))).toEqual([
      "Rename…",
      "Move to group…",
      "Update with current settings",
      "Export…",
      "—",
      "Delete",
    ]);
    expect(menuItem("Delete").dataset.danger).toBe("");
  });

  it("drops the hover preview and tooltip when the menu opens", () => {
    const rig = mount([preset("p1", "Bright")]);
    fireEvent.mouseEnter(button("Bright").parentElement as HTMLElement);
    openMenu("Bright");
    expect(rig.previews.at(-1)?.params).toBeNull();
    expect(screen.queryByRole("tooltip")).toBeNull();
  });

  it("renames, refusing a name another preset has", () => {
    const rig = mount([preset("p1", "Bright"), preset("p2", "Moody")]);
    openMenu("Bright");
    fireEvent.click(menuItem("Rename…"));
    expect(screen.queryByRole("menu")).toBeNull();
    const box = screen.getByRole<HTMLInputElement>("textbox", { name: "Preset name" });
    expect(box.value).toBe("Bright");

    fireEvent.change(box, { target: { value: "moody" } });
    screen.getByText("A preset with this name already exists.");
    expect(button("Rename").disabled).toBe(true);

    fireEvent.change(box, { target: { value: "  Sunny  " } });
    fireEvent.keyDown(box, { key: "Enter" });
    expect(rig.presets.getState().presets.map((p) => p.name)).toEqual(["Sunny", "Moody"]);
  });

  it("draws the Rename and Move fields with the kit's TextInput, their text selected on open", () => {
    mount([preset("p1", "Bright", { group: "Day" })]);
    openMenu("Bright");
    fireEvent.click(menuItem("Rename…"));
    const name = screen.getByRole<HTMLInputElement>("textbox", { name: "Preset name" });
    expect(name.dataset.kit).toBe("text-input");
    expect(document.activeElement).toBe(name);
    expect([name.selectionStart, name.selectionEnd]).toEqual([0, "Bright".length]);
    fireEvent.click(button("Cancel"));

    openMenu("Bright");
    fireEvent.click(menuItem("Move to group…"));
    const group = screen.getByRole<HTMLInputElement>("combobox", { name: "Preset group" });
    expect(group.dataset.kit).toBe("text-input");
    expect(document.activeElement).toBe(group);
    expect([group.selectionStart, group.selectionEnd]).toEqual([0, "Day".length]);
  });

  it("opens Rename and Move in core's titled Dialog, closing on Escape", () => {
    mount([preset("p1", "Bright")]);
    openMenu("Bright");
    fireEvent.click(menuItem("Rename…"));
    screen.getByRole("dialog", { name: "Rename preset" });
    fireEvent.keyDown(button("Rename"), { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();

    openMenu("Bright");
    fireEvent.click(menuItem("Move to group…"));
    screen.getByRole("dialog", { name: "Move to group" });
    fireEvent.keyDown(screen.getByRole("combobox", { name: "Preset group" }), { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("shuts the group suggestions on the first Escape and closes Move to group on the next", () => {
    mount([preset("p1", "Bright"), preset("p2", "Moody", { group: "Basics" })]);
    openMenu("Bright");
    fireEvent.click(menuItem("Move to group…"));
    const group = screen.getByRole("combobox", { name: "Preset group" });
    fireEvent.focus(group);
    expect(screen.getAllByRole("option").map((o) => o.textContent)).toEqual(["Basics"]);
    fireEvent.keyDown(group, { key: "Escape" });
    expect(screen.queryByRole("listbox")).toBeNull();
    screen.getByRole("dialog", { name: "Move to group" });
    fireEvent.keyDown(group, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("moves on Enter from the group field", () => {
    const rig = mount([preset("p1", "Bright")]);
    openMenu("Bright");
    fireEvent.click(menuItem("Move to group…"));
    const group = screen.getByRole("combobox", { name: "Preset group" });
    fireEvent.change(group, { target: { value: "Day" } });
    fireEvent.keyDown(group, { key: "Enter" });
    expect(rig.presets.getState().presets.map((p) => p.group)).toEqual(["Day"]);
  });

  it("moves a preset to a group, offering the existing ones", () => {
    const rig = mount([preset("p1", "Bright"), preset("p2", "Moody", { group: "Night" })]);
    openMenu("Bright");
    fireEvent.click(menuItem("Move to group…"));
    const group = screen.getByRole("combobox", { name: "Preset group" });
    fireEvent.focus(group);
    expect(screen.getAllByRole("option").map((o) => o.textContent)).toEqual(["Night"]);
    fireEvent.change(group, { target: { value: "ni" } });
    expect(screen.getAllByRole("option").map((o) => o.textContent)).toEqual(["Night"]);
    fireEvent.change(group, { target: { value: " Night " } });
    expect(screen.queryByRole("listbox")).toBeNull();
    fireEvent.click(button("Move"));
    expect(rig.presets.getState().presets.map((p) => p.group)).toEqual(["Night", "Night"]);
  });

  it("updates a preset with the live edit, renaming it unless the name is taken", () => {
    const rig = mount([preset("p1", "Bright", { group: "Day" }), preset("p2", "Moody")]);
    act(() => rig.develop.setState({ params: normalizeParams({ processVersion: 2, contrast: 30 }) }));
    openMenu("Bright");
    fireEvent.click(menuItem("Update with current settings"));
    const box = screen.getByRole<HTMLInputElement>("textbox", { name: "Preset name" });
    expect(box.value).toBe("Bright");
    fireEvent.change(box, { target: { value: "Moody" } });
    fireEvent.click(button("Update preset"));
    expect(rig.presets.getState().presets[0]).toEqual({
      id: "p1",
      name: "Bright",
      group: "Day",
      params: { contrast: 30 },
    });

    openMenu("Bright");
    fireEvent.click(menuItem("Update with current settings"));
    fireEvent.change(screen.getByRole("textbox", { name: "Preset name" }), { target: { value: "Punchy" } });
    fireEvent.click(button("Update preset"));
    expect(rig.presets.getState().presets.map((p) => p.name)).toEqual(["Punchy", "Moody"]);
  });

  it("exports the preset itself", () => {
    const rig = mount([preset("p1", "Glow", { group: "FX", paramBag: { "a.b.c": 1 } })]);
    openMenu("Glow");
    fireEvent.click(menuItem("Export…"));
    expect(rig.exports).toEqual([{ name: "Glow", params: { exposure: 0.5 }, group: "FX", paramBag: { "a.b.c": 1 } }]);
  });

  it("deletes only after confirming in the app's own dialogue, clearing any preview", async () => {
    const rig = mount([preset("p1", "Bright")]);
    openMenu("Bright");
    fireEvent.click(menuItem("Delete"));
    expect(rig.confirms.map((c) => c.options)).toEqual([
      {
        title: "Delete preset",
        message: "Delete the preset “Bright”? This can’t be undone.",
        confirmLabel: "Delete",
        variant: "danger",
      },
    ]);
    await act(async () => rig.confirms[0].resolve(false));
    expect(rig.presets.getState().presets).toHaveLength(1);

    fireEvent.click(screen.getByTitle("Delete preset"));
    await act(async () => rig.confirms[1].resolve(true));
    expect(rig.presets.getState().presets).toEqual([]);
    expect(rig.previews.at(-1)?.params).toBeNull();
    screen.getByText("No saved presets");
  });
});

describe("PresetsPanel rows", () => {
  it("draws each preset as the kit's list row, with its ✕ named Delete preset", () => {
    mount([preset("p1", "Bright"), preset("p2", "Moody")]);
    const rows = [...document.querySelectorAll('[data-kit="list-row"]')];
    expect(rows.map((r) => r.querySelector('[data-part="main"]')?.textContent)).toEqual(["Bright", "Moody"]);
    expect(rows[0].querySelector('[data-part="remove"]')?.getAttribute("aria-label")).toBe("Delete preset");
  });
});

describe("PresetsPanel groups", () => {
  it("lists ungrouped presets first, then each group with its count, collapsing on click", () => {
    mount([
      preset("p1", "A", { group: "Night" }),
      preset("p2", "B"),
      preset("p3", "C", { group: "Day" }),
      preset("p4", "D", { group: "Night" }),
    ]);
    const listed = () => [...document.querySelectorAll(`[data-part="main"], .${cls.groupHeader}`)].map((e) => e.textContent);
    expect(listed()).toEqual(["B", "▾Night2", "A", "D", "▾Day1", "C"]);

    fireEvent.click(button("▾Night2"));
    expect(listed()).toEqual(["B", "▸Night2", "▾Day1", "C"]);
    fireEvent.click(button("▸Night2"));
    expect(listed()).toEqual(["B", "▾Night2", "A", "D", "▾Day1", "C"]);
  });

  it("matches a typed group to an existing one regardless of case, keeping the existing spelling", () => {
    const rig = mount([preset("p1", "Bright"), preset("p2", "Warm", { group: "Looks" })]);
    openMenu("Bright");
    fireEvent.click(menuItem("Move to group…"));
    const group = screen.getByRole("combobox", { name: "Preset group" });
    fireEvent.change(group, { target: { value: "looks" } });
    expect(screen.getAllByRole("option").map((o) => o.textContent)).toEqual(["Looks"]);
    fireEvent.click(button("Move"));
    expect(rig.presets.getState().presets.map((p) => p.group)).toEqual(["Looks", "Looks"]);
  });

  it("saves and updates into an existing group typed in another case", () => {
    const rig = mount([preset("p1", "Warm", { group: "Looks" })]);
    act(() => rig.develop.setState({ params: normalizeParams({ processVersion: 2, exposure: 1.2 }) }));
    fireEvent.click(button("Save preset…"));
    fireEvent.change(screen.getByRole("textbox", { name: "Preset name" }), { target: { value: "Bright" } });
    fireEvent.change(screen.getByRole("combobox", { name: "Preset group (optional)" }), { target: { value: "LOOKS" } });
    fireEvent.click(button("Save preset"));
    expect(rig.presets.getState().presets.map((p) => p.group)).toEqual(["Looks", "Looks"]);

    openMenu("Warm");
    fireEvent.click(menuItem("Update with current settings"));
    fireEvent.change(screen.getByRole("combobox", { name: "Preset group (optional)" }), {
      target: { value: "looks " },
    });
    fireEvent.click(button("Update preset"));
    expect(rig.presets.getState().presets.map((p) => p.group)).toEqual(["Looks", "Looks"]);
  });

  it("shows stored groups that differ only in case as one group, under the first spelling", () => {
    mount([preset("p1", "A", { group: "Looks" }), preset("p2", "B", { group: "LOOKS" })]);
    const listed = () => [...document.querySelectorAll(`[data-part="main"], .${cls.groupHeader}`)].map((e) => e.textContent);
    expect(listed()).toEqual(["▾Looks2", "A", "B"]);
  });

  it("follows preset changes made elsewhere", () => {
    const rig = mount();
    act(() => rig.presets.getState().add("Fresh", { clarity: 10 }));
    expect(within(screen.getByRole("region", { name: "Presets" })).getByRole("button", { name: "Fresh" })).toBeTruthy();
  });
});

describe("PresetsPanel export", () => {
  it("exports the live edit named after the open photo, without its file extension", () => {
    const rig = mount();
    act(() =>
      rig.develop.setState({ params: normalizeParams({ processVersion: 2, exposure: 1 }), paramBag: { "a.b.c": 2 } }),
    );
    fireEvent.click(button("Export"));
    expect(rig.exports).toEqual([
      {
        name: "DSCF0042",
        params: normalizeParams({ processVersion: 2, exposure: 1 }),
        group: undefined,
        paramBag: { "a.b.c": 2 },
      },
    ]);
  });

  it("falls back to a generic name with no photo open", () => {
    const rig = mount();
    act(() => rig.develop.setState({ photoId: null }));
    fireEvent.click(button("Export"));
    expect(rig.exports[0].name).toBe("preset");
  });
});
