// The Save dialogue lists what core's preset fields offer and saves the checked
// ones: changed global fields pre-checked, per-image fields only under "Show
// all", and a display transform's settings carried with its field (a setting
// the photo never moved saved as its default, so the preset resets a tuned
// photo).

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PresetSaveDialog, type PresetSaveResult } from "../src/PresetSaveDialog";
import type { ParamBag } from "../src/preset-helpers";
import { React, initRuntime } from "../src/rt";
import type { DevelopParams, PresetField } from "../src/safelight";
import { cls } from "../src/styles";
import { fakeApi, normalizeParams, scalarFields } from "./support/fake-api";

afterEach(cleanup);

/** core's transformPresetField for a picked "test.tuned" transform with one
 *  `gain` setting (default 1). */
function tunedFields(params: DevelopParams, bag: ParamBag): PresetField[] {
  const gain = "test.tuned.gain";
  return [
    ...scalarFields(params),
    {
      id: "displayTransform",
      label: "Display transform",
      keys: ["displayTransform"],
      changed: params.displayTransform !== null || (bag[gain] !== undefined && bag[gain] !== 1),
      bagKeys: [gain],
      bagDefaults: { [gain]: 1 },
    },
    { id: "geometry", label: "Crop & geometry", keys: ["crop"], changed: true, scope: "per-image" },
    { id: "ext:test.warp", label: "Warp", keys: [], changed: true, scope: "per-image", extension: true, bagKeys: ["test.warp.amount"] },
  ];
}

function setup(
  params: Partial<DevelopParams>,
  paramBag: ParamBag,
  props: { initialName?: string; initialGroup?: string; saveLabel?: string; groups?: string[] } = {},
) {
  const rig = fakeApi({ fields: tunedFields });
  initRuntime(rig.api);
  const onSave = vi.fn<(result: PresetSaveResult) => void>();
  const onCancel = vi.fn<() => void>();
  render(
    <PresetSaveDialog
      params={normalizeParams({ crop: { x: 0.1, y: 0, width: 0.9, height: 1 }, ...params })}
      paramBag={paramBag}
      groups={props.groups ?? []}
      initialName={props.initialName}
      initialGroup={props.initialGroup}
      saveLabel={props.saveLabel}
      onSave={onSave}
      onCancel={onCancel}
    />,
  );
  return { rig, onSave, onCancel };
}

const nameBox = () => screen.getByRole<HTMLInputElement>("textbox", { name: "Preset name" });
const checkbox = (name: RegExp) => screen.getByRole<HTMLInputElement>("checkbox", { name });
const saveButton = (name = "Save preset") => screen.getByRole<HTMLButtonElement>("button", { name });

function save(name = "Tuned look", button = "Save preset") {
  fireEvent.change(nameBox(), { target: { value: name } });
  fireEvent.click(saveButton(button));
}

describe("a display transform with settings", () => {
  const BAG = { "test.tuned.gain": 2, "other.stage.x": 1 };

  it("saves the picked transform's settings with the pick", () => {
    const { onSave } = setup({ displayTransform: "test.tuned" }, BAG);
    save();
    expect(onSave.mock.calls[0][0].params).toEqual({ displayTransform: "test.tuned" });
    expect(onSave.mock.calls[0][0].paramBag).toEqual({ "test.tuned.gain": 2 });
  });

  it("saves a setting the photo never moved as its default, so the preset resets a tuned photo", () => {
    const { onSave } = setup({ displayTransform: "test.tuned" }, { "other.stage.x": 1 });
    save();
    const saved = JSON.parse(JSON.stringify(onSave.mock.calls[0][0].paramBag));
    expect(saved).toEqual({ "test.tuned.gain": 1 });
    expect({ "test.tuned.gain": 3, ...saved }).toEqual({ "test.tuned.gain": 1 });
  });

  it("pre-selects the field for a photo without a pick once a setting of the default transform moved", () => {
    const { onSave } = setup({}, BAG);
    expect(checkbox(/^Display transform/).checked).toBe(true);
    save();
    expect(onSave.mock.calls[0][0].params).toEqual({ displayTransform: null });
    expect(onSave.mock.calls[0][0].paramBag).toEqual({ "test.tuned.gain": 2 });
  });
});

