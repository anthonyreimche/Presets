// A stand-in Safelight API over real React, React DOM and zustand. The develop
// and presets stores behave as core's do (previews and applied presets keep the
// open photo's process version, preset edits keep id and position), the preset
// services mirror core's preset-io and preset-summary closely enough for the
// panel's outcomes, the Dialog keeps core's Esc, Enter and backdrop contract,
// and every call the panel makes into the host is recorded. Only the parts of
// the API the extension uses are built, so the whole is cast to SafelightAPI.

import * as React from "react";
import { createPortal } from "react-dom";
import { create, type StoreApi, type UseBoundStore } from "zustand";
import type { ParamBag } from "../../src/preset-helpers";
import type {
  ConfirmDialogOptions,
  ContextMenuProps,
  DevelopParams,
  DevelopState,
  DialogProps,
  NoticeOptions,
  PanelContribution,
  PanelProps,
  Preset,
  PresetDiff,
  PresetField,
  PresetImportOutcome,
  PresetsState,
  RegisteredPresetImporter,
  SafelightAPI,
  StylesheetContribution,
  TextInputProps,
  UITokens,
} from "../../src/safelight";

export const TOKENS: UITokens = {
  surface0: "var(--color-surface-0)",
  surface1: "var(--color-surface-1)",
  surface2: "var(--color-surface-2)",
  surface3: "var(--color-surface-3)",
  surface4: "var(--color-surface-4)",
  border: "var(--color-border)",
  borderSubtle: "var(--color-border-subtle)",
  textPrimary: "var(--color-text-primary)",
  textSecondary: "var(--color-text-secondary)",
  textMuted: "var(--color-text-muted)",
  accent: "var(--color-accent)",
  accentHover: "var(--color-accent-hover)",
  sliderFill: "var(--color-slider-fill)",
  rating: "var(--color-rating)",
  labelRed: "var(--color-label-red)",
  labelYellow: "var(--color-label-yellow)",
  labelGreen: "var(--color-label-green)",
  labelBlue: "var(--color-label-blue)",
  labelPurple: "var(--color-label-purple)",
  white: "var(--color-white)",
  fontMono: "var(--font-mono)",
  fontCode: "var(--font-code)",
  text2xs: "var(--sl-text-2xs)",
  textXs: "var(--sl-text-xs)",
  textSm: "var(--sl-text-sm)",
  headingCase: "var(--sl-heading-case)",
  headingTracking: "var(--sl-heading-tracking)",
  shadowMenu: "var(--shadow-menu)",
  shadowOverlay: "var(--shadow-overlay)",
  scrim: "var(--color-scrim)",
  warning: "var(--color-warning)",
  danger: "var(--color-danger)",
  rowSelected: "var(--sl-row-selected)",
};

type Api = SafelightAPI;
type Store<T> = UseBoundStore<StoreApi<T>>;

/** The develop state the panel reads and writes. */
export type DevelopSlice = Pick<
  DevelopState,
  "photoId" | "params" | "paramBag" | "previewParams" | "previewParamBag" | "applyPreset" | "setPreviewParams"
>;

interface CatalogSlice {
  photos: { id: string; filename: string }[];
}

/** The Interface scale core's framePoint divides by. */
interface ZoomSlice {
  uiScale: number;
}

export const LEGACY_PROCESS_VERSION = 1;
export const CURRENT_PROCESS_VERSION = 2;

/** The core adjustments the fake knows, at their defaults. An edit without a
 *  process version reads as the legacy one, as core's normalizeParams does. */
export const DEFAULT_PARAMS: Partial<DevelopParams> = {
  exposure: 0,
  contrast: 0,
  clarity: 0,
  displayTransform: null,
  processVersion: LEGACY_PROCESS_VERSION,
};

export function normalizeParams(p: Partial<DevelopParams> | undefined): DevelopParams {
  return { ...DEFAULT_PARAMS, ...p } as DevelopParams;
}

const SCALARS = ["exposure", "contrast", "clarity"] as const;

/** Core's summarizePreset, cut down: one line per scalar off its default. */
function summarize(params: Partial<DevelopParams>): PresetDiff[] {
  return SCALARS.flatMap((key) => {
    const value = params[key];
    return typeof value === "number" && value !== DEFAULT_PARAMS[key] ? [{ label: key, value: String(value) }] : [];
  });
}

