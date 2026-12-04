import { createEffect, createSignal, onCleanup } from "solid-js";
import {
	TURNSTILE_SCRIPT_URL,
	turnstileEnabled,
	turnstileSiteKey,
} from "../constants/turnstile";

const FAILURE_MESSAGE =
	"The bot verification did not complete. Please try again.";

interface TurnstileOptions {
	sitekey: string;
	action?: string;
	execution?: "render" | "execute";
	appearance?: "always" | "execute" | "interaction-only";
	theme?: "auto" | "light" | "dark";
	callback?: (token: string) => void;
	"error-callback"?: (code: string) => void;
	"expired-callback"?: () => void;
	"timeout-callback"?: () => void;
}

interface TurnstileApi {
	render: (container: HTMLElement, options: TurnstileOptions) => string;
	execute: (widgetId: string) => void;
	reset: (widgetId: string) => void;
	remove: (widgetId: string) => void;
}

declare global {
	interface Window {
		turnstile?: TurnstileApi;
	}
}

let scriptPromise: Promise<void> | undefined;

const loadScript = (): Promise<void> => {
	if (window.turnstile) return Promise.resolve();
	scriptPromise ??= new Promise<void>((resolve, reject) => {
		const script = document.createElement("script");
		script.src = TURNSTILE_SCRIPT_URL;
		script.async = true;
		script.defer = true;
		script.addEventListener("load", () => resolve(), { once: true });
		script.addEventListener(
			"error",
			() => {
				scriptPromise = undefined;
				reject(new Error(FAILURE_MESSAGE));
			},
			{ once: true },
		);
		document.head.append(script);
	});
	return scriptPromise;
};

/**
 * Invisible Turnstile widget bound to a container. `execute` resolves a fresh
 * single-use token (redeemed by Supabase Auth) or `null` when the check is
 * disabled, so callers can pass the result straight through.
 */
export function useTurnstile(action: string) {
	const [container, setContainer] = createSignal<HTMLElement>();
	let widgetId: string | undefined;
	let rendered: Promise<string | undefined> | undefined;
	let resolveToken: ((token: string) => void) | undefined;
	let rejectToken: ((error: Error) => void) | undefined;
	let disposed = false;

	const failPending = () => {
		const reject = rejectToken;
		resolveToken = undefined;
		rejectToken = undefined;
		reject?.(new Error(FAILURE_MESSAGE));
	};

	createEffect(() => {
		const element = container();
		if (!element || !turnstileEnabled) return;

		onCleanup(() => {
			if (widgetId && window.turnstile) window.turnstile.remove(widgetId);
			widgetId = undefined;
			rendered = undefined;
		});

		rendered = loadScript()
			.then(() => {
				if (disposed || !window.turnstile) return undefined;
				widgetId = window.turnstile.render(element, {
					sitekey: turnstileSiteKey,
					action,
					execution: "execute",
					appearance: "interaction-only",
					theme: "auto",
					callback: (token) => {
						const resolve = resolveToken;
						resolveToken = undefined;
						rejectToken = undefined;
						resolve?.(token);
					},
					"error-callback": failPending,
					"expired-callback": failPending,
					"timeout-callback": failPending,
				});
				return widgetId;
			})
			.catch((error: unknown) => {
				failPending();
				throw error;
			});

		rendered.catch(() => {});
	});

	onCleanup(() => {
		disposed = true;
	});

	const execute = async (): Promise<string | null> => {
		if (!turnstileEnabled) return null;

		const id = await rendered;
		if (!id) throw new Error(FAILURE_MESSAGE);

		const token = await new Promise<string>((resolve, reject) => {
			resolveToken = resolve;
			rejectToken = reject;
			try {
				window.turnstile?.execute(id);
			} catch {
				failPending();
			}
		});
		window.turnstile?.reset(id);
		return token;
	};

	return { ref: setContainer, execute };
}
