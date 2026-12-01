import { globalStyle, keyframes, style } from "@vanilla-extract/css";

const shimmerAnimation = keyframes({
	"0%": { backgroundPosition: "100% center" },
	"100%": { backgroundPosition: "-100% center" },
});

globalStyle("wa-page::part(aside)", {
	overflow: "hidden",
});

export const aiSidebarResizer = style({
	position: "absolute",
	top: 0,
	bottom: 0,
	left: 0,
	width: "3px",
	margin: 0,
	border: 0,
	backgroundColor: "transparent",
	touchAction: "none",
	cursor: "col-resize",
	transition: "background-color 0.2s",
	":hover": {
		backgroundColor: "var(--wa-color-brand)",
	},
	":active": {
		backgroundColor: "var(--wa-color-brand)",
	},
	":focus-visible": {
		outline: "var(--wa-focus-ring)",
		outlineOffset: "var(--wa-focus-ring-offset)",
	},
});

globalStyle(`wa-page:has(.${aiSidebarResizer}:active)::part(body)`, {
	transition: "none",
});

globalStyle(`wa-page:has(.${aiSidebarResizer}:focus-visible)::part(body)`, {
	transition: "none",
});

export const panel = style({
	display: "flex",
	position: "relative",
	flexDirection: "column",
	width: "100%",
	height: "100%",
	minWidth: 0,
	overflow: "hidden",
	borderLeft:
		"var(--wa-border-width-s) var(--wa-border-style) var(--wa-color-surface-border)",
	backgroundColor: "var(--wa-color-surface-default)",
	opacity: 1,
	transition: "opacity 160ms ease",
	paddingTop: "0",
});

export const aiDrawer = style({
	vars: {
		"--spacing": "var(--wa-space-m)",
	},
	selectors: {
		"&::part(dialog)": {
			transition: "width 0.3s ease-in-out",
		},
		"&::part(body)": {
			display: "flex",
			flexDirection: "column",
			paddingTop: "var(--wa-space-2xs)",
		},
	},
});

export const panelClosed = style({
	opacity: 0,
	pointerEvents: "none",
});

export const header = style({
	display: "flex",
	alignItems: "center",
	justifyContent: "space-between",
	gap: "var(--wa-space-s)",
	minWidth: 0,
	position: "sticky",
	top: 0,
	left: 0,
	marginInline: "-16px",
	padding: "0 var(--wa-space-s)",
	borderBottom: "0.5px solid var(--wa-color-surface-border)",
});

export const headerTitle = style({
	margin: 0,
	fontSize: "var(--wa-font-size-s)",
	fontWeight: 500,
	color: "var(--wa-color-on-quiet, var(--wa-color-neutral-on-quiet))",
});

export const headerActions = style({
	display: "flex",
	alignItems: "center",
	gap: "var(--wa-space-3xs)",
});

export const chatBody = style({
	flex: 1,
	minHeight: 0,
	display: "flex",
	flexDirection: "column",
	gap: "var(--wa-space-s)",
	overflowY: "auto",
	padding: "var(--wa-space-s)",
});

export const emptyState = style({
	display: "flex",
	flex: 1,
	alignItems: "center",
	justifyContent: "center",
	minHeight: "100%",
});

export const body = style({
	display: "flex",
	flexDirection: "column",
	alignItems: "center",
	gap: "var(--wa-space-2xs)",
	textAlign: "center",
});

export const bodyTitle = style({
	margin: 0,
	fontSize: "var(--wa-font-size-l)",
	fontWeight: 600,
	letterSpacing: "-0.02em",
});

export const bodyText = style({
	margin: 0,
	maxWidth: "15rem",
	color: "var(--wa-color-text-quiet)",
	fontSize: "var(--wa-font-size-xs)",
	lineHeight: 1.6,
});

export const messageList = style({
	display: "flex",
	flexDirection: "column",
	gap: "var(--wa-space-m)",
});

export const messageRow = style({
	display: "flex",
	flexDirection: "column",
	gap: "var(--wa-space-3xs)",
	maxWidth: "100%",
});

export const userRow = style({
	alignSelf: "flex-end",
	alignItems: "flex-end",
});

export const assistantRow = style({
	alignSelf: "stretch",
});

