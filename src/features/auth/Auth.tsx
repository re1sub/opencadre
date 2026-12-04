import type WaCheckbox from "@awesome.me/webawesome/dist/components/checkbox/checkbox.js";
import { useNavigate, useSearchParams } from "@solidjs/router";
import { AuthApiError } from "@supabase/supabase-js";
import { createEffect, createSignal, Show } from "solid-js";
import { useAuth } from "#/features/auth/AuthContext";
import { useTurnstile } from "#/features/auth/hooks/useTurnstile";
import { logo } from "#/features/home/components/navbar.css";
import { consentCheckboxRow } from "#/features/legal/legal.css";
import { setPendingDisplayName } from "#/features/workspace/hooks/useProfile";
import { useTheme } from "#/theme/ThemeProvider";
import { APP_VERSION } from "#/utils/appVersion";
import { featureFlags } from "#/utils/featureFlags";
import { toStringOrNull } from "#/utils/misc";
import googleLogo from "#assets/img/google-logo.svg";
import {
	card,
	linkButton,
	linkButtonEnd,
	linkEnd,
	orRow,
	page,
	versionBadge,
} from "./auth.css";
import {
	forgotPasswordSchema,
	resetPasswordSchema,
	signInSchema,
	signUpSchema,
} from "./schemas";

type View = "signin" | "signup" | "forgot" | "reset" | "confirm";

