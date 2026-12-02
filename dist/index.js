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
	let { Button: s, TextInput: c } = t.ui, { Dialog: u } = t.components, [d, f] = e.useState(n ?? ""), p = e.useId();
	r(p, !0);
	let m = () => a(d.trim());
	return /* @__PURE__ */ e.createElement(u, {
		title: "Move to group",
		onClose: o,
		onSubmit: m,
		footer: /* @__PURE__ */ e.createElement(e.Fragment, null, /* @__PURE__ */ e.createElement(s, {
			variant: "secondary",
			onClick: o
		}, "Cancel"), /* @__PURE__ */ e.createElement(s, {
			variant: "primary",
			onClick: m
		}, "Move"))
	}, /* @__PURE__ */ e.createElement(c, {
		id: p,
		value: d,
		placeholder: "Group (leave empty for ungrouped)",
		"aria-label": "Preset group",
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
	rows: `${p}-rows`,
	groupHeader: `${p}-group-header`,
	caret: `${p}-caret`,
	groupName: `${p}-group-name`,
	count: `${p}-count`,
	row: `${p}-row`,
	apply: `${p}-apply`,
	delete: `${p}-delete`,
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
:where(.${m.rows} > :not(:last-child)) { margin-block: 0 0.125rem; }
:where(.${m.groupHeader}) { display: flex; width: 100%; align-items: center; gap: 0.25rem; padding: 0.125rem 0.25rem; font-size: ${e.textXs}; text-transform: ${e.headingCase}; letter-spacing: ${e.headingTracking}; color: ${e.textMuted}; }
:where(.${m.caret}) { display: inline-block; width: 0.75rem; }
:where(.${m.groupName}) { ${h} }
:where(.${m.count}) { margin-left: auto; font-variant-numeric: tabular-nums; opacity: 0.6; }
:where(.${m.row}) { position: relative; display: flex; align-items: center; justify-content: space-between; border-radius: 0.25rem; padding: 0.25rem 0.5rem; font-size: ${e.textSm}; color: ${e.textSecondary}; }
:where(.${m.apply}) { min-width: 0; flex: 1; ${h} text-align: left; }
:where(.${m.delete}) { margin-left: 0.25rem; color: ${e.textMuted}; opacity: 0; }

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
  :where(.${m.row}:hover) { background-color: ${e.surface2}; }
  :where(.${m.apply}:hover) { color: ${e.textPrimary}; }
  :where(.${m.delete}:hover) { color: ${e.danger}; }
  :where(.${m.row}:hover .${m.delete}) { opacity: 1; }
  :where(.${m.field}:hover) { background-color: ${e.surface2}; }
}
`;
}
//#endregion
//#region src/PresetOverwriteDialog.tsx
function _({ name: n, onOverwrite: r, onSaveAsNew: i, onCancel: a }) {
	let { Button: o } = t.ui, { Dialog: s } = t.components;
	return /* @__PURE__ */ e.createElement(s, {
		title: "Overwrite preset",
		onClose: a,
		footer: /* @__PURE__ */ e.createElement(e.Fragment, null, /* @__PURE__ */ e.createElement(o, {
			variant: "primary",
			onClick: r
		}, "Overwrite"), /* @__PURE__ */ e.createElement(o, {
			variant: "secondary",
			onClick: i
		}, "Save as new"), /* @__PURE__ */ e.createElement(o, {
			variant: "secondary",
			onClick: a
		}, "Cancel"))
	}, /* @__PURE__ */ e.createElement("p", { className: m.message }, "A preset named “", n, "” already exists."));
}
//#endregion
//#region src/PresetRenameDialog.tsx
function v({ initialName: n, validate: i, onRename: a, onCancel: o }) {
	let { Button: s, TextInput: c } = t.ui, { Dialog: l } = t.components, [u, d] = e.useState(n), f = e.useId();
	r(f, !0);
	let p = u.trim(), h = i?.(p) ?? null, g = p.length > 0 && !h, _ = () => {
		g && a(p);
	};
	return /* @__PURE__ */ e.createElement(l, {
		title: "Rename preset",
		onClose: o,
		onSubmit: _,
		footer: /* @__PURE__ */ e.createElement(e.Fragment, null, /* @__PURE__ */ e.createElement(s, {
			variant: "secondary",
			onClick: o
		}, "Cancel"), /* @__PURE__ */ e.createElement(s, {
			variant: "primary",
			disabled: !g,
			onClick: _
		}, "Rename"))
	}, /* @__PURE__ */ e.createElement(c, {
		id: f,
		value: u,
		placeholder: "Preset name",
		"aria-label": "Preset name",
		onChange: d
	}), h && /* @__PURE__ */ e.createElement("div", { className: m.error }, h));
}
//#endregion
//#region src/PresetSaveDialog.tsx
function y({ params: n, paramBag: i, groups: a, initialName: o, initialGroup: u, saveLabel: d = "Save preset", onSave: f, onCancel: p }) {
	let { Button: h, Checkbox: g, TextInput: _ } = t.ui, { Dialog: v } = t.components, y = e.useId(), b = e.useId();
	r(b);
	let x = e.useMemo(() => t.presets.fields(n, i), [n, i]), [S, C] = e.useState(o ?? ""), [w, T] = e.useState(u ?? ""), [E, D] = e.useState(!1), [O, k] = e.useState(() => new Set(x.filter((e) => e.scope !== "per-image" && e.changed).map((e) => e.id))), A = E ? x : x.filter((e) => e.scope !== "per-image" && e.changed), j = (e) => k((t) => {
		let n = new Set(t);
		return n.has(e) ? n.delete(e) : n.add(e), n;
	}), M = S.trim().length > 0 && O.size > 0, N = () => {
		M && f({
			name: S.trim(),
			group: w.trim(),
			params: s(n, x, O),
			paramBag: c(i, x, O)
		});
	};
	return /* @__PURE__ */ e.createElement(v, {
		labelledBy: y,
		onClose: p,
		onSubmit: N,
		footer: /* @__PURE__ */ e.createElement(e.Fragment, null, /* @__PURE__ */ e.createElement(h, {
			variant: "secondary",
			onClick: p
		}, "Cancel"), /* @__PURE__ */ e.createElement(h, {
			variant: "primary",
			disabled: !M,
			onClick: N
		}, d))
	}, /* @__PURE__ */ e.createElement("div", { className: `${m.fields} ${m.fieldsDivided}` }, /* @__PURE__ */ e.createElement("div", {
		id: y,
		className: m.dialogHeading
	}, d), /* @__PURE__ */ e.createElement(_, {
		id: b,
		value: S,
		placeholder: "Preset name",
		"aria-label": "Preset name",
		onChange: C
	}), /* @__PURE__ */ e.createElement(_, {
		value: w,
		placeholder: "Group (optional)",
		"aria-label": "Preset group (optional)",
		suggestions: l(a, w),
		onChange: T
	})), /* @__PURE__ */ e.createElement("div", { className: m.include }, /* @__PURE__ */ e.createElement("span", null, "Include"), /* @__PURE__ */ e.createElement("span", { className: m.showAll }, /* @__PURE__ */ e.createElement(g, {
		checked: E,
		onChange: D,
		label: "Show all"
	}))), /* @__PURE__ */ e.createElement("div", { className: m.fieldList }, A.length === 0 ? /* @__PURE__ */ e.createElement("div", { className: m.fieldEmpty }, "No adjustments on this photo. Enable “Show all” to save defaults.") : A.map((t) => /* @__PURE__ */ e.createElement("div", {
		key: t.id,
		className: m.field
	}, /* @__PURE__ */ e.createElement("span", { className: m.fieldLabel }, /* @__PURE__ */ e.createElement(g, {
		checked: O.has(t.id),
		onChange: () => j(t.id),
		label: t.label
	})), t.extension && t.scope === "per-image" && /* @__PURE__ */ e.createElement("span", { className: m.fieldTag }, "per-image"), t.value && /* @__PURE__ */ e.createElement("span", { className: m.fieldValue }, t.value)))));
}
//#endregion
//#region src/PresetTooltip.tsx
var b = 8, x = 8;
function S({ name: n, diffs: r, anchor: i }) {
	let a = e.useRef(null), [o, s] = e.useState(null);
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
	}, /* @__PURE__ */ e.createElement("div", { className: m.tipName }, n), /* @__PURE__ */ e.createElement("div", { className: m.tipRule }), r.length === 0 ? /* @__PURE__ */ e.createElement("div", null, "No adjustments") : /* @__PURE__ */ e.createElement("div", { className: m.tipList }, r.map((t) => /* @__PURE__ */ e.createElement("div", {
		key: t.label,
		className: m.tipRow
	}, /* @__PURE__ */ e.createElement("span", { className: m.tipLabel }, t.label), /* @__PURE__ */ e.createElement("span", { className: m.tipValue }, t.value))))), document.body);
}
//#endregion
//#region src/PresetsPanel.tsx
var C = {
	flex: "1 1 auto",
	whiteSpace: "nowrap"
}, w = {
	label: "Browse importers",
	run: () => t.extensions.openStore("preset")
};
function T(e, t) {
	switch (e.status) {
		case "no-importer": return {
			message: e.extension ? `No installed extension can import ${e.extension} presets.` : `No installed extension can import “${t}”.`,
			tone: "warning",
			action: w
		};
		case "no-settings": return {
			message: `Couldn't find any develop settings in “${t}”.`,
			tone: "warning"
		};
		case "failed": return {
			message: `Couldn't read “${t}”: ${e.reason}`,
			tone: "error"
		};
		case "unreadable": return {
			message: `“${t}” isn't a Safelight preset this version can read.`,
			tone: "error"
		};
	}
}
function E(n) {
	let r = t.stores.useDevelopStore((e) => e.params), i = t.stores.useDevelopStore((e) => e.paramBag);
	return /* @__PURE__ */ e.createElement(y, {
		...n,
		params: r,
		paramBag: i
	});
}
function D() {
	let { Panel: n, ContextMenu: r } = t.components, { Button: o } = t.ui, { useDevelopStore: s, useCatalogStore: c, usePresetsStore: l } = t.stores, [p, h] = e.useState(null), [g, y] = e.useState(!1), [b, x] = e.useState(null), [w, D] = e.useState(null), [O, k] = e.useState(null), [A, j] = e.useState(null), [M, N] = e.useState(null), [P, ee] = e.useState(/* @__PURE__ */ new Set()), F = e.useRef(null), te = s((e) => e.photoId), ne = c((e) => e.photos.find((e) => e.id === te)?.filename), I = s((e) => e.applyPreset), L = s((e) => e.setPreviewParams), R = l((e) => e.presets), z = l((e) => e.add), B = l((e) => e.update), V = l((e) => e.rename), H = l((e) => e.setGroup), U = l((e) => e.remove), W = t.presets.useImporters();
	e.useEffect(() => () => L(null), [L]);
	let G = (e) => t.develop.normalizeParams({
		...s.getState().params,
		...a(e)
	}), re = ne?.replace(/\.[^.]+$/, "") || "preset", K = () => {
		let { params: e, paramBag: n } = s.getState();
		t.presets.exportFile(re, e, void 0, n);
	}, q = e.useMemo(() => d(R), [R]), J = (e) => d(R.filter((t) => t.id !== e)), Y = e.useMemo(() => ({
		ungrouped: R.filter((e) => !e.group),
		named: q.map((e) => ({
			group: e,
			items: R.filter((t) => t.group?.toLowerCase() === e.toLowerCase())
		}))
	}), [R, q]), ie = (e) => {
		L(null), U(e);
	}, X = async (e) => {
		await t.ui.confirmDialog({
			title: "Delete preset",
			message: `Delete the preset “${e.name}”? This can’t be undone.`,
			confirmLabel: "Delete",
			variant: "danger"
		}) && ie(e.id);
	}, Z = (e) => {
		e.applyOnSave && I(G(e.params), e.paramBag);
	}, Q = (e) => {
		let t = {
			...e,
			group: u(q, e.group)
		}, n = R.find((e) => e.name.toLowerCase() === t.name.toLowerCase());
		n ? N({
			existing: n,
			pending: t
		}) : (z(t.name, t.params, t.group, t.paramBag), Z(t));
	}, ae = async () => {
		let e = await t.presets.pickFile(t.presets.pickerAccept(W));
		if (!e) return;
		F.current?.close(), F.current = null;
		let n = await t.presets.importFile(e, W);
		if (n.status !== "imported") {
			F.current = t.ui.notify(T(n, e.name));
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
	}, $ = (n) => /* @__PURE__ */ e.createElement("div", {
		key: n.id,
		className: m.row,
		onMouseEnter: (e) => {
			h({
				id: n.id,
				anchor: e.currentTarget
			}), L(G(n.params), n.paramBag);
		},
		onMouseLeave: () => {
			h((e) => e?.id === n.id ? null : e), L(null);
		},
		onContextMenu: (e) => {
			e.preventDefault(), L(null), h(null), j({
				preset: n,
				x: e.clientX,
				y: e.clientY
			});
		}
	}, /* @__PURE__ */ e.createElement("button", {
		onClick: () => {
			L(null), I(G(n.params), n.paramBag);
		},
		className: m.apply
	}, n.name), /* @__PURE__ */ e.createElement("button", {
		onClick: () => void X(n),
		className: m.delete,
		title: "Delete preset"
	}, "✕"), p?.id === n.id && /* @__PURE__ */ e.createElement(S, {
		name: n.name,
		diffs: [...t.presets.summarize(n.params), ...t.presets.describeBag(n.paramBag).map((e) => ({
			label: e,
			value: "adjusted"
		}))],
		anchor: p.anchor
	}));
	return /* @__PURE__ */ e.createElement(n, {
		title: "Presets",
		defaultOpen: !1
	}, /* @__PURE__ */ e.createElement("div", { className: m.toolbar }, /* @__PURE__ */ e.createElement(o, {
		variant: "secondary",
		size: "sm",
		style: C,
		onClick: () => y(!0)
	}, "Save preset…"), /* @__PURE__ */ e.createElement(o, {
		variant: "secondary",
		size: "sm",
		style: C,
		onClick: ae
	}, "Import"), /* @__PURE__ */ e.createElement(o, {
		variant: "secondary",
		size: "sm",
		style: C,
		onClick: K
	}, "Export")), R.length === 0 ? /* @__PURE__ */ e.createElement("p", { className: m.empty }, "No saved presets") : /* @__PURE__ */ e.createElement("div", { className: m.sections }, Y.ungrouped.length > 0 && /* @__PURE__ */ e.createElement("div", { className: m.rows }, Y.ungrouped.map($)), Y.named.map(({ group: t, items: n }) => {
		let r = P.has(t);
		return /* @__PURE__ */ e.createElement("div", { key: t }, /* @__PURE__ */ e.createElement("button", {
			onClick: () => ee((e) => {
				let n = new Set(e);
				return n.has(t) ? n.delete(t) : n.add(t), n;
			}),
			className: m.groupHeader
		}, /* @__PURE__ */ e.createElement("span", { className: m.caret }, r ? "▸" : "▾"), /* @__PURE__ */ e.createElement("span", { className: m.groupName }, t), /* @__PURE__ */ e.createElement("span", { className: m.count }, n.length)), !r && /* @__PURE__ */ e.createElement("div", { className: m.rows }, n.map($)));
	})), A && /* @__PURE__ */ e.createElement(r, {
		x: A.x,
		y: A.y,
		items: [
			{
				label: "Rename…",
				onClick: () => D(A.preset)
			},
			{
				label: "Move to group…",
				onClick: () => k(A.preset)
			},
			{
				label: "Update with current settings",
				onClick: () => x(A.preset)
			},
			{
				label: "Export…",
				onClick: () => t.presets.exportFile(A.preset.name, A.preset.params, A.preset.group, A.preset.paramBag)
			},
			"separator",
			{
				label: "Delete",
				danger: !0,
				onClick: () => void X(A.preset)
			}
		],
		onClose: () => j(null)
	}), g && /* @__PURE__ */ e.createElement(E, {
		groups: q,
		onSave: (e) => {
			y(!1), Q(e);
		},
		onCancel: () => y(!1)
	}), b && /* @__PURE__ */ e.createElement(E, {
		groups: J(b.id),
		initialName: b.name,
		initialGroup: b.group,
		saveLabel: "Update preset",
		onSave: (e) => {
			B(b.id, e.params, u(J(b.id), e.group), e.paramBag), R.some((t) => t.id !== b.id && t.name.toLowerCase() === e.name.toLowerCase()) || V(b.id, e.name), x(null);
		},
		onCancel: () => x(null)
	}), w && /* @__PURE__ */ e.createElement(v, {
		initialName: w.name,
		validate: (e) => R.some((t) => t.id !== w.id && t.name.toLowerCase() === e.toLowerCase()) ? "A preset with this name already exists." : null,
		onRename: (e) => {
			V(w.id, e), D(null);
		},
		onCancel: () => D(null)
	}), O && /* @__PURE__ */ e.createElement(f, {
		initialGroup: O.group,
		groups: J(O.id),
		onMove: (e) => {
			H(O.id, u(J(O.id), e)), k(null);
		},
		onCancel: () => k(null)
	}), M && /* @__PURE__ */ e.createElement(_, {
		name: M.existing.name,
		onOverwrite: () => {
			B(M.existing.id, M.pending.params, M.pending.group, M.pending.paramBag), Z(M.pending), N(null);
		},
		onSaveAsNew: () => {
			z(i(R, M.pending.name), M.pending.params, M.pending.group, M.pending.paramBag), Z(M.pending), N(null);
		},
		onCancel: () => N(null)
	}));
}
//#endregion
//#region src/index.tsx
var O = "core.presets", k = "safelight.presets.styles";
function A(e) {
	n(e), e.registerStylesheet({
		id: k,
		css: g(e.ui.tokens)
	}), e.registerPanel({
		id: O,
		title: "Presets",
		component: D,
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
export { O as PANEL_ID, k as STYLESHEET_ID, A as activate };

//# sourceMappingURL=index.js.map