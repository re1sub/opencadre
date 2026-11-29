import { createEffect } from "solid-js";
import { useAuth } from "#/features/auth/AuthContext";
import { useVault } from "#/features/crypto/VaultProvider";
import { workspaceMemberNameAad } from "#/features/crypto/vault";
import { supabase } from "#/utils/supabase";
import { useProfile } from "./useProfile";

/**
 * Keeps a workspace-sealed copy of the signed-in user's display name so other
 * members can resolve it without needing the user's private content key.
 */
export function useWorkspaceDisplayNameSync(workspaceId: () => string) {
	const { user } = useAuth();
	const vault = useVault();
	const { customName } = useProfile(user);

	let syncedWorkspaceId = "";
	let syncedName: string | null | undefined;
	let run = 0;

	createEffect(() => {
		const wsId = workspaceId();
		const userId = user()?.id;
		const name = customName();
		const status = vault.status();
		if (!wsId || !userId || status !== "unlocked") return;

		const trimmed = name?.trim() || null;
		if (wsId === syncedWorkspaceId && trimmed === syncedName) return;

		const currentRun = ++run;
		void (async () => {
			try {
				const display_name_ciphertext = trimmed
					? await vault.sealText(
							wsId,
							trimmed,
							workspaceMemberNameAad(wsId, userId),
						)
					: null;
				const { error } = await supabase.from("workspace_display_names").upsert(
					{
						workspace_id: wsId,
						user_id: userId,
						display_name_ciphertext,
						updated_at: new Date().toISOString(),
					},
					{ onConflict: "workspace_id,user_id" },
				);
				if (error) throw error;
				if (currentRun !== run) return;
				syncedWorkspaceId = wsId;
				syncedName = trimmed;
			} catch (err) {
				if (currentRun !== run) return;
				console.error(
					"Failed to share the display name with the workspace",
					err,
				);
				syncedName = undefined;
			}
		})();
	});
}
