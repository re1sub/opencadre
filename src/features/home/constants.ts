import { featureFlags } from "#/utils/featureFlags";

export const SECTION_IDS = {
	home: "home",
	features: "features",
	download: "download",
} as const;

export interface SectionLink {
	id: string;
	label: string;
}

export const legalLinks = [
	{ label: "Terms & Conditions", href: "/terms" },
	{ label: "Privacy Policy", href: "/privacy" },
];

export const navLinks: SectionLink[] = [
	{ id: SECTION_IDS.home, label: "Home" },
	{ id: SECTION_IDS.features, label: "Features" },
	...(featureFlags.githubReleaseCheck
		? [{ id: SECTION_IDS.download, label: "Get the app" }]
		: []),
];
