import { createSignal, For, Show, Suspense } from "solid-js";
import { useAuth } from "#/features/auth/AuthContext";
import LoadingSpinner from "#/features/ui/LoadingSpinner";
import { featureFlags } from "#/utils/featureFlags";
import { scrollToSection } from "#/utils/scroll";
import { useTheme } from "#theme/ThemeProvider";
import { legalLinks } from "../constants";
import {
	auth,
	drawerContent,
	drawerFooter,
	drawerLegal,
	logo,
	menuButton,
	navbar,
} from "./navbar.css";
import SectionNav from "./SectionNav";

const Navbar = () => {
	const { theme, toggleTheme } = useTheme();
	const { user, loading, logout } = useAuth();

	const [pendingSection, setPendingSection] = createSignal<string | null>(null);

	// The drawer locks page scroll, so the target is scrolled once it has closed.
	const scrollAfterDrawerHide = () => {
		const id = pendingSection();
		if (!id) return;
		setPendingSection(null);
		scrollToSection(id);
	};

	return (
		<>
			<header class={navbar}>
				<a href="/" class={logo}>
					opencadre
				</a>

				<SectionNav variant="bar" />

				<Suspense fallback={<LoadingSpinner />}>
					<div class={auth}>
						<Show when={user()}>
							<wa-button
								appearance="plain"
								variant="neutral"
								size="s"
								style={{ width: "fit-content" }}
								onClick={logout}
							>
								{user() ? "Sign out" : "Sign in"}
							</wa-button>
							<wa-button href="/workspace" variant="brand">
								Go to app
							</wa-button>
						</Show>

						<Show when={!user()}>
							<wa-button href="/auth/signin" appearance="plain">
								Sign in
							</wa-button>

							<wa-button href="/auth/signup" variant="brand">
								Get started
							</wa-button>
						</Show>

						<wa-button
							variant="neutral"
							appearance="plain"
							onClick={toggleTheme}
							aria-label="Toggle theme"
						>
							<wa-icon
								name={theme() === "dark" ? "sun" : "moon"}
								label="Toggle theme"
								style={{ "font-size": "1.5rem" }}
							></wa-icon>
						</wa-button>
					</div>
				</Suspense>

				<wa-button
					class={menuButton}
					appearance="plain"
					data-drawer="open navbar-drawer"
				>
					<wa-icon name="menu" label="Open navigation"></wa-icon>
				</wa-button>
			</header>

			<wa-drawer
				id="navbar-drawer"
				placement="end"
				light-dismiss
				label="opencadre"
				style={{ "--size": "85vw", "--spacing": "var(--wa-space-m)" }}
				on:wa-after-hide={scrollAfterDrawerHide}
			>
				<wa-button
					variant="neutral"
					appearance="plain"
					onClick={toggleTheme}
					aria-label="Toggle theme"
					slot="header-actions"
				>
					<wa-icon
						name={theme() === "dark" ? "sun" : "moon"}
						label="Toggle theme"
						style={{ "font-size": "1.2rem" }}
					></wa-icon>
				</wa-button>

				<div class={drawerContent}>
					<SectionNav
						variant="drawer"
						onNavigate={(id) => setPendingSection(id)}
					/>

					<Show when={featureFlags.legalPages}>
						<div class={drawerLegal}>
							<For each={legalLinks}>
								{(item, index) => (
									<>
										{index() > 0 && (
											<wa-divider
												orientation="vertical"
												style={{ "--spacing": "0", height: "50%" }}
											></wa-divider>
										)}
										<wa-button
											href={item.href}
											appearance="plain"
											variant="neutral"
											size="s"
											data-drawer="close"
										>
											{item.label}
										</wa-button>
									</>
								)}
							</For>
						</div>
					</Show>
				</div>
				<div slot="footer" class={drawerFooter}>
					<Show when={!loading()}>
						<wa-button
							href={user() ? "/workspace" : "/auth/signup"}
							variant="brand"
							style={{ width: "100%" }}
						>
							{user() ? "Go to the app" : "Get started"}
						</wa-button>

						<div
							style={{
								display: "flex",
								"align-items": "center",
								"justify-content": "space-between",
							}}
						>
							<small>{user()?.email ?? "Have an account?"}</small>

							<wa-button
								href={user() ? undefined : "/auth/signin"}
								appearance="plain"
								variant="neutral"
								size="s"
								style={{ width: "fit-content" }}
								onClick={user() ? logout : undefined}
							>
								{user() ? "Sign out" : "Sign in"}
							</wa-button>
						</div>
					</Show>
				</div>
			</wa-drawer>
		</>
	);
};

export default Navbar;