export const messageRole = style({
	color: "var(--wa-color-text-quiet)",
	fontSize: "var(--wa-font-size-2xs)",
	fontWeight: 600,
	letterSpacing: "0.02em",
});

export const messageMeta = style({
	display: "flex",
	alignItems: "center",
	justifyContent: "space-between",
	gap: "var(--wa-space-2xs)",
	minHeight: "1.25rem",
});

export const copyButton = style({
	fontSize: "var(--wa-font-size-2xs)",
});

globalStyle(`.${copyButton}::part(button)`, {
	padding: "var(--wa-space-3xs)",
	borderRadius: "var(--wa-border-radius-s)",
});

export const messageActions = style({
	display: "flex",
	alignItems: "center",
	gap: "var(--wa-space-3xs)",
	marginLeft: "auto",
});

export const editMessage = style({
	width: "100%",
	minWidth: "min(18rem, 100%)",
	maxWidth: "100%",
	padding: "var(--wa-space-xs)",
});

export const editTextarea = style({
	width: "100%",
	fontFamily: "inherit",
	fontSize: "var(--wa-font-size-sm)",
});

export const editWarning = style({
	margin: "var(--wa-space-3xs) 0 0",
	color: "var(--wa-color-text-quiet)",
	fontSize: "var(--wa-font-size-2xs)",
	lineHeight: 1.4,
});

export const editActions = style({
	display: "flex",
	justifyContent: "flex-end",
	gap: "var(--wa-space-3xs)",
	marginTop: "var(--wa-space-3xs)",
});

export const userMessage = style({
	position: "relative",
	padding: "var(--wa-space-xs)",
	border:
		"var(--wa-border-width-s) var(--wa-border-style) var(--wa-color-surface-border)",
	borderRadius:
		"var(--wa-border-radius-l) var(--wa-border-radius-l) var(--wa-border-radius-s) var(--wa-border-radius-l)",
	backgroundColor:
		"var(--wa-color-brand-subtle, var(--wa-color-surface-raised))",
	boxShadow: "var(--wa-shadow-s, 0 2px 8px rgb(0 0 0 / 0.08))",
	color: "var(--wa-color-text-default)",
	fontSize: "var(--wa-font-size-sm)",
	lineHeight: 1.5,
	overflowWrap: "anywhere",
});

export const assistantMessage = style({
	position: "relative",
	maxWidth: "100%",
	padding: "var(--wa-space-xs)",
	border:
		"var(--wa-border-width-s) var(--wa-border-style) var(--wa-color-surface-border)",
	borderRadius:
		"var(--wa-border-radius-l) var(--wa-border-radius-l) var(--wa-border-radius-l) var(--wa-border-radius-s)",
	backgroundColor: "var(--wa-color-surface-raised)",
	boxShadow: "var(--wa-shadow-s, 0 2px 8px rgb(0 0 0 / 0.08))",
	fontSize: "var(--wa-font-size-sm)",
	lineHeight: 1.5,
	overflowWrap: "anywhere",
});

export const thinkingBubble = style({
	display: "flex",
	alignItems: "center",
	minHeight: "2.5rem",
});

export const shimmerText = style({
	margin: 0,
	fontWeight: 500,
	lineHeight: 1.6,
	background:
		"linear-gradient(110deg, var(--wa-color-text-quiet) 35%, var(--wa-color-text-normal) 50%, var(--wa-color-text-quiet) 65%)",
	backgroundSize: "200% auto",
	WebkitBackgroundClip: "text",
	backgroundClip: "text",
	WebkitTextFillColor: "transparent",
	animation: `${shimmerAnimation} 3s linear infinite`,
	"@media": {
		"(prefers-reduced-motion: reduce)": {
			animation: "none",
			WebkitTextFillColor: "var(--wa-color-text-quiet)",
		},
	},
});

export const errorMessage = style({
	padding: "var(--wa-space-2xs)",
	borderRadius: "var(--wa-border-radius-s)",
	backgroundColor: "var(--wa-color-surface-raised)",
	color: "var(--wa-color-danger-text, var(--wa-color-text-default))",
	fontSize: "var(--wa-font-size-xs)",
});

export const composerFooter = style({
	display: "flex",
	flexDirection: "column",
	gap: "var(--wa-space-2xs)",
	width: "100%",
});

