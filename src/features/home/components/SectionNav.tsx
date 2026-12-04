import { For } from "solid-js";
import { scrollToSection } from "#/utils/scroll";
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
		>
			<For each={navLinks}>
				{(link) => (
					<wa-button
						href={`#${link.id}`}
						appearance="plain"
						variant="neutral"
						size="s"
						data-drawer={isBar() ? undefined : "close"}
						onClick={(event) => {
							event.preventDefault();
							if (props.onNavigate) props.onNavigate(link.id);
							else scrollToSection(link.id);
						}}
					>
						{link.label}
					</wa-button>
				)}
			</For>
		</nav>
	);
};

export default SectionNav;