const Auth = (props: { view?: "signin" | "signup" | "forgot" | "reset" }) => {
	const { theme, toggleTheme } = useTheme();
	const [searchParams] = useSearchParams();
	const navigate = useNavigate();
	const {
		user,
		loading,
		login,
		signInWithGoogle,
		signUp,
		sendPasswordReset,
		updatePassword,
	} = useAuth();

	const [view, setView] = createSignal<View>(
		props.view === "forgot"
			? "forgot"
			: props.view === "reset"
				? "reset"
				: props.view === "signup"
					? "signup"
					: "signin",
	);
	const [email, setEmail] = createSignal("");
	const [password, setPassword] = createSignal("");
	const [displayName, setDisplayName] = createSignal("");
	const [newPassword, setNewPassword] = createSignal("");
	const [error, setError] = createSignal<string | null>(null);
	const [pending, setPending] = createSignal(false);
	const [sent, setSent] = createSignal(false);
	const [consent, setConsent] = createSignal(false);
	const captcha = useTurnstile("auth");

	const inviteToken = () => {
		return toStringOrNull(searchParams.invite_token);
	};

	const consentValue = () => (featureFlags.legalPages ? consent() : true);

	createEffect(() => {
		if (user() && !loading() && view() !== "reset") {
			const t = inviteToken();
			if (t)
				navigate(`/accept-invite?token=${encodeURIComponent(t)}`, {
					replace: true,
				});
			else navigate("/workspace", { replace: true });
		}
	});

	const switchMode = (e: Event, next: "signin" | "signup") => {
		e.preventDefault();
		setError(null);
		const t = inviteToken();
		const query = t ? `?invite_token=${encodeURIComponent(t)}` : "";
		navigate(
			next === "signup" ? `/auth/signup${query}` : `/auth/signin${query}`,
			{
				replace: true,
			},
		);
	};

	const authenticate = async (
		email: string,
		password: string,
		action: "signin" | "signup",
		displayName?: string,
	) => {
		setError(null);
		setPending(true);

		try {
			const captchaToken = (await captcha.execute()) ?? undefined;
			if (action === "signup") {
				const created = await signUp(email, password, captchaToken);
				if (!created) {
					setView("confirm");
					return;
				}
				if (displayName?.trim()) setPendingDisplayName(displayName.trim());
			} else {
				await login(email, password, captchaToken);
			}
			const t = inviteToken();
			if (t) navigate(`/accept-invite?token=${encodeURIComponent(t)}`);
			else navigate("/workspace");
		} catch (authError: unknown) {
			if (
				authError instanceof AuthApiError &&
				authError.code === "invalid_credentials"
			) {
				setError("Email or password is incorrect.");
			} else if (
				authError instanceof AuthApiError &&
				authError.code === "captcha_failed"
			) {
				setError("Bot verification failed. Please try again.");
			} else if (authError instanceof Error) {
				setError(authError.message);
			} else {
				setError("An unexpected error occurred. Please try again.");
			}
		} finally {
			setPending(false);
		}
	};

	const handleSubmit = (event: SubmitEvent) => {
		event.preventDefault();
		setError(null);

		const schema = view() === "signup" ? signUpSchema : signInSchema;
		const result = schema.safeParse({
			email: email(),
			password: password(),
			...(view() === "signup"
				? { displayName: displayName(), consent: consentValue() }
				: {}),
		});
		if (!result.success) {
			setError(result.error.issues[0].message);
			return;
		}

		void authenticate(
			result.data.email,
			result.data.password,
			view() === "signup" ? "signup" : "signin",
			view() === "signup" ? displayName() : undefined,
		);
	};

	const handleLocalSignIn = () => {
		void authenticate("dev@opencadre.local", "dev-password-123", "signin");
	};

	const handleGoogleSignIn = () => {
		if (!featureFlags.googleSignIn) return;
		setError(null);
		setPending(true);

		const t = inviteToken();
		const redirectTo = t
			? `${window.location.origin}/accept-invite?token=${encodeURIComponent(t)}`
			: `${window.location.origin}/workspace`;
		signInWithGoogle(redirectTo)
			.catch((oauthError: unknown) => {
				setError(
					oauthError instanceof Error
						? oauthError.message
						: "An unexpected error occurred. Please try again.",
				);
			})
			.finally(() => setPending(false));
	};

	const handleForgotSubmit = (event: SubmitEvent) => {
		event.preventDefault();
		setError(null);

		const result = forgotPasswordSchema.safeParse({ email: email() });
		if (!result.success) {
			setError(result.error.issues[0].message);
			return;
		}

		setPending(true);

		captcha
			.execute()
			.then((captchaToken) =>
				sendPasswordReset(result.data.email, captchaToken ?? undefined),
			)
			.then(() => setSent(true))
			.catch((resetError: unknown) => {
				setError(
					resetError instanceof Error
						? resetError.message
						: "An unexpected error occurred. Please try again.",
				);
			})
			.finally(() => setPending(false));
	};

	const handleResetSubmit = (event: SubmitEvent) => {
		event.preventDefault();
		setError(null);

		const result = resetPasswordSchema.safeParse({
			password: newPassword(),
		});
		if (!result.success) {
			setError(result.error.issues[0].message);
			return;
		}

		setPending(true);

		updatePassword(result.data.password)
			.then(() => navigate("/workspace"))
			.catch((resetError: unknown) => {
				setError(
					resetError instanceof Error
						? resetError.message
						: "An unexpected error occurred. Please try again.",
				);
			})
			.finally(() => setPending(false));
	};

	const handleResend = () => {
		setError(null);
		setPending(true);

		setPendingDisplayName(displayName().trim() || null);
		captcha
			.execute()
			.then((captchaToken) =>
				signUp(email(), password(), captchaToken ?? undefined),
			)
			.catch((signUpError: unknown) => {
				setError(
					signUpError instanceof Error
						? signUpError.message
						: "An unexpected error occurred. Please try again.",
				);
			})
			.finally(() => setPending(false));
	};

	return (
		<main class={page}>
			<h1 class="wa-visually-hidden">Account</h1>
			<div ref={captcha.ref}></div>
			<Show when={view() === "reset"}>
				<div class={card}>
					<a href="/" class={logo} style={{ "align-self": "center" }}>
						opencadre
					</a>
					<h2 style={{ "font-size": "1.5rem" }}>Reset password</h2>
					<Show when={loading()}>
						<p>Checking your reset link...</p>
					</Show>
					<Show when={!loading() && user()}>
						<form onSubmit={handleResetSubmit} style={{ display: "contents" }}>
							<wa-input
								type="password"
								label="New password"
								password-toggle
								autocomplete="new-password"
								placeholder="Enter your new password"
								required
								minlength={6}
								value={newPassword()}
								onInput={(e) =>
									setNewPassword((e.currentTarget as HTMLInputElement).value)
								}
							></wa-input>
							<Show when={error()}>
								<p style={{ color: "var(--wa-color-danger)" }}>{error()}</p>
							</Show>
							<wa-button type="submit" variant="brand" disabled={pending()}>
								{pending() ? "Updating..." : "Update password"}
							</wa-button>
						</form>
					</Show>
					<Show when={!loading() && !user()}>
						<p>This reset link is invalid or has expired.</p>
						<a
							href="/auth/signin"
							style={{
								color: "var(--wa-color-brand)",
								"text-decoration": "underline",
							}}
						>
							Back to sign in
						</a>
					</Show>
				</div>
			</Show>
			<Show when={view() !== "reset" && !user() && !loading()}>
				<Show when={view() === "forgot"}>
					<form onSubmit={handleForgotSubmit} class={card}>
						<a href="/" class={logo} style={{ "align-self": "center" }}>
							opencadre
						</a>
						<h2 style={{ "font-size": "1.5rem" }}>Forgot password</h2>
						<Show when={!sent()}>
							<p
								style={{
									"font-size": "0.875rem",
									color: "var(--wa-color-text-quiet)",
								}}
							>
								Enter your email and we'll send you a link to reset your
								password.
							</p>
							<wa-input
								type="email"
								label="Email"
								autocomplete="email"
								placeholder="Enter your email"
								required
								value={email()}
								onInput={(e) =>
									setEmail((e.currentTarget as HTMLInputElement).value)
								}
							></wa-input>
							<Show when={error()}>
								<p style={{ color: "var(--wa-color-danger)" }}>{error()}</p>
							</Show>
							<wa-button type="submit" variant="brand" disabled={pending()}>
								{pending() ? "Sending..." : "Send reset link"}
							</wa-button>
						</Show>
						<Show when={sent()}>
							<p>
								If an account exists for {email()}, a password reset link is on
								its way.
							</p>
							<a
								href="/auth/signin"
								style={{
									color: "var(--wa-color-brand)",
									"text-decoration": "underline",
								}}
							>
								Back to sign in
							</a>
						</Show>
					</form>
				</Show>
				<Show when={view() === "confirm"}>
					<div class={card}>
						<a href="/" class={logo} style={{ "align-self": "center" }}>
							opencadre
						</a>
						<h2 style={{ "font-size": "1.5rem" }}>Check your email</h2>
						<p>
							We sent a confirmation link to <strong>{email()}</strong>. Click
							it to confirm your account, then sign in.
						</p>
						<Show when={error()}>
							<p style={{ color: "var(--wa-color-danger)" }}>{error()}</p>
						</Show>
						<wa-button
							type="button"
							variant="brand"
							disabled={pending()}
							onClick={handleResend}
						>
							{pending() ? "Resending..." : "Resend confirmation"}
						</wa-button>
						<span>
							<button
								type="button"
								onClick={(e) => {
									e.preventDefault();
									const t = inviteToken();
									const query = t
										? `?invite_token=${encodeURIComponent(t)}`
										: "";
									navigate(`/auth/signin${query}`);
								}}
								class={linkButton}
							>
								Back to sign in
							</button>
						</span>
					</div>
				</Show>
				<Show when={view() === "signin" || view() === "signup"}>
					<form onSubmit={handleSubmit} class={card}>
						<a href="/" class={logo} style={{ "align-self": "center" }}>
							opencadre
						</a>
						<Show when={inviteToken()}>
							<p
								style={{
									"text-align": "center",
									color: "var(--wa-color-text-quiet)",
									"font-size": "0.875rem",
									margin: "0",
								}}
							>
								You've been invited to a workspace. Please{" "}
								{view() === "signup" ? "create an account" : "sign in"} to
								accept the invite.
							</p>
						</Show>
						<h2 style={{ "font-size": "1.5rem" }}>
							{view() === "signup" ? "Create your account" : "Sign in"}
						</h2>
						<Show when={view() === "signup"}>
							<wa-input
								type="text"
								label="Name"
								autocomplete="name"
								placeholder="How should we call you?"
								required
								maxlength={50}
								value={displayName()}
								onInput={(e) =>
									setDisplayName((e.currentTarget as HTMLInputElement).value)
								}
							></wa-input>
						</Show>
						<wa-input
							type="email"
							label="Email"
							autocomplete="email"
							placeholder="Enter your email"
							required
							value={email()}
							onInput={(e) =>
								setEmail((e.currentTarget as HTMLInputElement).value)
							}
						></wa-input>

						<wa-input
							type="password"
							label="Password"
							password-toggle
							autocomplete={
								view() === "signup" ? "new-password" : "current-password"
							}
							placeholder="Enter your password"
							required
							minlength={6}
							value={password()}
							onInput={(e) =>
								setPassword((e.currentTarget as HTMLInputElement).value)
							}
						></wa-input>
						<Show when={error()}>
							<p style={{ color: "var(--wa-color-danger)" }}>{error()}</p>
						</Show>
						<Show when={view() === "signin"}>
							<a href="/auth/forgot-password" class={linkEnd}>
								Forgot password?
							</a>
						</Show>
						<Show when={view() === "signup" && featureFlags.legalPages}>
							<wa-checkbox
								checked={consent()}
								onChange={(e) =>
									setConsent((e.currentTarget as WaCheckbox).checked)
								}
								required
								class={consentCheckboxRow}
							>
								<span>
									I have read and agree to the{" "}
									<a
										href="/terms"
										target="_blank"
										rel="noopener noreferrer"
										class={linkButton}
									>
										Terms & Conditions
									</a>{" "}
									and{" "}
									<a
										href="/privacy"
										target="_blank"
										rel="noopener noreferrer"
										class={linkButton}
									>
										Privacy Policy.
									</a>
								</span>
							</wa-checkbox>
						</Show>
						<wa-button type="submit" variant="brand" disabled={pending()}>
							{pending()
								? view() === "signup"
									? "Creating account..."
									: "Signing in..."
								: view() === "signup"
									? "Create account"
									: "Sign in"}
						</wa-button>
						<Show when={import.meta.env.DEV}>
							<wa-button
								type="button"
								variant="warning"
								disabled={pending()}
								onClick={handleLocalSignIn}
								style={{ position: "fixed", bottom: "1rem", right: "1rem" }}
							>
								Sign in with dev account
							</wa-button>
						</Show>
						<Show when={featureFlags.googleSignIn}>
							<div class={orRow}>
								<wa-divider style={{ flex: 1 }}></wa-divider>
								<small style={{ color: "var(--wa-color-text-quiet)" }}>
									OR
								</small>
								<wa-divider style={{ flex: 1 }}></wa-divider>
							</div>
							<wa-button
								type="button"
								disabled={pending()}
								onClick={handleGoogleSignIn}
								appearance="outlined"
							>
								<wa-icon
									slot="start"
									library="custom"
									src={googleLogo}
									style={{ "font-size": "1.3rem" }}
								></wa-icon>
								Sign {view() === "signup" ? "up" : "in"} with Google
							</wa-button>
						</Show>
						{/*<wa-button disabled={true}>
							Sign {view() === "signup" ? "up" : "in"} with Microsoft
						</wa-button>*/}
						<wa-divider style={{ "--spacing": "0.2rem" }}></wa-divider>
						<span>
							{view() === "signin"
								? "Don't have an account? "
								: "Already have an account? "}
							<button
								type="button"
								onClick={(e) =>
									switchMode(e, view() === "signin" ? "signup" : "signin")
								}
								class={linkButtonEnd}
							>
								{view() === "signin" ? "Sign up" : "Sign in"}
							</button>
						</span>
					</form>
				</Show>
			</Show>
			<wa-button
				variant="neutral"
				appearance="plain"
				onClick={toggleTheme}
				aria-label="Toggle theme"
				style={{
					"font-size": "1.5rem",
					position: "fixed",
					top: "0",
					right: "1rem",
				}}
			>
				<wa-icon
					name={theme() === "dark" ? "sun" : "moon"}
					label="Toggle theme"
				></wa-icon>
			</wa-button>
			<small class={versionBadge}>v{APP_VERSION}</small>
		</main>
	);
};

export default Auth;
