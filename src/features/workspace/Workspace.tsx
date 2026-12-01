import type WaPage from "@awesome.me/webawesome/dist/components/page/page.js";
import { useNavigate } from "@solidjs/router";
import { createEffect, createSignal, onCleanup, Show } from "solid-js";
import type { WorkspaceToolsContext } from "#/features/ai/tools/createWorkspaceTools";
import { useAuth } from "#/features/auth/AuthContext";
import DeviceLinkApproval from "#/features/crypto/DeviceLinkApproval";
import {
	clearDecryptionErrorsFor,
	decryptionErrors,
} from "#/features/crypto/decryptionErrors";
import VaultGate from "#/features/crypto/VaultGate";
import { useVault } from "#/features/crypto/VaultProvider";
import { useWorkspaceTagsAdapter } from "#/features/tags/hooks/useWorkspaceTagsAdapter";
import ConfirmDialog from "#/features/ui/ConfirmDialog";
import EditableText from "#/features/ui/EditableText";
import type { AiWorkspaceContext } from "#/types/ai";
import { featureFlags } from "#/utils/featureFlags";
import { useDebouncedPush } from "#/utils/realtime/useDebouncedPush";
import { useWorkspaceRealtime } from "#/utils/realtime/useWorkspaceRealtime";
import { useElementWidth } from "#/utils/useElementWidth";
import { useHotkey } from "#/utils/useHotkey";
import LoadingSpinner from "../ui/LoadingSpinner";
import AiAssistantPanel from "./components/AiAssistantPanel";
import CreateWorkspace from "./components/CreateWorkspace";
import { card } from "./components/createWorkspace.css";
import NewWorkspaceDialog from "./components/NewWorkspaceDialog";
import PageDetailsDrawer from "./components/PageDetailsDrawer";
import PageView from "./components/PageView";
import TrashDialog from "./components/TrashDialog";
import WorkspaceFooter from "./components/WorkspaceFooter";
import WorkspaceHeader from "./components/WorkspaceHeader";
import WorkspaceHome from "./components/WorkspaceHome";
import WorkspaceMainHeader from "./components/WorkspaceMainHeader";
import WorkspaceSidebar from "./components/WorkspaceSidebar";
import {
	decryptionErrorBanner,
	emptyWorkspacePage,
	emptyWorkspaceText,
	keyMissingBanner,
	keyMissingToast,
	mainContent,
	page,
	pageTitleHeader,
	pageTitlePlaceholder,
	pageTitleStyle,
	pageTitleText,
	securityBanner,
	sidebarResizer,
} from "./components/workspace.css";
import { PAGE_KIND_LOADERS } from "./constants/pageViewLoaders";
import { PAGE_TEMPLATES } from "./constants/templates";
import { useAiAssistant } from "./hooks/useAiAssistant";
import { useAiSidebarResize } from "./hooks/useAiSidebarResize";
import { useNotifications } from "./hooks/useNotifications";
import type { AddPageOptions } from "./hooks/usePagesAdapter";
import { usePagesAdapter } from "./hooks/usePagesAdapter";
import { useShortcuts } from "./hooks/useShortcuts";
import { useSidebarResize } from "./hooks/useSidebarResize";
import { useSwipeDrawer } from "./hooks/useSwipeDrawer";
import { useTrash } from "./hooks/useTrash";
import { useWorkspaceAdapter } from "./hooks/useWorkspaceAdapter";
import { useWorkspaceDisplayNameSync } from "./hooks/useWorkspaceDisplayNameSync";
import { useWorkspaceMembersAdapter } from "./hooks/useWorkspaceMembersAdapter";
import type { PageKind } from "./types";

const MOBILE_BREAKPOINT = 768;
const MIN_PAGE_VIEW_WIDTH = 520;