export const composerBox = style({
	display: "flex",
	flexDirection: "column",
	gap: "var(--wa-space-2xs)",
	padding: "var(--wa-space-2xs)",
	borderRadius: "var(--wa-border-radius-m)",
	backgroundColor: "var(--wa-color-surface-raised)",
	position: "relative",
});

export const composerInput = style({
	position: "relative",
	width: "100%",
});

export const composerTextarea = style({
	width: "100%",
	minHeight: "4rem",
	fontFamily: "inherit",
	fontSize: "var(--wa-font-size-sm)",
});

globalStyle(`.${composerTextarea}::part(input)`, {
	paddingRight: "2.75rem",
});

export const sendButton = style({
	position: "absolute",
	right: "var(--wa-space-xs)",
	bottom: "var(--wa-space-xs)",
});

export const sendingText = style({
	position: "absolute",
	right: "var(--wa-space-xs)",
	bottom: "var(--wa-space-xs)",
	color: "var(--wa-color-text-quiet)",
	fontSize: "var(--wa-font-size-2xs)",
});

export const contextToggle = style({
	fontSize: "var(--wa-font-size-xs)",
	color: "var(--wa-color-text-quiet)",
	width: "100%",
	selectors: {
		"&::part(base)": {
			alignSelf: "end",
			marginBottom: "var(--wa-space-s)",
		},
	},
});

export const disclaimer = style({
	marginTop: "var(--wa-space-2xs)",
	color: "var(--wa-color-text-quiet)",
	fontSize: "var(--wa-font-size-2xs)",
	textAlign: "center",
});

export const toolCalls = style({
	display: "flex",
	flexDirection: "column",
	gap: "var(--wa-space-2xs)",
	maxWidth: "100%",
	marginBottom: "var(--wa-space-2xs)",
});

export const toolCall = style({
	display: "flex",
	flexDirection: "column",
	gap: "var(--wa-space-2xs)",
	padding: "var(--wa-space-2xs) var(--wa-space-xs)",
	border:
		"var(--wa-border-width-s) var(--wa-border-style) var(--wa-color-surface-border)",
	borderRadius: "var(--wa-border-radius-m)",
	backgroundColor: "var(--wa-color-surface-default)",
	color: "var(--wa-color-text-quiet)",
	fontSize: "var(--wa-font-size-2xs)",
});

export const toolCallRow = style({
	display: "flex",
	alignItems: "center",
	gap: "var(--wa-space-2xs)",
});

export const toolCallLabel = style({
	fontWeight: 500,
	color: "var(--wa-color-text-normal)",
	overflowWrap: "anywhere",
});

export const toolCallState = style({
	marginLeft: "auto",
	flexShrink: 0,
	textAlign: "right",
	maxWidth: "55%",
	overflowWrap: "anywhere",
});

export const toolApprovalActions = style({
	display: "flex",
	gap: "var(--wa-space-2xs)",
	justifyContent: "flex-end",
});

export const thinkingBlock = style({
	maxWidth: "100%",
	marginBottom: "var(--wa-space-2xs)",
	color: "var(--wa-color-text-quiet)",
	fontSize: "var(--wa-font-size-2xs)",
});

export const thinkingChevron = style({
	fontSize: "0.85em",
	flexShrink: 0,
});

export const thinkingDetails = style({
	marginTop: "var(--wa-space-2xs)",
	display: "flex",
	flexDirection: "column",
	gap: "var(--wa-space-2xs)",
});

export const thinkingToggle = style({
	display: "inline-flex",
	alignItems: "center",
	gap: "var(--wa-space-3xs)",
	padding: 0,
	border: 0,
	backgroundColor: "transparent",
	color: "inherit",
	font: "inherit",
	cursor: "pointer",
	animation: `${shimmerAnimation} 3s linear infinite`,
	selectors: {
		"&:hover": {
			color: "var(--wa-color-text-normal)",
		},
		"&:focus-visible": {
			outline: "var(--wa-focus-ring)",
			outlineOffset: "var(--focus-ring-offset, 2px)",
		},
	},
});

export const thinkingText = style({
	margin: "var(--wa-space-2xs) 0 0",
	whiteSpace: "pre-wrap",
	overflowWrap: "anywhere",
});