describe("PresetSaveDialog", () => {
  it("lists and pre-checks only the changed global adjustments", () => {
    setup({ exposure: 0.5 }, {});
    expect(screen.getAllByRole("checkbox").map((c) => c.closest("label")?.textContent)).toEqual(["Show all", "exposure"]);
    expect(checkbox(/^exposure/).closest(`.${cls.field}`)?.textContent).toBe("exposure0.5");
    expect(checkbox(/^exposure/).checked).toBe(true);
  });

  it("offers every field under Show all, per-image ones unchecked and tagged on extension stages", () => {
    setup({ exposure: 0.5 }, {});
    fireEvent.click(checkbox(/^Show all/));
    expect(checkbox(/^contrast/).checked).toBe(false);
    expect(checkbox(/^Crop & geometry/).checked).toBe(false);
    expect(checkbox(/^Crop & geometry/).closest(`.${cls.field}`)?.textContent).toBe("Crop & geometry");
    expect(checkbox(/^Warp/).checked).toBe(false);
    expect(checkbox(/^Warp/).closest(`.${cls.field}`)?.textContent).toBe("Warpper-image");
  });

  it("explains an unedited photo and how to save defaults", () => {
    setup({}, {});
    screen.getByText("No adjustments on this photo. Enable “Show all” to save defaults.");
  });

  it("saves only once named and with something checked", () => {
    const { onSave } = setup({ exposure: 0.5 }, {});
    expect(saveButton().disabled).toBe(true);
    fireEvent.change(nameBox(), { target: { value: "   " } });
    expect(saveButton().disabled).toBe(true);
    fireEvent.change(nameBox(), { target: { value: "Bright" } });
    expect(saveButton().disabled).toBe(false);
    fireEvent.click(checkbox(/^exposure/));
    expect(saveButton().disabled).toBe(true);
    fireEvent.click(saveButton());
    expect(onSave).not.toHaveBeenCalled();
  });

  it("saves the trimmed name and group with the checked adjustments, from the button or Enter", () => {
    const { onSave } = setup({ exposure: 0.5, contrast: 20 }, {}, { groups: ["Portraits"] });
    fireEvent.change(nameBox(), { target: { value: "  Bright  " } });
    const group = screen.getByRole<HTMLInputElement>("combobox", { name: "Preset group (optional)" });
    fireEvent.change(group, { target: { value: " Portraits " } });
    fireEvent.click(checkbox(/^contrast/));
    fireEvent.keyDown(group, { key: "Enter" });
    expect(onSave.mock.calls).toEqual([[{ name: "Bright", group: "Portraits", params: { exposure: 0.5 }, paramBag: {} }]]);
  });

  it("suggests the existing groups that hold what is typed in the group field", () => {
    setup({ exposure: 0.5 }, {}, { groups: ["Portraits", "Landscapes", "Night"] });
    const group = screen.getByRole<HTMLInputElement>("combobox", { name: "Preset group (optional)" });
    fireEvent.focus(group);
    expect(screen.getAllByRole("option").map((o) => o.textContent)).toEqual(["Portraits", "Landscapes", "Night"]);
    fireEvent.change(group, { target: { value: "ra" } });
    expect(screen.getAllByRole("option").map((o) => o.textContent)).toEqual(["Portraits"]);
    fireEvent.click(screen.getByRole("option", { name: "Portraits" }));
    expect(group.value).toBe("Portraits");
  });

  it("shuts the group suggestions on the first Escape, cancelling only on the next", () => {
    const { onCancel } = setup({ exposure: 0.5 }, {}, { groups: ["Portraits"] });
    const group = screen.getByRole("combobox", { name: "Preset group (optional)" });
    fireEvent.focus(group);
    screen.getByRole("listbox");
    fireEvent.keyDown(group, { key: "Escape" });
    expect(screen.queryByRole("listbox")).toBeNull();
    expect(onCancel).not.toHaveBeenCalled();
    fireEvent.keyDown(group, { key: "Escape" });
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it("draws Show all and the adjustment boxes with the kit's Checkbox", () => {
    setup({ exposure: 0.5 }, {});
    expect(screen.getAllByRole("checkbox").map((c) => c.closest("label")?.dataset.kit)).toEqual(["checkbox", "checkbox"]);
    fireEvent.click(checkbox(/^Show all/));
    expect(screen.getAllByRole("checkbox").every((c) => c.closest("label")?.dataset.kit === "checkbox")).toBe(true);
  });

  it("preloads a preset's name and group for Update, with its own button label", () => {
    const { onSave } = setup({ exposure: 0.5 }, {}, { initialName: "Bright", initialGroup: "Portraits", saveLabel: "Update preset" });
    expect(nameBox().value).toBe("Bright");
    fireEvent.click(saveButton("Update preset"));
    expect(onSave.mock.calls[0][0]).toMatchObject({ name: "Bright", group: "Portraits" });
  });

  it("focuses the name field when it opens", () => {
    setup({}, {});
    expect(document.activeElement).toBe(nameBox());
  });

  it("draws its name and group fields with the kit's TextInput", () => {
    setup({}, {}, { groups: ["Portraits"] });
    const group = screen.getByRole<HTMLInputElement>("combobox", { name: "Preset group (optional)" });
    expect([nameBox().dataset.kit, group.dataset.kit]).toEqual(["text-input", "text-input"]);
  });

  it("opens in core's Dialog, named by its own heading, with Cancel and Save in the footer", () => {
    setup({}, {}, { saveLabel: "Update preset" });
    const dialog = screen.getByRole("dialog", { name: "Update preset" });
    expect([dialog.dataset.kit, dialog.dataset.width]).toEqual(["dialog", "360"]);
    const footer = dialog.querySelector("[data-kit='dialog-footer']");
    expect([...(footer?.querySelectorAll("button") ?? [])].map((b) => b.textContent)).toEqual(["Cancel", "Update preset"]);
  });

  it("cancels on Escape anywhere in the dialogue, from the button, or a press on the backdrop", () => {
    const { onCancel } = setup({ exposure: 0.5 }, {});
    fireEvent.keyDown(checkbox(/^exposure/), { key: "Escape" });
    expect(onCancel).toHaveBeenCalledTimes(1);
    fireEvent.click(nameBox());
    expect(onCancel).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    const backdrop = document.querySelector("[data-kit='dialog-backdrop']");
    if (!backdrop) throw new Error("no backdrop");
    fireEvent.click(backdrop);
    expect(onCancel).toHaveBeenCalledTimes(3);
  });
});
