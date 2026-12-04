import { globalStyle, style } from "@vanilla-extract/css";

export const NAVBAR_HEIGHT = "77px";

globalStyle("section[id]", {
	scrollMarginTop: `calc(${NAVBAR_HEIGHT} + var(--wa-space-m))`,
});

export const navbar = style({
	position: "sticky",
	top: 0,
	zIndex: 10,
	display: "flex",
	alignItems: "center",
	justifyContent: "space-between",
	gap: "var(--wa-space-s)",
	height: NAVBAR_HEIGHT,
	width: "100%",
	padding: "0 2vw",
	background: "var(--wa-color-surface-default)",
	borderBottom: "1px solid var(--wa-color-surface-border)",
});

export const logo = style({
	fontSize: "clamp(1rem, 5vw, 2rem)",
	fontWeight: 600,
});

export const sectionNav = style({
	display: "flex",
	alignItems: "center",
	gap: "var(--wa-space-3xs)",

	"@media": {
		"screen and (max-width: 768px)": {
			display: "none",
		},
	},
});

export const auth = style({
	display: "flex",
	alignItems: "center",
	gap: "10px",

	"@media": {
		"screen and (max-width: 768px)": {
			display: "none",
		},
	},
});

export const menuButton = style({
	display: "none",

	"@media": {
		"screen and (max-width: 768px)": {
			display: "inline-flex",
		},
	},
});

export const drawerContent = style({
	display: "flex",
	flexDirection: "column",
	justifyContent: "space-between",
	height: "100%",
	gap: "1rem",
});

export const drawerFooter = style({
	width: "100%",
	display: "flex",
	flexDirection: "column",
	padding: "0 var(--wa-form-control-padding-inline)",
	gap: "var(--wa-space-xs)",
});

export const drawerLegal = style({
	display: "flex",
	justifyContent: "space-between",
	width: "100%",
	padding: "var(--wa-form-control-padding-inline)",
	borderBottom: "1px solid var(--wa-color-surface-border)",
});

export const drawerSectionNav = style({
	display: "flex",
	flexDirection: "column",
	gap: "var(--wa-space-2xs)",
	paddingBottom: "var(--wa-space-s)",
});

globalStyle(`${drawerSectionNav} > wa-button[href]::part(base)`, {
	justifyContent: "flex-start",
});

globalStyle(`${drawerLegal} wa-button[href]::part(base)`, {
	fontSize: "var(--wa-font-size-2xs)",
});

globalStyle("#navbar-drawer small", {
	color: "var(--wa-color-on-quiet, var(--wa-color-neutral-on-quiet))",
});
