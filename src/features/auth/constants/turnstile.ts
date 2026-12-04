import { featureFlags } from "#/utils/featureFlags";

export const TURNSTILE_SCRIPT_URL =
	"https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

// Invisible-mode widget for this project. Deployments can point at their own
// widget with VITE_TURNSTILE_SITE_KEY; VITE_ENABLE_CAPTCHA=false disables it.
const DEFAULT_SITE_KEY = "0x4AAAAAAGgA0-HiHv7f-qDl";

export const turnstileSiteKey =
	import.meta.env.VITE_TURNSTILE_SITE_KEY?.trim() || DEFAULT_SITE_KEY;

export const turnstileEnabled =
	featureFlags.captcha && turnstileSiteKey.length > 0;
