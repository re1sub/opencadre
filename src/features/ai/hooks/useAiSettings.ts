import { createEffect, createSignal } from "solid-js";
import { useAuth } from "#/features/auth/AuthContext";
import { nowIso } from "#/utils/date";
import { supabase } from "#/utils/supabase";

const [includeContext, setIncludeContext] = createSignal(false);

let loadedForUserId: string | null = null;

async function load(userId: string) {
	const { data, error } = await supabase
		.from("user_settings")
		.select("ai_include_context")
		.eq("user_id", userId)
		.maybeSingle();
	if (error || !data) return;
	setIncludeContext(data.ai_include_context);
}

async function persist(next: boolean) {
	const {
		data: { user },
	} = await supabase.auth.getUser();
	if (!user) return;
	await supabase.from("user_settings").upsert(
		{
			user_id: user.id,
			ai_include_context: next,
			updated_at: nowIso(),
		},
		{ onConflict: "user_id" },
	);
}

export function useAiSettings() {
	const { user } = useAuth();

	createEffect(() => {
		const id = user()?.id ?? null;
		if (id === loadedForUserId) return;
		loadedForUserId = id;
		if (!id) {
			setIncludeContext(false);
			return;
		}
		void load(id);
	});

	const setIncludeContextValue = (value: boolean) => {
		setIncludeContext(value);
		void persist(value);
	};

	return { includeContext, setIncludeContext: setIncludeContextValue };
}
