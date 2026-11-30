import { createSignal } from "solid-js";
import { useLocalStorage } from "#/utils/useLocalStorage";

const [dockOpen, setDockOpen] = useLocalStorage(
	"opencadre:ai-assistant-open",
	false,
	(raw) => raw === "true",
);

const [drawerOpen, setDrawerOpen] = createSignal(false);

export function useAiAssistant() {
	const isOpen = (drawer: boolean) => (drawer ? drawerOpen() : dockOpen());

	const setOpen = (drawer: boolean, next: boolean) => {
		if (drawer) {
			setDrawerOpen(next);
			setDockOpen(next);
			return;
		}
		setDockOpen(next);
		setDrawerOpen(false);
	};

	return {
		isOpen,
		setOpen,
		toggle: (drawer: boolean) => setOpen(drawer, !isOpen(drawer)),
		close: (drawer: boolean) => setOpen(drawer, false),
		resetDrawerOpen: () => setDrawerOpen(false),
	};
}
