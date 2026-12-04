export function scrollToSection(id: string) {
	const element = document.getElementById(id);
	if (!element) return;

	element.scrollIntoView({
		block: "start",
		behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
			? "auto"
			: "smooth",
	});

	history.replaceState(null, "", `#${id}`);
}