/** One savable field per scalar, as core's presetFields lists them. */
export function scalarFields(params: DevelopParams): PresetField[] {
  return SCALARS.map((key) => ({
    id: key,
    label: key,
    keys: [key],
    changed: params[key] !== DEFAULT_PARAMS[key],
    value: String(params[key]),
  }));
}

/** A bag key's stage is everything before its last dot. */
const stageOf = (key: string) => key.slice(0, key.lastIndexOf("."));

/** Core's describePresetBag: the stages a bag carries, named by stage id. */
function describeBag(bag: ParamBag | undefined): string[] {
  return [...new Set(Object.keys(bag ?? {}).map(stageOf))];
}

type ImporterParse = (file: File) => Promise<{ name: string; params: Partial<DevelopParams> } | null>;

const FOREIGN_PRESET_EXTENSIONS = [".xmp", ".lrtemplate"];

export interface ExportCall {
  name: string;
  params: Partial<DevelopParams>;
  group?: string;
  paramBag?: ParamBag;
}

export interface RecordedNotice {
  options: NoticeOptions;
  closed: boolean;
}

export interface PendingConfirm {
  options: ConfirmDialogOptions;
  resolve(confirmed: boolean): void;
}

export interface Rig {
  api: SafelightAPI;
  develop: Store<DevelopSlice>;
  presets: Store<PresetsState>;
  catalog: Store<CatalogSlice>;
  /** Not on the API: the Interface scale the fake framePoint divides by. */
  settings: Store<ZoomSlice>;
  panels: PanelContribution[];
  stylesheets: StylesheetContribution[];
  /** The props core's Panel was rendered with, latest last. */
  panelProps: Omit<PanelProps, "children">[];
  /** Every applyPreset call, with the params exactly as the panel passed them. */
  applied: { params: DevelopParams; paramBag?: ParamBag }[];
  /** Every setPreviewParams call, as passed. */
  previews: { params: Partial<DevelopParams> | null; paramBag?: ParamBag | null }[];
  exports: ExportCall[];
  /** confirmDialog requests the panel made, waiting for the test to answer. */
  confirms: PendingConfirm[];
  /** Every ui.notify call, oldest first, with whether it was taken down. */
  notices: RecordedNotice[];
  /** The `accept` string of every file picker the panel opened. */
  pickerAccepts: string[];
  /** Store categories the Extensions window was opened on. */
  storeOpened: (string | undefined)[];
  /** The file the next picker returns (null: the person cancels). */
  choose(file: File | null): void;
  installImporter(id: string, extensions: string[], parse: ImporterParse): void;
  /** Every key the extension asked api.i18n for, in any language. */
  asked: Set<string>;
}

export interface RigOptions {
  /** What the Save dialogue lists; defaults to one field per scalar. */
  fields?: (params: DevelopParams, paramBag: ParamBag) => PresetField[];
  /** The interface's language, and the extension's messages in it. */
  language?: string;
  messages?: Record<string, string>;
}

/** Fills `{name}` placeholders the way core does; plural forms aren't needed here. */
const fill = (text: string, values?: Readonly<Record<string, string | number>>): string =>
  text.replace(/\{(\w+)\}/g, (token, name: string) => (values?.[name] === undefined ? token : String(values[name])));