const Workspace = () => {
	const { user, logout } = useAuth();
	const vault = useVault();
	const navigate = useNavigate();
	const [error, setError] = createSignal<string | null>(null);

	let pageRef!: WaPage;
	const [pageElement, setPageElement] = createSignal<WaPage>();
	const pageWidth = useElementWidth(pageElement);
	const measuredPageWidth = () => (pageWidth() > 0 ? pageWidth() : 0);
	const isMobile = () => pageWidth() > 0 && pageWidth() < MOBILE_BREAKPOINT;

	const wsHook = useWorkspaceAdapter();
	const pagesHook = usePagesAdapter(
		wsHook.activeWorkspaceId,
		wsHook.setActiveWorkspaceId,
	);
	const trashHook = useTrash(wsHook.setWorkspaces, pagesHook.setAllPages);
	const membersHook = useWorkspaceMembersAdapter(wsHook.activeWorkspaceId);
	const tagsHook = useWorkspaceTagsAdapter(wsHook.activeWorkspaceId);
	useWorkspaceDisplayNameSync(wsHook.activeWorkspaceId);

	createEffect(() => {
		const page = pagesHook.activePage();
		document.title = `${page?.title ? `${page.title} · ` : ""}OpenCadre`;
	});

	useWorkspaceRealtime({
		workspaceId: wsHook.activeWorkspaceId,
		getPageIds: () =>
			pagesHook
				.allPages()
				.filter((p) => p.workspaceId === wsHook.activeWorkspaceId())
				.map((p) => p.id),
	});

	createEffect(() => {
		const workspaceId = wsHook.activeWorkspaceId();
		membersHook.members();
		if (!workspaceId || vault.status() !== "unlocked") return;
		void vault.ensureWorkspaceKey(workspaceId).then((available) => {
			if (available) void vault.shareWorkspaceKey(workspaceId);
		});
	});

	createEffect(() => {
		const workspaceId = wsHook.activeWorkspaceId();
		if (!workspaceId || vault.status() !== "unlocked") return;
		const interval = window.setInterval(() => {
			void vault.shareWorkspaceKey(workspaceId);
		}, 30_000);
		onCleanup(() => window.clearInterval(interval));
	});

	const [deleteTarget, setDeleteTarget] = createSignal<
		| { kind: "page"; id: string; title: string }
		| { kind: "workspace"; id: string; title: string }
		| null
	>(null);
	const [isTrashOpen, setIsTrashOpen] = createSignal(false);
	const [isNewWorkspaceOpen, setIsNewWorkspaceOpen] = createSignal(false);
	const [isEditingTitle, setIsEditingTitle] = createSignal(false);

	const selectWorkspace = (id: string) => {
		wsHook.setActiveWorkspaceId(id);
		const firstPage = pagesHook.allPages().find((p) => p.workspaceId === id);
		navigate(firstPage ? `/workspace/p/${firstPage.id}` : "/workspace");
	};

	const handleAddWorkspace = async (name?: string) => {
		const ws = await wsHook.addWorkspace(name);
		if (!ws) return;
		await vault.ensureWorkspaceKey(ws.id);
		void vault.shareWorkspaceKey(ws.id);
		navigate("/workspace");
		wsHook.setActiveWorkspaceId(ws.id);
	};

	const handleCreateNewWorkspace = async (name: string) => {
		await handleAddWorkspace(name);
		setIsNewWorkspaceOpen(false);
	};

	const handleAddPage = async (kind: PageKind, options?: AddPageOptions) => {
		await PAGE_KIND_LOADERS[kind]();
		const page = await pagesHook.addPage(kind, options);
		setIsEditingTitle(true);
		return page;
	};

	const handleCreateFromTemplate = async (templateId: string) => {
		const template = PAGE_TEMPLATES.find((entry) => entry.id === templateId);
		if (!template) return;
		await handleAddPage(template.kind, {
			title: template.title,
			content: template.content,
		});
	};

	const handleDeleteWorkspace = async (id: string) => {
		const pagesToDelete = pagesHook
			.allPages()
			.filter((p) => p.workspaceId === id);
		const removedWs = await wsHook.removeWorkspace(id);

		if (removedWs) {
			trashHook.moveToTrash({
				kind: "workspace",
				workspace: removedWs,
				pages: pagesToDelete,
			});
			pagesHook.setAllPages((prev) => prev.filter((p) => p.workspaceId !== id));
		}
	};

	const handleEditWorkspace = async (
		id: string,
		fields: {
			name?: string;
			description?: string | null;
			defaultPageKind?: PageKind;
		},
	) => {
		await wsHook.updateWorkspace(id, fields);
	};

	const handlePermanentDeleteWorkspace = async (id: string) => {
		const removed = await wsHook.removeWorkspace(id);
		if (removed) {
			pagesHook.setAllPages((prev) => prev.filter((p) => p.workspaceId !== id));
		}
	};

	const handleLeaveWorkspace = async (id: string) => {
		const me = user()?.id;
		if (me) await membersHook.removeMember(me);
		const remaining = wsHook.workspaces().filter((w) => w.id !== id);
		wsHook.setWorkspaces(remaining);
		if (wsHook.activeWorkspaceId() === id) {
			wsHook.setActiveWorkspaceId(remaining[0]?.id ?? "");
		}
	};

	const handleDeletePage = async (id: string) => {
		const removedPage = await pagesHook.removePage(id);
		if (removedPage) {
			trashHook.moveToTrash({ kind: "page", page: removedPage });
		}
	};

	const handleSignOut = async () => {
		setError(null);
		try {
			await logout();
		} catch (authError: unknown) {
			setError(
				authError instanceof Error
					? authError.message
					: "An unexpected error occurred. Please try again.",
			);
		}
	};

	const keyMissing = () =>
		vault.missingKeys().includes(wsHook.activeWorkspaceId());

	const activeRotation = () => {
		const workspaceId = wsHook.activeWorkspaceId();
		return (
			vault
				.pendingRotations()
				.find((rotation) => rotation.workspace_id === workspaceId) ?? null
		);
	};

	const activeRotationFailure = () => {
		const workspaceId = wsHook.activeWorkspaceId();
		const failed = vault.failedRotation();
		return failed?.workspace_id === workspaceId ? failed : null;
	};

	const activeDecryptionError = () => {
		const workspaceId = wsHook.activeWorkspaceId();
		if (!workspaceId) return null;
		for (const [key, message] of decryptionErrors()) {
			if (key.startsWith(`${workspaceId}:`)) return message;
		}
		return null;
	};

	const retryActiveDecryption = () => {
		const workspaceId = wsHook.activeWorkspaceId();
		if (!workspaceId) return;
		clearDecryptionErrorsFor(workspaceId);
		vault.retryDecryption(workspaceId);
	};

	const {
		sidebarWidth,
		sidebarCollapsed,
		setSidebarCollapsed,
		sidebarHovered,
		setSidebarHovered,
		onResizePointerDown,
		inNav,
	} = useSidebarResize();

	const menuWidth = () =>
		sidebarCollapsed() && !sidebarHovered() ? 0 : sidebarWidth();

	const openDrawer = () => {
		setSidebarHovered(false);

		if (!pageRef.navOpen) {
			pageRef.showNavigation();
		}
	};

	const closeDrawer = () => {
		setSidebarHovered(false);

		if (pageRef.navOpen) {
			pageRef.hideNavigation();
		}
	};

	useSwipeDrawer({
		isOpen: () => pageRef.navOpen,
		onOpen: openDrawer,
		onClose: closeDrawer,
		edgeThreshold: 50,
		swipeDistance: 20,
	});

	const { shortcuts } = useShortcuts();
	const { isOpen: isAiAssistantOpen, resetDrawerOpen } = useAiAssistant();
	const {
		width: aiSidebarWidth,
		minWidth: aiSidebarMinWidth,
		setMaxWidth: setAiSidebarMaxWidth,
	} = useAiSidebarResize();
	const [aiMaximized, setAiMaximized] = createSignal(false);
	useNotifications();

	const availableForAi = () =>
		measuredPageWidth() - menuWidth() - MIN_PAGE_VIEW_WIDTH;
	const aiCanDock = () => availableForAi() >= aiSidebarMinWidth;
	const useAiDrawer = () => !aiCanDock();
	const aiAssistantOpen = () => isAiAssistantOpen(false);
	const aiWorkspaceContext = (): AiWorkspaceContext => ({
		kind: "workspace",
		workspaceName: wsHook.activeWorkspace()?.name,
		pages: pagesHook.activePages().map((page) => ({
			id: page.id,
			title: page.title,
			kind: page.kind,
			content: page.content,
			current: page.id === pagesHook.activePageId(),
			updatedAt: page.updatedAt,
		})),
	});
	const aiToolContext = (): WorkspaceToolsContext => ({
		workspaceId: () => wsHook.activeWorkspaceId(),
		pages: () => pagesHook.activePages(),
		activePageId: () => pagesHook.activePageId(),
		vault,
		tags: tagsHook.tags,
		members: membersHook.members,
		addPage: (kind, title, content) =>
			pagesHook.addPage(
				kind,
				content === undefined ? { title } : { title, content },
			),
		reorderPage: async (pageId, position) => {
			await pagesHook.reorderPages(pageId, position);
		},
		openPage: (pageId, options) => {
			navigate(
				`/workspace/p/${pageId}${
					options?.cardId ? `?c=${encodeURIComponent(options.cardId)}` : ""
				}`,
			);
		},
		renamePage: async (pageId, title) => {
			pagesHook.renamePage(pageId, title);
			await pagesHook.persistPageTitle(pageId, title);
		},
		deletePage: handleDeletePage,
	});

	createEffect(() => {
		setAiSidebarMaxWidth(useAiDrawer() ? null : availableForAi());
	});

	createEffect(() => {
		if (!useAiDrawer()) resetDrawerOpen();
	});

	const asideWidth = () => `${aiSidebarWidth()}px`;

	useHotkey(
		() => {
			const config = shortcuts()["toggle-sidebar"];
			return config.enabled ? config.combo : null;
		},
		() => setSidebarCollapsed((v) => !v),
	);
	useHotkey(
		() => {
			const config = shortcuts()["new-page"];
			return config.enabled ? config.combo : null;
		},
		() => {
			if (!wsHook.activeWorkspace()) return;
			const kind = wsHook.activeWorkspace()?.defaultPageKind ?? "markdown";
			void handleAddPage(kind);
		},
	);

	return (
		<Show
			when={vault.status() === "unlocked" && !vault.pendingRecoveryCode()}
			fallback={
				<Show
					when={vault.status() === "loading"}
					fallback={<VaultGate onSignOut={handleSignOut} />}
				>
					<LoadingSpinner fullscreen />
				</Show>
			}
		>
			<DeviceLinkApproval />
			<Show when={wsHook.loaded()} fallback={<LoadingSpinner fullscreen />}>
				<Show
					when={wsHook.workspaces().length > 0}
					fallback={
						<main class={`${page} ${emptyWorkspacePage}`}>
							<div class={card}>
								<h2 style={{ "font-size": "1.5rem" }}>
									Create your first workspace
								</h2>
								<p class={emptyWorkspaceText}>
									Get started by creating a workspace for your team or project.
								</p>
								<CreateWorkspace
									onCreate={handleAddWorkspace}
									onSignOut={handleSignOut}
								/>
							</div>
						</main>
					}
				>
					<wa-page
						ref={(el) => {
							pageRef = el;
							setPageElement(el);
						}}
						navigation-placement="start"
						class={`${page} ${sidebarCollapsed() ? "sidebar-collapsed" : ""}`}
						style={{
							"--menu-width": `${menuWidth()}px`,
							"--aside-width":
								!useAiDrawer() && aiAssistantOpen()
									? aiMaximized()
										? "100vw"
										: asideWidth()
									: "0px",
						}}
						// @ts-expect-error: WA doesn't include onPointerOver/Out types
						onPointerOver={(e: PointerEvent) => {
							if (sidebarCollapsed() && inNav(e.target))
								setSidebarHovered(true);
						}}
						onPointerOut={(e: PointerEvent) => {
							if (inNav(e.target) && !inNav(e.relatedTarget))
								setSidebarHovered(false);
						}}
						disable-navigation-toggle={true}
					>
						<WorkspaceMainHeader
							activePage={pagesHook.activePage}
							members={membersHook.members}
							sidebarCollapsed={sidebarCollapsed}
							setSidebarCollapsed={setSidebarCollapsed}
							isMobile={isMobile}
							useAiDrawer={useAiDrawer}
							pageRef={pageRef}
						/>

						<WorkspaceHeader
							collapsed={sidebarCollapsed}
							activeWorkspace={wsHook.activeWorkspace}
							onToggleCollapsed={() => {
								if (sidebarCollapsed()) {
									setSidebarCollapsed(false);
								} else {
									setSidebarCollapsed(true);
								}
							}}
							onRename={(name) => {
								const active = wsHook.activeWorkspace();
								if (active) wsHook.renameWorkspace(active.id, name);
							}}
							onSelectWorkspace={selectWorkspace}
							workspaces={wsHook.workspaces()}
							onAddWorkspace={() => setIsNewWorkspaceOpen(true)}
						/>

						<WorkspaceSidebar
							pages={pagesHook.activePages()}
							activePageId={pagesHook.activePageId}
							defaultKind={wsHook.activeWorkspace()?.defaultPageKind}
							onAddPage={handleAddPage}
							onRequestDeletePage={(id) => {
								const found = pagesHook
									.activePages()
									.find((entry) => entry.id === id);
								if (found)
									setDeleteTarget({
										kind: "page",
										id: found.id,
										title: found.title,
									});
							}}
							onDuplicatePage={pagesHook.duplicatePage}
							onReorder={pagesHook.reorderPages}
						/>

						<WorkspaceFooter
							user={user}
							error={error}
							workspace={wsHook.activeWorkspace}
							onSignOut={handleSignOut}
							onOpenTrash={() => setIsTrashOpen(true)}
							onUpdateWorkspace={handleEditWorkspace}
							onAddPage={pagesHook.addPage}
							onDeleteWorkspace={handlePermanentDeleteWorkspace}
							onLeaveWorkspace={handleLeaveWorkspace}
							pages={pagesHook.activePages}
						/>

						<main class={mainContent}>
							<Show when={keyMissing()}>
								<div class={keyMissingBanner}>
									This content is encrypted with a key you don't have yet. Ask a
									workspace owner to open this workspace while you are online.
									Access appears here automatically once they do.
								</div>
							</Show>
							<Show when={activeRotation()}>
								{(rotation) => (
									<div class={securityBanner}>
										<span>
											Securing workspace. Content stays readable with the new
											key while old records are re-encrypted
											{rotation().total_count > 0
												? ` (${rotation().processed_count}/${rotation().total_count})`
												: ""}
											.
										</span>
									</div>
								)}
							</Show>
							<Show when={activeRotationFailure()}>
								{(failure) => (
									<div class={decryptionErrorBanner}>
										<span>
											Securing this workspace failed. Reads and new writes still
											use the new key. Error:{" "}
											{failure().error_code ?? "unknown"}.
										</span>
										<wa-button
											variant="neutral"
											appearance="outlined"
											onClick={() =>
												void vault.retryRotation(failure().workspace_id)
											}
										>
											Retry
										</wa-button>
									</div>
								)}
							</Show>
							<Show when={activeDecryptionError()}>
								{(message) => (
									<div class={decryptionErrorBanner}>
										<span>
											Some content could not be decrypted. No placeholder
											content was shown. {message()}
										</span>
										<wa-button
											variant="neutral"
											appearance="outlined"
											onClick={retryActiveDecryption}
										>
											Retry
										</wa-button>
									</div>
								)}
							</Show>
							<div
								class={sidebarResizer}
								style={{
									"background-color":
										sidebarCollapsed() && !sidebarHovered()
											? "var(--wa-color-surface-border)"
											: "",
									height: sidebarCollapsed() ? "50vh" : "100vh",
									top: sidebarCollapsed() ? "50%" : "0",
									left: "var(--menu-width)",
									width: sidebarCollapsed() ? "6px" : "3px",
									"border-radius": sidebarCollapsed() ? "0 5px 5px 0" : "",
									transform: sidebarCollapsed() ? "translateY(-50%)" : "",
									position: "fixed",
									cursor: sidebarCollapsed() ? "auto" : "col-resize",
									"z-index": sidebarCollapsed() ? 1 : 100,
								}}
								onPointerEnter={() => {
									if (sidebarCollapsed()) setSidebarHovered(true);
								}}
								onPointerDown={onResizePointerDown}
							/>

							<Show
								when={pagesHook.activePage()}
								fallback={
									<WorkspaceHome
										workspaceName={wsHook.activeWorkspace()?.name}
										pages={pagesHook.activePages()}
										recentPages={pagesHook.recentPages()}
										memberCount={membersHook.members().length}
										isMobile={isMobile}
										useAiDrawer={useAiDrawer}
										onAddPage={handleAddPage}
										onCreateFromTemplate={handleCreateFromTemplate}
										onOpenPage={(pageId) => navigate(`/workspace/p/${pageId}`)}
									/>
								}
							>
								{(active) => {
									const {
										setPush,
										push,
										pushNow: persistTitleNow,
									} = useDebouncedPush(400);

									return (
										<>
											<div class={pageTitleHeader}>
												<Show
													when={!isEditingTitle()}
													fallback={
														<EditableText
															value={active().title}
															onChange={(title) => {
																const pageId = active().id;
																pagesHook.renamePage(pageId, title);
																setPush(() => {
																	void pagesHook.persistPageTitle(
																		pageId,
																		title,
																	);
																});
																push();
															}}
															onConfirm={() => {
																persistTitleNow();
																setIsEditingTitle(false);
															}}
															onCancel={() => setIsEditingTitle(false)}
															class={pageTitleStyle}
															ariaLabel="Page title"
															autoFocus
														/>
													}
												>
													<h1
														class={`${pageTitleStyle} ${pageTitleText}`}
														onClick={() => setIsEditingTitle(true)}
													>
														{active().title || (
															<span class={pageTitlePlaceholder}>Untitled</span>
														)}
													</h1>
												</Show>
											</div>

											<PageView
												page={active()}
												onChangeContent={pagesHook.updatePageContent}
											/>
										</>
									);
								}}
							</Show>
						</main>

						<Show when={featureFlags.ai}>
							<AiAssistantPanel
								useDrawer={useAiDrawer}
								context={aiWorkspaceContext}
								toolContext={aiToolContext}
								maximized={aiMaximized}
								onMaximizedChange={setAiMaximized}
							/>
						</Show>

						<Show when={keyMissing()}>
							<div class={keyMissingToast}>
								<wa-icon name="lock" label="Locked"></wa-icon>
								<span>
									Waiting for a teammate who has access to share this
									workspace's key.
								</span>
								<wa-button
									size="s"
									variant="neutral"
									appearance="outlined"
									onClick={() => {
										const id = wsHook.activeWorkspaceId();
										if (!id) return;
										void vault.ensureWorkspaceKey(id).then((ok) => {
											if (ok) void vault.shareWorkspaceKey(id);
										});
									}}
								>
									Retry
								</wa-button>
							</div>
						</Show>

						<Show when={deleteTarget()} keyed>
							{(target) => (
								<ConfirmDialog
									label={
										target.kind === "workspace"
											? "Delete workspace"
											: "Delete page"
									}
									message={
										target.kind === "workspace"
											? `Are you sure you want to delete "${target.title}" and all its pages? They will be moved to Trash and can be restored.`
											: `Are you sure you want to delete "${target.title}"? It will be moved to Trash and can be restored.`
									}
									onConfirm={() => {
										if (target.kind === "workspace") {
											handleDeleteWorkspace(target.id);
										} else {
											handleDeletePage(target.id);
										}
									}}
									onClose={() => setDeleteTarget(null)}
								/>
							)}
						</Show>

						<Show when={isTrashOpen()}>
							<TrashDialog
								entries={trashHook.trash()}
								onRestore={trashHook.restoreEntry}
								onPurge={trashHook.purgeEntry}
								onEmptyTrash={trashHook.emptyTrash}
								onClose={() => setIsTrashOpen(false)}
							/>
						</Show>

						<Show when={isNewWorkspaceOpen()}>
							<NewWorkspaceDialog
								onCreate={handleCreateNewWorkspace}
								onClose={() => setIsNewWorkspaceOpen(false)}
							/>
						</Show>
						<Show when={pagesHook.activePage()}>
							<PageDetailsDrawer
								page={pagesHook.activePage()!}
								members={membersHook.members()}
							/>
						</Show>
					</wa-page>
				</Show>
			</Show>
		</Show>
	);
};

export default Workspace;
