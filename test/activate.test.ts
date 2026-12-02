// What activate() registers: the Presets panel under core's old panel id, title
// and dock spot (so saved layouts keep it), and the stylesheet that gives the
// panel, its dialogues and its tooltip core's look.

import { describe, expect, it } from "vitest";
import { PresetsPanel } from "../src/PresetsPanel";
import { PANEL_ID, STYLESHEET_ID, activate } from "../src/index";
import { cls } from "../src/styles";
import { fakeApi } from "./support/fake-api";

const sheet = () => {
  const rig = fakeApi();
  activate(rig.api);
  return rig.stylesheets[0].css;
};

describe("activate", () => {
  it("registers exactly the Presets panel, as core's core.presets did", () => {
    const rig = fakeApi();
    activate(rig.api);
    expect(rig.panels).toEqual([
      {
        id: "core.presets",
        title: "Presets",
        component: PresetsPanel,
        defaultDock: { module: "develop", direction: "left", order: 2, width: 240, height: 200 },
        modules: ["develop"],
      },
    ]);
    expect(PANEL_ID).toBe("core.presets");
  });

  it("registers one stylesheet, coloured from the theme tokens", () => {
    const rig = fakeApi();
    activate(rig.api);
    expect(rig.stylesheets.map((s) => s.id)).toEqual([STYLESHEET_ID]);
    const css = rig.stylesheets[0].css;
    expect(css).toContain(`:where(.${cls.toolbar}) { margin-bottom: 0.5rem; display: flex; flex-wrap: wrap; gap: 0.25rem; }`);
    expect(css).toContain(`:where(.${cls.row}:hover .${cls.delete}) { opacity: 1; }`);
    expect(css).toContain(`:where(.${cls.delete}:hover) { color: var(--color-danger); }`);
    expect(css).toContain(`:where(.${cls.tooltip}) {`);
  });

  it("leaves the dialogue card and its backdrop to core's Dialog, styling neither", () => {
    expect(sheet()).not.toMatch(/safelight-presets-(backdrop|card|actions)/);
  });

  it("takes every colour and shadow from the theme tokens, with no colour literals", () => {
    const css = sheet();
    expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(/i);
    const tooltip = css.split("\n").find((line) => line.startsWith(`:where(.${cls.tooltip})`)) ?? "";
    expect(tooltip).toContain("box-shadow: var(--shadow-menu);");
  });

  it("gives the dialogues core's sibling chrome: muted tracked headings and field notes, primary message text", () => {
    const css = sheet();
    const rule = (c: string) => css.split("\n").find((line) => line.startsWith(`:where(.${c})`)) ?? "";
    for (const c of [cls.dialogHeading, cls.include]) {
      expect(rule(c)).toContain(
        "text-transform: var(--sl-heading-case); letter-spacing: var(--sl-heading-tracking); color: var(--color-text-muted);",
      );
    }
    for (const c of [cls.fieldEmpty, cls.fieldTag, cls.fieldValue]) {
      expect(rule(c)).toContain("color: var(--color-text-muted);");
    }
    expect(rule(cls.message)).toContain("color: var(--color-text-primary);");
    expect(css).not.toContain("safelight-presets-input");
  });

  it("leaves the toolbar's and dialogues' buttons to core's kit, styling none of them", () => {
    expect(sheet()).not.toMatch(/safelight-presets-(save|tool|button|primary|secondary)/);
  });

  it("keeps every class rule at zero specificity, below any stylesheet that restyles buttons or inputs", () => {
    const plain = sheet()
      .split("\n")
      .filter((line) => line.includes(".safelight-presets-"))
      .filter((line) => !line.trimStart().startsWith(":where("));
    expect(plain).toEqual([]);
  });

  it("sizes small text and sets headings with core's text tokens, which Larger text and Lowercase headings retune", () => {
    const css = sheet();
    const rule = (c: string) => css.split("\n").find((line) => line.startsWith(`:where(.${c})`)) ?? "";
    expect(css).not.toContain("html.sl-");
    expect(css).not.toMatch(/font-size: 1[01]px/);
    for (const c of [cls.empty, cls.groupHeader, cls.dialogHeading, cls.error, cls.include, cls.fieldTag]) {
      expect(rule(c)).toContain("font-size: var(--sl-text-xs);");
    }
    for (const c of [cls.row, cls.fieldEmpty, cls.field, cls.tooltip]) {
      expect(rule(c)).toContain("font-size: var(--sl-text-sm);");
    }
    expect(rule(cls.groupHeader)).toContain("text-transform: var(--sl-heading-case); letter-spacing: var(--sl-heading-tracking);");
  });

  it("sets group headers in core's section-heading weight, not bold", () => {
    const rule = sheet().split("\n").find((line) => line.startsWith(`:where(.${cls.groupHeader})`)) ?? "";
    expect(rule).not.toContain("font-weight");
  });

  it("lets the toolbar wrap rather than squeeze its labels", () => {
    const rule = sheet().split("\n").find((line) => line.startsWith(`:where(.${cls.toolbar})`)) ?? "";
    expect(rule).toContain("flex-wrap: wrap;");
  });

  it("sets Show all in plain text, without the heading's case or tracking", () => {
    const rule = sheet().split("\n").find((line) => line.startsWith(`:where(.${cls.showAll})`)) ?? "";
    expect(rule).toContain("text-transform: none; letter-spacing: normal;");
  });
});