export function fakeApi({ fields = scalarFields, language = "en", messages = {} }: RigOptions = {}): Rig {
  const asked = new Set<string>();
  const t = (key: string, values?: Readonly<Record<string, string | number>>): string => {
    asked.add(key);
    return fill(messages[key] ?? key, values);
  };
  const i18n: Api["i18n"] = {
    t,
    useT: () => t,
    language: () => language,
    useLanguage: () => language,
    onChange: () => () => {},
  };
  const panels: PanelContribution[] = [];
  const stylesheets: StylesheetContribution[] = [];
  const panelProps: Omit<PanelProps, "children">[] = [];
  const applied: Rig["applied"] = [];
  const previews: Rig["previews"] = [];
  const exports: ExportCall[] = [];
  const confirms: PendingConfirm[] = [];
  const notices: RecordedNotice[] = [];
  const pickerAccepts: string[] = [];
  const storeOpened: (string | undefined)[] = [];
  const parsers = new Map<string, ImporterParse>();
  let nextFile: File | null = null;
  let nextId = 1;

  const develop = create<DevelopSlice>()((set) => ({
    photoId: "photo-1",
    params: normalizeParams({ processVersion: CURRENT_PROCESS_VERSION }),
    paramBag: {},
    previewParams: null,
    previewParamBag: null,
    applyPreset: async (params, paramBag) => {
      applied.push({ params, paramBag });
      set((s) => ({
        previewParams: null,
        previewParamBag: null,
        params: normalizeParams({ ...params, processVersion: s.params.processVersion }),
        paramBag: paramBag ? { ...s.paramBag, ...paramBag } : s.paramBag,
      }));
    },
    setPreviewParams: (params, paramBag) => {
      previews.push({ params, paramBag });
      set((s) => ({
        previewParams: params ? normalizeParams({ ...params, processVersion: s.params.processVersion }) : null,
        previewParamBag: params && paramBag ? { ...s.paramBag, ...paramBag } : null,
      }));
    },
  }));

  const groupOf = (group?: string) => group?.trim() || undefined;
  const withBag = (bag?: ParamBag) => (bag && Object.keys(bag).length > 0 ? { paramBag: structuredClone(bag) } : {});
  const presets = create<PresetsState>()((set) => ({
    presets: [],
    add: (name, params, group, paramBag) => {
      set((s) => ({
        presets: [
          ...s.presets,
          { id: `preset-${nextId++}`, name, group: groupOf(group), params: structuredClone(params), ...withBag(paramBag) },
        ],
      }));
      return true;
    },
    update: (id, params, group, paramBag) => {
      set((s) => ({
        presets: s.presets.map((p): Preset =>
          p.id === id
            ? { id: p.id, name: p.name, group: groupOf(group), params: structuredClone(params), ...withBag(paramBag) }
            : p,
        ),
      }));
      return true;
    },
    rename: (id, name) =>
      set((s) =>
        name.trim() ? { presets: s.presets.map((p) => (p.id === id ? { ...p, name: name.trim() } : p)) } : {},
      ),
    setGroup: (id, group) =>
      set((s) => ({ presets: s.presets.map((p) => (p.id === id ? { ...p, group: groupOf(group) } : p)) })),
    remove: (id) => set((s) => ({ presets: s.presets.filter((p) => p.id !== id) })),
  }));

  const catalog = create<CatalogSlice>()(() => ({
    photos: [{ id: "photo-1", filename: "DSCF0042.RAF" }],
  }));
  const settings = create<ZoomSlice>()(() => ({ uiScale: 1 }));
  const importers = create<{ list: RegisteredPresetImporter[] }>()(() => ({ list: [] }));

  async function importFile(
    file: File,
    list: readonly { id: string; extensions: string[] }[],
  ): Promise<PresetImportOutcome> {
    const lower = file.name.toLowerCase();
    if (lower.endsWith(".json")) {
      try {
        const parsed: { format?: unknown; name?: string; params?: Partial<DevelopParams> } = JSON.parse(await file.text());
        if (parsed.format === "safelight-preset" && parsed.name && parsed.params) {
          return { status: "imported", preset: { name: parsed.name, params: parsed.params } };
        }
      } catch {
        return { status: "unreadable" };
      }
    }
    const importer = list.find((i) => i.extensions.some((e) => lower.endsWith(e)));
    if (!importer) {
      const extension = lower.match(/\.[^.]+$/)?.[0] ?? "";
      return extension === ".json" ? { status: "unreadable" } : { status: "no-importer", extension };
    }
    let result: Awaited<ReturnType<ImporterParse>> | undefined;
    try {
      result = await parsers.get(importer.id)?.(file);
    } catch (e) {
      return { status: "failed", reason: e instanceof Error ? e.message : String(e) };
    }
    if (!result || Object.keys(result.params).length === 0) return { status: "no-settings" };
    return { status: "imported", preset: { name: result.name, params: result.params } };
  }

  function FakePanel({ children, ...props }: PanelProps) {
    panelProps.push(props);
    return React.createElement("section", { "aria-label": props.title }, children);
  }

  function FakeContextMenu({ x, y, items, onClose }: ContextMenuProps) {
    return React.createElement(
      "div",
      { role: "menu", "data-x": x, "data-y": y },
      items.map((item, i) =>
        item === "separator"
          ? React.createElement("div", { key: i, role: "separator" })
          : React.createElement(
              "button",
              {
                key: item.label,
                role: "menuitem",
                "data-danger": item.danger ? "" : undefined,
                onClick: () => {
                  item.onClick();
                  onClose();
                },
              },
              item.label,
            ),
      ),
    );
  }

  /** Core's Dialog contract: named by its title or the caller's heading, focus
   *  moved in on open and handed back on close, Esc closes, Enter runs onSubmit
   *  unless a button has it, and a press on the backdrop closes unless
   *  dismissOnBackdrop is false. Like core's, it notes the focus to hand back in
   *  an effect, which runs before the caller's own effects. */
  function FakeDialog({ title, labelledBy, onClose, onSubmit, width = 360, footer, dismissOnBackdrop = true, children }: DialogProps) {
    const titleId = React.useId();
    const boxRef = React.useRef<HTMLDivElement>(null);
    React.useEffect(() => {
      const prev = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      const box = boxRef.current;
      if (box && !box.contains(document.activeElement)) box.focus();
      return () => prev?.focus();
    }, []);
    return createPortal(
      React.createElement(
        "div",
        {
          "data-kit": "dialog-backdrop",
          onClick: (e: React.MouseEvent) => {
            if (dismissOnBackdrop && e.target === e.currentTarget) onClose();
          },
        },
        React.createElement(
          "div",
          {
            ref: boxRef,
            role: "dialog",
            "aria-modal": "true",
            tabIndex: -1,
            "aria-labelledby": title === undefined ? labelledBy : titleId,
            "data-kit": "dialog",
            "data-width": String(width),
            onKeyDown: (e: React.KeyboardEvent) => {
              if (e.key === "Escape") onClose();
              else if (e.key === "Enter" && onSubmit && !(e.target instanceof HTMLButtonElement)) onSubmit();
            },
          },
          title === undefined ? null : React.createElement("div", { id: titleId }, title),
          children,
          footer === undefined ? null : React.createElement("div", { "data-kit": "dialog-footer" }, footer),
        ),
      ),
      document.body,
    );
  }

  /** Core's kit TextInput. Given `suggestions` it is a combobox whose list
   *  shows while it has focus, with the top row highlighted: Enter takes that
   *  row, and Esc shuts the list without reaching the dialogue around it. */
  function FakeTextInput({ value, onChange, suggestions, onAccept, onKeyDown, onFocus, onBlur, ...rest }: TextInputProps) {
    const listId = React.useId();
    const [focused, setFocused] = React.useState(false);
    const [shut, setShut] = React.useState(false);
    const combo = suggestions !== undefined;
    const list = suggestions ?? [];
    const open = combo && focused && !shut && list.length > 0;
    const accept = (v: string) => {
      setShut(true);
      (onAccept ?? onChange)(v);
    };
    return React.createElement(
      React.Fragment,
      null,
      React.createElement("input", {
        "data-kit": "text-input",
        value,
        ...rest,
        ...(combo && { role: "combobox", "aria-expanded": open, "aria-controls": open ? listId : undefined }),
        onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
          setShut(false);
          onChange(e.target.value);
        },
        onFocus: (e: React.FocusEvent<HTMLInputElement>) => {
          setFocused(true);
          setShut(false);
          onFocus?.(e);
        },
        onBlur: (e: React.FocusEvent<HTMLInputElement>) => {
          setFocused(false);
          onBlur?.(e);
        },
        onKeyDown: (e: React.KeyboardEvent<HTMLInputElement>) => {
          if (open && e.key === "Escape") {
            e.preventDefault();
            e.stopPropagation();
            setShut(true);
            return;
          }
          if (open && e.key === "Enter") {
            e.preventDefault();
            e.stopPropagation();
            accept(list[0].value);
            return;
          }
          onKeyDown?.(e);
        },
      }),
      open
        ? React.createElement(
            "div",
            { role: "listbox", id: listId, "aria-label": rest["aria-label"] },
            list.map((s, i) =>
              React.createElement(
                "div",
                { key: `${i}:${s.value}`, role: "option", "aria-selected": i === 0, onClick: () => accept(s.value) },
                s.label ?? s.value,
              ),
            ),
          )
        : null,
    );
  }

  const ui: Pick<Api["ui"], "tokens" | "Button" | "TextInput" | "Checkbox" | "List" | "ListRow" | "confirmDialog" | "notify"> = {
    tokens: TOKENS,
    // Core's kit Button, standing in with its look as data so a test can
    // tell it from a hand-rolled one.
    Button: ({ variant = "secondary", size = "md", active = false, full = false, ...rest }) =>
      React.createElement("button", {
        type: "button",
        "data-kit": "button",
        "data-variant": variant,
        "data-size": size,
        "data-active": String(active),
        "data-full": String(full),
        ...rest,
      }),
    TextInput: FakeTextInput,
    List: ({ children, ariaLabel }) => React.createElement("ul", { "data-kit": "list", "aria-label": ariaLabel }, children),
    // Core's kit ListRow: the main button, then the ✕ named by removeLabel.
    ListRow: ({ label, onRemove, removeLabel, onMouseEnter, onMouseLeave, ...rest }) =>
      React.createElement(
        "li",
        { "data-kit": "list-row", onMouseEnter, onMouseLeave },
        React.createElement("button", { type: "button", "data-part": "main", ...rest }, label),
        onRemove &&
          React.createElement(
            "button",
            { type: "button", "data-part": "remove", "aria-label": removeLabel, title: removeLabel, onClick: onRemove },
            "✕",
          ),
      ),
    // Core's kit Checkbox: the native box inside a label, its text after it.
    Checkbox: ({ checked, onChange, label, ariaLabel, title, disabled }) =>
      React.createElement(
        "label",
        { "data-kit": "checkbox", title },
        React.createElement("input", {
          type: "checkbox",
          checked: checked === true,
          disabled,
          "aria-label": ariaLabel,
          onChange: (e: React.ChangeEvent<HTMLInputElement>) => onChange(e.target.checked),
        }),
        label == null ? null : React.createElement("span", null, label),
      ),
    confirmDialog: (options) => new Promise<boolean>((resolve) => void confirms.push({ options, resolve })),
    notify(notice) {
      const entry: RecordedNotice = { options: typeof notice === "string" ? { message: notice } : notice, closed: false };
      notices.push(entry);
      return {
        update: (next) => void Object.assign(entry.options, next),
        close: () => {
          entry.closed = true;
        },
      };
    },
  };

  const components: Pick<Api["components"], "Panel" | "ContextMenu" | "Dialog"> = {
    Panel: FakePanel,
    ContextMenu: FakeContextMenu,
    Dialog: FakeDialog,
  };

  const developApi: Pick<Api["develop"], "normalizeParams" | "framePoint"> = {
    normalizeParams,
    framePoint(el, clientX, clientY) {
      const r = el.getBoundingClientRect();
      const z = settings.getState().uiScale || 1;
      return { x: (clientX - r.left) / z, y: (clientY - r.top) / z };
    },
  };

  const presetsApi: Pick<
    Api["presets"],
    "useImporters" | "describeBag" | "summarize" | "fields" | "exportFile" | "importFile" | "pickFile" | "pickerAccept"
  > = {
    useImporters: () => importers((s) => s.list),
    describeBag,
    summarize,
    fields,
    exportFile: (name, params, group, paramBag) => void exports.push({ name, params, group, paramBag }),
    importFile,
    pickFile: async (accept) => {
      pickerAccepts.push(accept);
      const file = nextFile;
      nextFile = null;
      return file;
    },
    pickerAccept: (list) =>
      [...new Set([".json", ...FOREIGN_PRESET_EXTENSIONS, ...list.flatMap((i) => i.extensions)])].join(","),
  };

  const extensions: Pick<Api["extensions"], "openStore"> = {
    openStore: (category) => void storeOpened.push(category),
  };

  const api = {
    version: 1,
    extensionId: "safelight.presets",
    react: React,
    registerPanel: (c: PanelContribution) => void panels.push(c),
    registerStylesheet: (c: StylesheetContribution) => void stylesheets.push(c),
    ui,
    components,
    reactDom: { createPortal },
    stores: { useDevelopStore: develop, useCatalogStore: catalog, usePresetsStore: presets },
    develop: developApi,
    presets: presetsApi,
    extensions,
    i18n,
  } as unknown as SafelightAPI;

  return {
    api,
    develop,
    presets,
    catalog,
    settings,
    panels,
    stylesheets,
    panelProps,
    applied,
    previews,
    exports,
    confirms,
    notices,
    pickerAccepts,
    storeOpened,
    choose: (file) => {
      nextFile = file;
    },
    installImporter: (id, extensions, parse) => {
      parsers.set(id, parse);
      importers.setState((s) => ({
        list: [...s.list, { id, label: id, extensions, parse, extensionId: "test.importer" }],
      }));
    },
    asked,
  };
}
