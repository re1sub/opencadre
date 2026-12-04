import { For } from "solid-js";
import { navLinks } from "../constants";
import { drawerSectionNav, sectionNav } from "./navbar.css";

interface SectionNavProps {
	variant: "bar" | "drawer";
	onNavigate?: (id: string) => void;
}

const SectionNav = (props: SectionNavProps) => {
	const isBar = () => props.variant === "bar";

	return (
		<nav
			class={isBar() ? sectionNav : drawerSectionNav}
			aria-label="Page sections"
			data-drawer={isBar() && !navLinks ? undefined : "close"}
		>
			<For each={navLinks}>
				{(link) => (
					<wa-button
						href={`#${link.id}`}
						appearance="plain"
						variant="neutral"
						size="s"
					>
						{link.label}
					</wa-button>
				)}
			</For>
		</nav>
	);
};

export default SectionNav;
