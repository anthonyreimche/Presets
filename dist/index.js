//#region src/rt.ts
var e, t;
function n(n) {
	t = n, e = n.react;
}
//#endregion
//#region src/opening-focus.ts
function r(t, n = !1) {
	e.useEffect(() => {
		let e = document.getElementById(t);
		e instanceof HTMLInputElement && (e.focus(), n && e.select());
	}, [t, n]);
}
//#endregion
//#region src/preset-helpers.ts
function i(e, t) {
	let n = new Set(e.map((e) => e.name.toLowerCase()));
	if (!n.has(t.toLowerCase())) return t;
	for (let e = 2;; e++) {
		let r = `${t} ${e}`;
		if (!n.has(r.toLowerCase())) return r;
	}
}
function a(e) {
	let t = { ...e };
	return delete t.processVersion, t;
}
function o(e, t, n) {
	e[n] = structuredClone(t[n]);
}
function s(e, t, n) {
	let r = {};
	for (let i of t) if (n.has(i.id)) for (let t of i.keys) o(r, e, t);
	return r;
}
function c(e, t, n) {
	let r = {};
	for (let i of t) if (i.bagKeys && n.has(i.id)) for (let t of i.bagKeys) {
		let n = i.bagDefaults?.[t];
		e[t] === void 0 && n !== void 0 ? r[t] = structuredClone(n) : t in e && (r[t] = structuredClone(e[t]));
	}
	return r;
}
function l(e, t) {
	let n = t.trim(), r = n.toLowerCase();
	return e.filter((e) => e !== n && e.toLowerCase().includes(r)).map((e) => ({ value: e }));
}
function u(e, t) {
	let n = t.trim(), r = n.toLowerCase();
	return e.find((e) => e.toLowerCase() === r) ?? n;
}
function d(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e) n.group && !t.has(n.group.toLowerCase()) && t.set(n.group.toLowerCase(), n.group);
	return [...t.values()];
}
//#endregion
//#region src/PresetMoveDialog.tsx
function f({ initialGroup: n, groups: i, onMove: a, onCancel: o }) {
	let { Button: s, TextInput: c } = t.ui, { Dialog: u } = t.components, [d, f] = e.useState(n ?? ""), p = e.useId(), m = t.i18n.useT();
	r(p, !0);
	let h = () => a(d.trim());
	return /* @__PURE__ */ e.createElement(u, {
		title: m("Move to group"),
		onClose: o,
		onSubmit: h,
		footer: /* @__PURE__ */ e.createElement(e.Fragment, null, /* @__PURE__ */ e.createElement(s, {
			variant: "secondary",
			onClick: o
		}, m("Cancel")), /* @__PURE__ */ e.createElement(s, {
			variant: "primary",
			onClick: h
		}, m("Move")))
	}, /* @__PURE__ */ e.createElement(c, {
		id: p,
		value: d,
		placeholder: m("Group (leave empty for ungrouped)"),
		"aria-label": m("Preset group"),
		suggestions: l(i, d),
		onChange: f
	}));
}
//#endregion
//#region src/styles.ts
var p = "safelight-presets", m = {
	toolbar: `${p}-toolbar`,
	empty: `${p}-empty`,
	sections: `${p}-sections`,
	groupHeader: `${p}-group-header`,
	caret: `${p}-caret`,
	groupName: `${p}-group-name`,
	count: `${p}-count`,
	message: `${p}-message`,
	fields: `${p}-fields`,
	fieldsDivided: `${p}-fields-divided`,
	dialogHeading: `${p}-dialog-heading`,
	error: `${p}-error`,
	include: `${p}-include`,
	showAll: `${p}-show-all`,
	fieldList: `${p}-field-list`,
	fieldEmpty: `${p}-field-empty`,
	field: `${p}-field`,
	fieldLabel: `${p}-field-label`,
	fieldTag: `${p}-field-tag`,
	fieldValue: `${p}-field-value`,
	tooltip: `${p}-tooltip`,
	tipName: `${p}-tip-name`,
	tipRule: `${p}-tip-rule`,
	tipList: `${p}-tip-list`,
	tipRow: `${p}-tip-row`,
	tipLabel: `${p}-tip-label`,
	tipValue: `${p}-tip-value`
}, h = "overflow: hidden; text-overflow: ellipsis; white-space: nowrap;";
function g(e) {
	return `
:where(.${m.toolbar}) { margin-bottom: 0.5rem; display: flex; flex-wrap: wrap; gap: 0.25rem; }
:where(.${m.empty}) { font-size: ${e.textXs}; color: ${e.textMuted}; }
:where(.${m.sections} > :not(:last-child)) { margin-block: 0 0.25rem; }
:where(.${m.groupHeader}) { display: flex; width: 100%; align-items: center; gap: 0.25rem; padding: 0.125rem 0.25rem; font-size: ${e.textXs}; text-transform: ${e.headingCase}; letter-spacing: ${e.headingTracking}; color: ${e.textMuted}; }
:where(.${m.caret}) { display: inline-block; width: 0.75rem; }
:where(.${m.groupName}) { ${h} }
:where(.${m.count}) { margin-left: auto; font-variant-numeric: tabular-nums; opacity: 0.6; }

:where(.${m.message}) { font-size: 12px; color: ${e.textPrimary}; }
:where(.${m.fields}) { padding: 0.75rem; }
:where(.${m.fields} > :not(:last-child)) { margin-block: 0 0.5rem; }
:where(.${m.fieldsDivided}) { border-bottom: 1px solid ${e.border}; }
:where(.${m.dialogHeading}) { font-size: ${e.textXs}; text-transform: ${e.headingCase}; letter-spacing: ${e.headingTracking}; color: ${e.textMuted}; }
:where(.${m.error}) { font-size: ${e.textXs}; color: ${e.danger}; }
:where(.${m.include}) { display: flex; align-items: center; justify-content: space-between; padding: 0.375rem 0.75rem; font-size: ${e.textXs}; text-transform: ${e.headingCase}; letter-spacing: ${e.headingTracking}; color: ${e.textMuted}; }
:where(.${m.showAll}) { display: flex; align-items: center; text-transform: none; letter-spacing: normal; }
:where(.${m.fieldList}) { min-height: 0; flex: 1; overflow-y: auto; padding: 0 0.5rem 0.5rem; }
:where(.${m.fieldEmpty}) { padding: 0.5rem 0.25rem; font-size: ${e.textSm}; color: ${e.textMuted}; }
:where(.${m.field}) { display: flex; align-items: center; gap: 0.5rem; border-radius: 0.25rem; padding: 0.25rem; font-size: ${e.textSm}; color: ${e.textSecondary}; }
:where(.${m.fieldLabel}) { min-width: 0; flex: 1; }
:where(.${m.fieldTag}) { flex-shrink: 0; font-size: ${e.textXs}; color: ${e.textMuted}; }
:where(.${m.fieldValue}) { flex-shrink: 0; font-variant-numeric: tabular-nums; color: ${e.textMuted}; }

:where(.${m.tooltip}) { pointer-events: none; position: fixed; z-index: 1000; width: 12rem; border-radius: 0.25rem; border: 1px solid ${e.border}; background-color: ${e.surface1}; padding: 0.5rem; font-size: ${e.textSm}; box-shadow: ${e.shadowMenu}; }
:where(.${m.tipName}) { margin-bottom: 0.25rem; ${h} font-weight: 600; color: inherit; }
:where(.${m.tipRule}) { margin-bottom: 0.25rem; border-top: 1px solid ${e.border}; }
:where(.${m.tipList}) { display: flex; flex-direction: column; gap: 0.125rem; }
:where(.${m.tipRow}) { display: flex; justify-content: space-between; gap: 0.5rem; }
:where(.${m.tipLabel}) { ${h} color: ${e.textSecondary}; }
:where(.${m.tipValue}) { flex-shrink: 0; font-variant-numeric: tabular-nums; color: inherit; }

@media (hover: hover) {
  :where(.${m.groupHeader}:hover) { color: ${e.textSecondary}; }
  :where(.${m.field}:hover) { background-color: ${e.surface2}; }
}
`;
}
//#endregion
//#region src/PresetOverwriteDialog.tsx
function _({ name: n, onOverwrite: r, onSaveAsNew: i, onCancel: a }) {
	let { Button: o } = t.ui, { Dialog: s } = t.components, c = t.i18n.useT();
	return /* @__PURE__ */ e.createElement(s, {
		title: c("Overwrite preset"),
		onClose: a,
		footer: /* @__PURE__ */ e.createElement(e.Fragment, null, /* @__PURE__ */ e.createElement(o, {
			variant: "primary",
			onClick: r
		}, c("Overwrite")), /* @__PURE__ */ e.createElement(o, {
			variant: "secondary",
			onClick: i
		}, c("Save as new")), /* @__PURE__ */ e.createElement(o, {
			variant: "secondary",
			onClick: a
		}, c("Cancel")))
	}, /* @__PURE__ */ e.createElement("p", { className: m.message }, c("A preset named “{name}” already exists.", { name: n })));
}
//#endregion
//#region src/PresetRenameDialog.tsx
function v({ initialName: n, validate: i, onRename: a, onCancel: o }) {
	let { Button: s, TextInput: c } = t.ui, { Dialog: l } = t.components, [u, d] = e.useState(n), f = e.useId(), p = t.i18n.useT();
	r(f, !0);
	let h = u.trim(), g = i?.(h) ?? null, _ = h.length > 0 && !g, v = () => {
		_ && a(h);
	};
	return /* @__PURE__ */ e.createElement(l, {
		title: p("Rename preset"),
		onClose: o,
		onSubmit: v,
		footer: /* @__PURE__ */ e.createElement(e.Fragment, null, /* @__PURE__ */ e.createElement(s, {
			variant: "secondary",
			onClick: o
		}, p("Cancel")), /* @__PURE__ */ e.createElement(s, {
			variant: "primary",
			disabled: !_,
			onClick: v
		}, p("Rename")))
	}, /* @__PURE__ */ e.createElement(c, {
		id: f,
		value: u,
		placeholder: p("Preset name"),
		"aria-label": p("Preset name"),
		onChange: d
	}), g && /* @__PURE__ */ e.createElement("div", { className: m.error }, g));
}
//#endregion
//#region src/PresetSaveDialog.tsx
function y({ params: n, paramBag: i, groups: a, initialName: o, initialGroup: u, saveLabel: d, onSave: f, onCancel: p }) {
	let { Button: h, Checkbox: g, TextInput: _ } = t.ui, { Dialog: v } = t.components, y = e.useId(), b = e.useId(), x = t.i18n.useT(), S = d ?? x("Save preset");
	r(b);
	let C = e.useMemo(() => t.presets.fields(n, i), [n, i]), [w, T] = e.useState(o ?? ""), [E, D] = e.useState(u ?? ""), [O, k] = e.useState(!1), [A, j] = e.useState(() => new Set(C.filter((e) => e.scope !== "per-image" && e.changed).map((e) => e.id))), M = O ? C : C.filter((e) => e.scope !== "per-image" && e.changed), N = (e) => j((t) => {
		let n = new Set(t);
		return n.has(e) ? n.delete(e) : n.add(e), n;
	}), P = w.trim().length > 0 && A.size > 0, F = () => {
		P && f({
			name: w.trim(),
			group: E.trim(),
			params: s(n, C, A),
			paramBag: c(i, C, A)
		});
	};
	return /* @__PURE__ */ e.createElement(v, {
		labelledBy: y,
		onClose: p,
		onSubmit: F,
		footer: /* @__PURE__ */ e.createElement(e.Fragment, null, /* @__PURE__ */ e.createElement(h, {
			variant: "secondary",
			onClick: p
		}, x("Cancel")), /* @__PURE__ */ e.createElement(h, {
			variant: "primary",
			disabled: !P,
			onClick: F
		}, S))
	}, /* @__PURE__ */ e.createElement("div", { className: `${m.fields} ${m.fieldsDivided}` }, /* @__PURE__ */ e.createElement("div", {
		id: y,
		className: m.dialogHeading
	}, S), /* @__PURE__ */ e.createElement(_, {
		id: b,
		value: w,
		placeholder: x("Preset name"),
		"aria-label": x("Preset name"),
		onChange: T
	}), /* @__PURE__ */ e.createElement(_, {
		value: E,
		placeholder: x("Group (optional)"),
		"aria-label": x("Preset group (optional)"),
		suggestions: l(a, E),
		onChange: D
	})), /* @__PURE__ */ e.createElement("div", { className: m.include }, /* @__PURE__ */ e.createElement("span", null, x("Include")), /* @__PURE__ */ e.createElement("span", { className: m.showAll }, /* @__PURE__ */ e.createElement(g, {
		checked: O,
		onChange: k,
		label: x("Show all")
	}))), /* @__PURE__ */ e.createElement("div", { className: m.fieldList }, M.length === 0 ? /* @__PURE__ */ e.createElement("div", { className: m.fieldEmpty }, x("No adjustments on this photo. Enable “Show all” to save defaults.")) : M.map((t) => /* @__PURE__ */ e.createElement("div", {
		key: t.id,
		className: m.field
	}, /* @__PURE__ */ e.createElement("span", { className: m.fieldLabel }, /* @__PURE__ */ e.createElement(g, {
		checked: A.has(t.id),
		onChange: () => N(t.id),
		label: t.label
	})), t.extension && t.scope === "per-image" && /* @__PURE__ */ e.createElement("span", { className: m.fieldTag }, x("per-image")), t.value && /* @__PURE__ */ e.createElement("span", { className: m.fieldValue }, t.value)))));
}
//#endregion
//#region src/PresetTooltip.tsx
var b = 8, x = 8;
function S({ name: n, diffs: r, anchor: i }) {
	let a = e.useRef(null), [o, s] = e.useState(null), c = t.i18n.useT();
	return e.useLayoutEffect(() => {
		let e = a.current;
		if (!e) return;
		let n = () => {
			let n = i.getBoundingClientRect(), r = t.develop.framePoint(document.body, n.left, n.top), a = t.develop.framePoint(document.body, n.right, n.top), o = t.develop.framePoint(document.body, window.innerWidth, window.innerHeight), c = e.offsetWidth, l = e.offsetHeight, u = a.x + b + c + x <= o.x, d = Math.max(x, u ? a.x + b : r.x - b - c), f = Math.max(x, Math.min(r.y, o.y - l - x));
			s({
				top: f,
				left: d
			});
		};
		return n(), window.addEventListener("scroll", n, !0), window.addEventListener("resize", n), () => {
			window.removeEventListener("scroll", n, !0), window.removeEventListener("resize", n);
		};
	}, [
		i,
		n,
		r
	]), t.reactDom.createPortal(/* @__PURE__ */ e.createElement("div", {
		ref: a,
		role: "tooltip",
		className: m.tooltip,
		style: {
			top: o?.top ?? 0,
			left: o?.left ?? 0,
			visibility: o ? "visible" : "hidden"
		}
	}, /* @__PURE__ */ e.createElement("div", { className: m.tipName }, n), /* @__PURE__ */ e.createElement("div", { className: m.tipRule }), r.length === 0 ? /* @__PURE__ */ e.createElement("div", null, c("No adjustments")) : /* @__PURE__ */ e.createElement("div", { className: m.tipList }, r.map((t) => /* @__PURE__ */ e.createElement("div", {
		key: t.label,
		className: m.tipRow
	}, /* @__PURE__ */ e.createElement("span", { className: m.tipLabel }, t.label), /* @__PURE__ */ e.createElement("span", { className: m.tipValue }, t.value))))), document.body);
}
//#endregion
//#region src/PresetsPanel.tsx
var C = {
	flex: "1 1 auto",
	whiteSpace: "nowrap"
};
function w(e, n) {
	switch (e.status) {
		case "no-importer": return {
			message: e.extension ? t.i18n.t("No installed extension can import {extension} presets.", { extension: e.extension }) : t.i18n.t("No installed extension can import “{file}”.", { file: n }),
			tone: "warning",
			action: {
				label: t.i18n.t("Browse importers"),
				run: () => t.extensions.openStore("preset")
			}
		};
		case "no-settings": return {
			message: t.i18n.t("Couldn't find any develop settings in “{file}”.", { file: n }),
			tone: "warning"
		};
		case "failed": return {
			message: t.i18n.t("Couldn't read “{file}”: {reason}", {
				file: n,
				reason: e.reason
			}),
			tone: "error"
		};
		case "unreadable": return {
			message: t.i18n.t("“{file}” isn't a Safelight preset this version can read.", { file: n }),
			tone: "error"
		};
	}
}
function T(n) {
	let r = t.stores.useDevelopStore((e) => e.params), i = t.stores.useDevelopStore((e) => e.paramBag);
	return /* @__PURE__ */ e.createElement(y, {
		...n,
		params: r,
		paramBag: i
	});
}
function E() {
	let { Panel: n, ContextMenu: r } = t.components, { Button: o, List: s, ListRow: c } = t.ui, { useDevelopStore: l, useCatalogStore: p, usePresetsStore: h } = t.stores, [g, y] = e.useState(null), [b, x] = e.useState(!1), [E, D] = e.useState(null), [O, k] = e.useState(null), [A, j] = e.useState(null), [M, N] = e.useState(null), [P, F] = e.useState(null), [ee, te] = e.useState(/* @__PURE__ */ new Set()), I = e.useRef(null), ne = l((e) => e.photoId), L = p((e) => e.photos.find((e) => e.id === ne)?.filename), R = l((e) => e.applyPreset), z = l((e) => e.setPreviewParams), B = h((e) => e.presets), V = h((e) => e.add), H = h((e) => e.update), U = h((e) => e.rename), re = h((e) => e.setGroup), ie = h((e) => e.remove), W = t.presets.useImporters(), G = t.i18n.useT();
	e.useEffect(() => () => z(null), [z]);
	let K = (e) => t.develop.normalizeParams({
		...l.getState().params,
		...a(e)
	}), ae = L?.replace(/\.[^.]+$/, "") || "preset", oe = () => {
		let { params: e, paramBag: n } = l.getState();
		t.presets.exportFile(ae, e, void 0, n);
	}, q = e.useMemo(() => d(B), [B]), J = (e) => d(B.filter((t) => t.id !== e)), Y = e.useMemo(() => ({
		ungrouped: B.filter((e) => !e.group),
		named: q.map((e) => ({
			group: e,
			items: B.filter((t) => t.group?.toLowerCase() === e.toLowerCase())
		}))
	}), [B, q]), se = (e) => {
		z(null), ie(e);
	}, X = async (e) => {
		await t.ui.confirmDialog({
			title: G("Delete preset"),
			message: G("Delete the preset “{name}”? This can’t be undone.", { name: e.name }),
			confirmLabel: G("Delete"),
			variant: "danger"
		}) && se(e.id);
	}, Z = (e) => {
		e.applyOnSave && R(K(e.params), e.paramBag);
	}, Q = (e) => {
		let t = {
			...e,
			group: u(q, e.group)
		}, n = B.find((e) => e.name.toLowerCase() === t.name.toLowerCase());
		n ? F({
			existing: n,
			pending: t
		}) : (V(t.name, t.params, t.group, t.paramBag), Z(t));
	}, ce = async () => {
		let e = await t.presets.pickFile(t.presets.pickerAccept(W));
		if (!e) return;
		I.current?.close(), I.current = null;
		let n = await t.presets.importFile(e, W);
		if (n.status !== "imported") {
			I.current = t.ui.notify(w(n, e.name));
			return;
		}
		let { preset: r } = n;
		Q({
			name: r.name,
			group: r.group ?? "",
			params: r.params,
			paramBag: r.paramBag,
			applyOnSave: !0
		});
	}, $ = (n) => /* @__PURE__ */ e.createElement(e.Fragment, { key: n.id }, /* @__PURE__ */ e.createElement(c, {
		label: n.name,
		onClick: () => {
			z(null), R(K(n.params), n.paramBag);
		},
		onMouseEnter: (e) => {
			y({
				id: n.id,
				anchor: e.currentTarget
			}), z(K(n.params), n.paramBag);
		},
		onMouseLeave: () => {
			y((e) => e?.id === n.id ? null : e), z(null);
		},
		onContextMenu: (e) => {
			e.preventDefault(), z(null), y(null), N({
				preset: n,
				x: e.clientX,
				y: e.clientY
			});
		},
		onRemove: () => void X(n),
		removeLabel: G("Delete preset")
	}), g?.id === n.id && /* @__PURE__ */ e.createElement(S, {
		name: n.name,
		diffs: [...t.presets.summarize(n.params), ...t.presets.describeBag(n.paramBag).map((e) => ({
			label: e,
			value: G("adjusted")
		}))],
		anchor: g.anchor
	}));
	return /* @__PURE__ */ e.createElement(n, {
		id: "Presets",
		title: G("Presets"),
		defaultOpen: !1
	}, /* @__PURE__ */ e.createElement("div", { className: m.toolbar }, /* @__PURE__ */ e.createElement(o, {
		variant: "secondary",
		size: "sm",
		style: C,
		onClick: () => x(!0)
	}, G("Save preset…")), /* @__PURE__ */ e.createElement(o, {
		variant: "secondary",
		size: "sm",
		style: C,
		onClick: ce
	}, G("Import")), /* @__PURE__ */ e.createElement(o, {
		variant: "secondary",
		size: "sm",
		style: C,
		onClick: oe
	}, G("Export"))), B.length === 0 ? /* @__PURE__ */ e.createElement("p", { className: m.empty }, G("No saved presets")) : /* @__PURE__ */ e.createElement("div", { className: m.sections }, Y.ungrouped.length > 0 && /* @__PURE__ */ e.createElement(s, null, Y.ungrouped.map($)), Y.named.map(({ group: t, items: n }) => {
		let r = ee.has(t);
		return /* @__PURE__ */ e.createElement("div", { key: t }, /* @__PURE__ */ e.createElement("button", {
			onClick: () => te((e) => {
				let n = new Set(e);
				return n.has(t) ? n.delete(t) : n.add(t), n;
			}),
			className: m.groupHeader
		}, /* @__PURE__ */ e.createElement("span", { className: m.caret }, r ? "▸" : "▾"), /* @__PURE__ */ e.createElement("span", { className: m.groupName }, t), /* @__PURE__ */ e.createElement("span", { className: m.count }, n.length)), !r && /* @__PURE__ */ e.createElement(s, null, n.map($)));
	})), M && /* @__PURE__ */ e.createElement(r, {
		x: M.x,
		y: M.y,
		items: [
			{
				label: G("Rename…"),
				onClick: () => k(M.preset)
			},
			{
				label: G("Move to group…"),
				onClick: () => j(M.preset)
			},
			{
				label: G("Update with current settings"),
				onClick: () => D(M.preset)
			},
			{
				label: G("Export…"),
				onClick: () => t.presets.exportFile(M.preset.name, M.preset.params, M.preset.group, M.preset.paramBag)
			},
			"separator",
			{
				label: G("Delete"),
				danger: !0,
				onClick: () => void X(M.preset)
			}
		],
		onClose: () => N(null)
	}), b && /* @__PURE__ */ e.createElement(T, {
		groups: q,
		onSave: (e) => {
			x(!1), Q(e);
		},
		onCancel: () => x(!1)
	}), E && /* @__PURE__ */ e.createElement(T, {
		groups: J(E.id),
		initialName: E.name,
		initialGroup: E.group,
		saveLabel: G("Update preset"),
		onSave: (e) => {
			H(E.id, e.params, u(J(E.id), e.group), e.paramBag), B.some((t) => t.id !== E.id && t.name.toLowerCase() === e.name.toLowerCase()) || U(E.id, e.name), D(null);
		},
		onCancel: () => D(null)
	}), O && /* @__PURE__ */ e.createElement(v, {
		initialName: O.name,
		validate: (e) => B.some((t) => t.id !== O.id && t.name.toLowerCase() === e.toLowerCase()) ? G("A preset with this name already exists.") : null,
		onRename: (e) => {
			U(O.id, e), k(null);
		},
		onCancel: () => k(null)
	}), A && /* @__PURE__ */ e.createElement(f, {
		initialGroup: A.group,
		groups: J(A.id),
		onMove: (e) => {
			re(A.id, u(J(A.id), e)), j(null);
		},
		onCancel: () => j(null)
	}), P && /* @__PURE__ */ e.createElement(_, {
		name: P.existing.name,
		onOverwrite: () => {
			H(P.existing.id, P.pending.params, P.pending.group, P.pending.paramBag), Z(P.pending), F(null);
		},
		onSaveAsNew: () => {
			V(i(B, P.pending.name), P.pending.params, P.pending.group, P.pending.paramBag), Z(P.pending), F(null);
		},
		onCancel: () => F(null)
	}));
}
//#endregion
//#region src/index.tsx
var D = "core.presets", O = "safelight.presets.styles";
function k(e) {
	n(e), e.registerStylesheet({
		id: O,
		css: g(e.ui.tokens)
	}), e.registerPanel({
		id: D,
		title: "Presets",
		component: E,
		defaultDock: {
			module: "develop",
			direction: "left",
			order: 2,
			width: 240,
			height: 200
		},
		modules: ["develop"]
	});
}
//#endregion
export { D as PANEL_ID, O as STYLESHEET_ID, k as activate };

//# sourceMappingURL=index.js.map