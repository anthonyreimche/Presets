// Safelight — founded and principally authored by Anthony Reimche.
// Copyright (C) 2026 Anthony Reimche. Licensed under the GNU GPL v3 with an
// attribution-preservation term (GPL v3 §7b) — see LICENSE. This notice must
// be preserved in derived versions.

// Presets in the interface's language (Safelight 3.2.11, #326). Its text is
// keyed by the English: the panel, its dialogues and its notices read it
// through api.i18n, and what it registers (the panel's title) Safelight
// translates under the same key. Every locale file translates every key the
// extension shows. Preset and group names show as they were typed.

import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { activate } from "../src/index";
import { PresetsPanel } from "../src/PresetsPanel";
import { React, initRuntime } from "../src/rt";
import type { DevelopParams, Preset, PresetField } from "../src/safelight";
import { fakeApi, scalarFields, type Rig } from "./support/fake-api";

interface Manifest {
  name: string;
  minAppVersion: string;
  languages: { available: string[] };
}

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const LOCALES = join(ROOT, "locales");
const manifest: Manifest = JSON.parse(readFileSync(join(ROOT, "safelight.json"), "utf8"));
const locale = (code: string): Record<string, string> =>
  JSON.parse(readFileSync(join(LOCALES, `${code}.json`), "utf8"));
const placeholders = (text: string) => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

/** The scalars, and an extension's per-image field the Save dialogue tags. */
const withWarp = (params: DevelopParams): PresetField[] => [
  ...scalarFields(params),
  { id: "ext:test.warp", label: "Warp", keys: [], changed: true, scope: "per-image", extension: true, bagKeys: ["test.warp.amount"] },
];

const PRESETS: Preset[] = [
  { id: "a", name: "Bright", params: { exposure: 0.5 } },
  { id: "b", name: "Plain", params: {} },
  { id: "c", name: "Glow", group: "Looks", params: { exposure: 1 }, paramBag: { "test.glow.amount": 1 } },
];

const button = (name: string) => screen.getByRole<HTMLButtonElement>("button", { name });
const row = (name: string) => button(name).closest("li") as HTMLLIElement;

function fromMenu(preset: string, item: string) {
  fireEvent.contextMenu(button(preset), { clientX: 40, clientY: 60 });
  fireEvent.click(screen.getByRole("menuitem", { name: item }));
}

async function importFile(rig: Rig, file: File) {
  const before = rig.notices.length;
  rig.choose(file);
  fireEvent.click(button("Import"));
  await waitFor(() => expect(rig.notices.length).toBe(before + 1));
}

afterEach(cleanup);

/** Every key Presets shows: what it registers, and what the panel, its row
 *  menu, tooltips, dialogues and import notices ask for. */
async function shownKeys(): Promise<Set<string>> {
  const keys = new Set<string>();
  const rig = fakeApi({ fields: withWarp });
  activate(rig.api);
  for (const p of rig.panels) keys.add(p.title);
  keys.add(manifest.name);
  render(<PresetsPanel />);

  act(() => rig.presets.setState({ presets: PRESETS }));
  for (const name of ["Bright", "Plain", "Glow"]) {
    fireEvent.mouseEnter(row(name));
    fireEvent.mouseLeave(row(name));
  }

  fromMenu("Bright", "Rename…");
  fireEvent.change(screen.getByRole("textbox", { name: "Preset name" }), { target: { value: "Plain" } });
  fireEvent.click(button("Cancel"));
  fromMenu("Bright", "Move to group…");
  fireEvent.click(button("Cancel"));
  fromMenu("Bright", "Update with current settings");
  fireEvent.click(button("Cancel"));
  fromMenu("Bright", "Delete");
  await waitFor(() => expect(rig.confirms).toHaveLength(1));
  act(() => rig.confirms[0].resolve(false));

  fireEvent.click(button("Save preset…"));
  fireEvent.click(screen.getByRole("checkbox", { name: "Show all" }));
  fireEvent.change(screen.getByRole("textbox", { name: "Preset name" }), { target: { value: "Bright" } });
  fireEvent.click(screen.getByRole("checkbox", { name: "exposure" }));
  fireEvent.click(button("Save preset"));
  await screen.findByRole("dialog", { name: "Overwrite preset" });
  fireEvent.click(button("Cancel"));

  act(() => rig.installImporter("test.dcp", [".dcp"], async () => null));
  act(() =>
    rig.installImporter("test.lut", [".cube"], async () => {
      throw new Error("bad header");
    }),
  );
  for (const name of ["Look.xmp", "Look", "Look.dcp", "Look.cube", "Look.json"]) await importFile(rig, new File(["{"], name));

  act(() => rig.presets.setState({ presets: [] }));
  for (const k of rig.asked) keys.add(k);
  return keys;
}

describe("Presets in other languages", () => {
  it("declares the languages it ships, and needs the Safelight that reads them", () => {
    const files = readdirSync(LOCALES).map((f) => f.replace(/\.json$/, "")).sort();
    expect([...manifest.languages.available].sort()).toEqual(files);
    expect(manifest.minAppVersion).toBe("3.2.11");
  });

  it("translates every key it shows, in every language, with the same placeholders", async () => {
    const keys = [...(await shownKeys())].sort();
    for (const code of manifest.languages.available) {
      const table = locale(code);
      expect(keys.filter((k) => !(k in table)), `${code} is missing`).toEqual([]);
      expect(Object.keys(table).filter((k) => !keys.includes(k)), `${code} has unused`).toEqual([]);
      for (const k of keys) expect(placeholders(table[k]), `${code} ${k}`).toEqual(placeholders(k));
    }
  });

  it("labels the toolbar and the empty list in the language in use", () => {
    const fr = locale("fr");
    const rig = fakeApi({ language: "fr", messages: fr });
    initRuntime(rig.api);
    render(<PresetsPanel />);
    expect(screen.getByRole("region", { name: fr.Presets })).toBeTruthy();
    expect(button(fr["Save preset…"])).toBeTruthy();
    expect(button(fr.Import)).toBeTruthy();
    expect(screen.getByText(fr["No saved presets"])).toBeTruthy();
    expect(screen.queryByText("No saved presets")).toBeNull();
  });

  it("explains an import in the language in use, naming the file", async () => {
    const de = locale("de");
    const rig = fakeApi({ language: "de", messages: de });
    initRuntime(rig.api);
    render(<PresetsPanel />);
    rig.choose(new File(["{}"], "look.json"));
    fireEvent.click(button(de.Import));
    await waitFor(() => expect(rig.notices).toHaveLength(1));
    expect(rig.notices[0].options.message).toBe(
      de["“{file}” isn't a Safelight preset this version can read."].replace("{file}", "look.json"),
    );
  });
});
