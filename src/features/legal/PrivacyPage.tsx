import type { JSX } from "solid-js";
import Footer from "#/features/home/components/Footer";
import Navbar from "#/features/home/components/Navbar";
import {
	lastUpdated,
	legalContent,
	link,
	list,
	listItem,
	page,
	paragraph,
	section,
	sectionTitle,
	title,
} from "./legal.css";

interface SectionProps {
	id: string;
	heading: string;
	level?: 2 | 3;
	children?: JSX.Element;
}

const SectionCopyButton = (props: { id: string }) => (
	<wa-copy-button
		value={`${window.location.origin}/privacy#${props.id}`}
		copy-label="Copy link"
	>
		<wa-icon slot="copy-icon" name="link" variant="regular"></wa-icon>
	</wa-copy-button>
);

const PolicySection = (props: SectionProps) => (
	<section class={props.level === 3 ? undefined : section} id={props.id}>
		{props.level === 3 ? (
			<h3 class={sectionTitle}>
				{props.heading}
				<SectionCopyButton id={props.id} />
			</h3>
		) : (
			<h2 class={sectionTitle}>
				{props.heading}
				<SectionCopyButton id={props.id} />
			</h2>
		)}
		{props.children}
	</section>
);

const PrivacyPage = () => (
	<>
		<Navbar />
		<main class={`${page} ${legalContent}`}>
			<h1 class={title}>Privacy Policy</h1>

			<PolicySection id="introduction" heading="1. Introduction">
				<p class={paragraph}>
					OpenCadre ("we", "us", "our") is committed to protecting your personal
					data and respecting your privacy in accordance with the European
					Regulation on the Protection of Personal Data (RGPD/GDPR, Regulation
					EU 2016/679) and applicable French data protection laws.
				</p>
				<p class={paragraph}>
					This Privacy Policy explains how we collect, use, store, and share
					your personal data when you use our application and services
					("Service"). Please read it carefully.
				</p>
				<p class={paragraph}>
					OpenCadre is currently an individual, non-commercial student project.
					A separate{" "}
					<a href="/terms" class={link}>
						Terms & Conditions
					</a>{" "}
					page identifies the site's host in accordance with French law (LCEN).
					This Privacy Policy governs data protection specifically; the Legal
					Notice covers publisher and hosting identification.
				</p>
			</PolicySection>

			<PolicySection id="data-controller" heading="2. Data Controller">
				<p class={paragraph}>
					The data controller responsible for processing your personal data is
					the individual operating OpenCadre. As a non-professional, individual
					project, full identity details are not published on this page but are
					held by our hosting provider and can be disclosed to competent
					authorities upon lawful request, in accordance with LCEN article
					6-III-1. You can reach the data controller directly at:
				</p>
				<p class={paragraph}>
					<strong>OpenCadre</strong>
					<br />
					<a href="mailto:re1sub@proton.me" class={link}>
						re1sub@proton.me
					</a>
				</p>
			</PolicySection>

			<PolicySection id="data-we-collect" heading="3. Data We Collect">
				<p class={paragraph}>
					We collect the following categories of personal data:
				</p>

				<PolicySection id="account-data" heading="3.1 Account Data" level={3}>
					<ul class={list}>
						<li class={listItem}>Email address</li>
						<li class={listItem}>Display name</li>
						<li class={listItem}>Avatar image (if provided)</li>
						<li class={listItem}>Encrypted password</li>
						<li class={listItem}>
							Google account information (email, display name, avatar) when you
							choose Google Sign-In
						</li>
					</ul>
				</PolicySection>

				<PolicySection id="content-data" heading="3.2 Content Data" level={3}>
					<ul class={list}>
						<li class={listItem}>Pages, documents, and notes you create</li>
						<li class={listItem}>Kanban board cards and columns</li>
						<li class={listItem}>Table data</li>
						<li class={listItem}>Comments and reactions</li>
						<li class={listItem}>Collaborative editing state</li>
					</ul>
				</PolicySection>

				<PolicySection id="usage-data" heading="3.3 Usage Data" level={3}>
					<ul class={list}>
						<li class={listItem}>
							Activity logs (actions you perform in the application)
						</li>
						<li class={listItem}>Workspace membership information</li>
					</ul>
				</PolicySection>

				<PolicySection
					id="ai-feature-data"
					heading="3.4 AI Feature Data"
					level={3}
				>
					<ul class={list}>
						<li class={listItem}>
							Prompts and responses generated through the AI assistant feature
						</li>
						<li class={listItem}>
							Page or card content submitted for AI processing
						</li>
					</ul>
				</PolicySection>

				<PolicySection
					id="technical-data"
					heading="3.5 Technical Data"
					level={3}
				>
					<ul class={list}>
						<li class={listItem}>
							Session tokens (stored locally in your browser)
						</li>
						<li class={listItem}>
							Theme, layout preferences and recent pages (stored locally in your
							browser)
						</li>
						<li class={listItem}>
							Bot protection signals collected by Cloudflare Turnstile when you
							sign in, sign up, or request a password reset
						</li>
					</ul>
				</PolicySection>
			</PolicySection>

			<PolicySection
				id="purposes-and-legal-basis"
				heading="4. Purposes and Legal Basis for Processing"
			>
				<p class={paragraph}>
					We process your personal data for the following purposes and legal
					bases:
				</p>
				<ul class={list}>
					<li class={listItem}>
						<strong>Account management and authentication</strong> (Art. 6(1)(b)
						RGPD): Processing is necessary for the performance of the contract
						between you and us for the provision of the Service.
					</li>
					<li class={listItem}>
						<strong>Service provision and collaboration</strong> (Art. 6(1)(b)
						RGPD): Storing and displaying your content, enabling collaboration
						with workspace members.
					</li>
					<li class={listItem}>
						<strong>AI features</strong> (Art. 6(1)(a) RGPD): When you use the
						AI assistant, your content is processed by a third-party AI service.
						This requires your explicit action (initiating the AI request) and
						you may decline without losing access to core, non-AI features of
						the Service.
					</li>
					<li class={listItem}>
						<strong>Usage data</strong> (Art. 6(1)(f) RGPD): We keep activity
						logs inside a workspace for the page activity feed, workspace audit,
						and to maintain and improve the Service. Recent pages stay in your
						browser and are not sent to us. We consider this a proportionate,
						minimal-impact use of data limited to functionality you directly
						benefit from, rather than external tracking or profiling, which is
						why we rely on legitimate interest rather than consent for this
						specific processing.
					</li>
					<li class={listItem}>
						<strong>Bot protection</strong> (Art. 6(1)(f) RGPD): The sign-in,
						sign-up, and password reset forms are protected by Cloudflare
						Turnstile, which evaluates a few technical signals to tell visitors
						from automated traffic. We rely on our legitimate interest in
						keeping authentication available and abuse-free (Recital 49 RGPD),
						and the signals are not used to identify, profile, or target you.
					</li>
					<li class={listItem}>
						<strong>Legal obligations</strong> (Art. 6(1)(c) RGPD): Retaining
						certain data as required by applicable law.
					</li>
				</ul>
			</PolicySection>

			<PolicySection
				id="third-party-data-sharing"
				heading="5. Third-Party Data Sharing"
			>
				<p class={paragraph}>
					We share your data with the following third-party processors:
				</p>
				<ul class={list}>
					<li class={listItem}>
						<strong>Supabase</strong> (database hosting, authentication,
						real-time synchronization): Your account data, content, and usage
						data are stored on Supabase infrastructure, which may involve
						processing outside the European Economic Area (EEA). See{" "}
						<a
							href="https://supabase.com/privacy"
							class={link}
							target="_blank"
							rel="noopener noreferrer"
						>
							Supabase Privacy Policy
						</a>
						.
					</li>
					<li class={listItem}>
						<strong>Google</strong> (optional sign-in): When you choose Google
						Sign-In, Google authenticates you and shares your email address,
						display name, and avatar with Supabase Auth. See{" "}
						<a
							href="https://policies.google.com/privacy"
							class={link}
							target="_blank"
							rel="noopener noreferrer"
						>
							Google Privacy Policy
						</a>
						.
					</li>
					<li class={listItem}>
						<strong>OpenRouter / OpenAI</strong> (AI processing): When you use
						the AI assistant feature, your prompts and relevant page content are
						sent to OpenRouter, which routes them to OpenAI models. This data is
						processed to generate AI responses and may involve processing
						outside the EEA, including in the United States. See{" "}
						<a
							href="https://openrouter.ai/privacy"
							class={link}
							target="_blank"
							rel="noopener noreferrer"
						>
							OpenRouter Privacy Policy
						</a>
						.
					</li>
					<li class={listItem}>
						<strong>SMTP email provider</strong> (transactional emails): Email
						addresses are used to send workspace invitation emails.
					</li>
					<li class={listItem}>
						<strong>Cloudflare</strong> (hosting and content delivery): The
						application's frontend is served through Cloudflare's
						infrastructure. See the{" "}
						<a href="/terms" class={link}>
							Terms & Conditions
						</a>{" "}
						page for host identification details.
					</li>
					<li class={listItem}>
						<strong>Cloudflare Turnstile</strong> (bot protection): When you
						submit the sign-in, sign-up, or password reset form, Cloudflare
						processes your IP address, TLS fingerprint, User-Agent, and the
						sitekey with its origin to distinguish visitors from bots.
						Cloudflare acts as our processor for that check, and as an
						independent controller when it uses those signals to improve its own
						bot detection. We reference the{" "}
						<a
							href="https://www.cloudflare.com/turnstile-privacy-policy"
							class={link}
							target="_blank"
							rel="noopener noreferrer"
						>
							Turnstile Privacy Addendum
						</a>
						, which describes that processing and the absence of a stated
						retention period. The widget does not read your form entries.
					</li>
				</ul>
				<p class={paragraph}>
					We do not sell your personal data to third parties. We do not use
					analytics or tracking services such as Google Analytics, Meta Pixel,
					or similar tools.
				</p>
			</PolicySection>

			<PolicySection id="data-retention" heading="6. Data Retention">
				<p class={paragraph}>
					We retain your personal data for the following periods:
				</p>
				<ul class={list}>
					<li class={listItem}>
						<strong>Account data</strong>: Deleted immediately when you delete
						your account.
					</li>
					<li class={listItem}>
						<strong>Content data</strong>: Retained as long as your account is
						active. Deleted when you delete content or your account.
					</li>
					<li class={listItem}>
						<strong>Activity logs</strong>: Automatically deleted after 90 days.
					</li>
					<li class={listItem}>
						<strong>Security events</strong>: Automatically deleted after 365
						days.
					</li>
					<li class={listItem}>
						<strong>AI request history</strong>: Automatically deleted after 30
						days.
					</li>
					<li class={listItem}>
						<strong>Notifications</strong>: Automatically deleted after 90 days.
					</li>
					<li class={listItem}>
						<strong>Device link requests</strong>: Automatically deleted when
						they expire.
					</li>
				</ul>
			</PolicySection>

			<PolicySection
				id="your-rights-under-rgpd"
				heading="7. Your Rights Under RGPD"
			>
				<p class={paragraph}>
					In accordance with the RGPD, you have the following rights:
				</p>
				<ul class={list}>
					<li class={listItem}>
						<strong>Right of access</strong> (Art. 15): Obtain confirmation of
						whether we process your data and receive a copy of it.
					</li>
					<li class={listItem}>
						<strong>Right to rectification</strong> (Art. 16): Request
						correction of inaccurate personal data.
					</li>
					<li class={listItem}>
						<strong>Right to erasure</strong> (Art. 17): Request deletion of
						your personal data ("right to be forgotten").
					</li>
					<li class={listItem}>
						<strong>Right to data portability</strong> (Art. 20): Receive your
						personal data in a structured, commonly used, machine-readable
						format.
					</li>
					<li class={listItem}>
						<strong>Right to restriction of processing</strong> (Art. 18):
						Request restriction of processing in certain circumstances.
					</li>
					<li class={listItem}>
						<strong>Right to object</strong> (Art. 21): Object to processing
						based on legitimate interests, including the usage data described in
						Section 4.
					</li>
					<li class={listItem}>
						<strong>Right to withdraw consent</strong> (Art. 7(3)): Withdraw
						consent at any time without affecting the lawfulness of processing
						based on consent before its withdrawal.
					</li>
				</ul>
				<p class={paragraph}>
					To exercise these rights, you can use the settings in your account or
					contact us at{" "}
					<a href="mailto:re1sub@proton.me" class={link}>
						re1sub@proton.me
					</a>
					. You also have the right to lodge a complaint with the Commission
					Nationale de l'Informatique et des Libertes (CNIL) at{" "}
					<a
						href="https://www.cnil.fr"
						class={link}
						target="_blank"
						rel="noopener noreferrer"
					>
						www.cnil.fr
					</a>
					, or to seek a judicial remedy before the competent courts (Art. 79
					RGPD), independently of any complaint lodged with the CNIL.
				</p>
			</PolicySection>

			<PolicySection id="data-security" heading="8. Data Security">
				<p class={paragraph}>
					We implement appropriate technical and organizational measures to
					protect your personal data, including:
				</p>
				<ul class={list}>
					<li class={listItem}>TLS encryption for all data in transit</li>
					<li class={listItem}>Password hashing with bcrypt</li>
					<li class={listItem}>
						Row-level security policies restricting data access
					</li>
					<li class={listItem}>
						Session management with refresh token rotation
					</li>
					<li class={listItem}>
						End-to-end encryption of workspace content: content is encrypted in
						your browser with a workspace key that the server never sees
					</li>
				</ul>
			</PolicySection>

			<PolicySection
				id="cookies-and-local-storage"
				heading="9. Cookies and Local Storage"
			>
				<p class={paragraph}>
					OpenCadre uses <strong>localStorage</strong> in your browser to store:
				</p>
				<ul class={list}>
					<li class={listItem}>Authentication session tokens</li>
					<li class={listItem}>Theme preference</li>
					<li class={listItem}>
						Interface layout preferences (e.g., sidebar width)
					</li>
					<li class={listItem}>
						Recent pages (page IDs you visited, kept per workspace)
					</li>
				</ul>
				<p class={paragraph}>
					The Cloudflare Turnstile widget on the authentication forms is a
					bot-protection check that normally shows nothing to the visitor. It is
					not used for analytics, profiling, or advertising, and it does not
					read your form entries. Cloudflare processes limited technical signals
					(IP address, TLS fingerprint, User-Agent, sitekey, and origin) solely
					to tell visitors from bots, which is strictly necessary for the
					security of the authentication mechanism. We do not use tracking
					cookies or third-party analytics cookies, so no cookie consent banner
					is required under the ePrivacy Directive.
				</p>
			</PolicySection>

			<PolicySection
				id="international-data-transfers"
				heading="10. International Data Transfers"
			>
				<p class={paragraph}>
					Your data may be processed on servers located outside the European
					Economic Area (EEA). Our AI processing provider, OpenRouter, may route
					requests to infrastructure located in the United States. Our hosting
					provider, Supabase, and our content delivery provider, Cloudflare, may
					also process data outside the EEA depending on infrastructure region.
					Cloudflare Turnstile is not compatible with Cloudflare's regional data
					localization, so bot-protection signals may be processed outside the
					EEA. These transfers are subject to appropriate safeguards, including
					the EU-U.S. Data Privacy Framework and Standard Contractual Clauses
					(SCCs) where applicable, as provided by each processor. If you use
					Google Sign-In, Google also processes authentication data outside the
					EEA under its own safeguards.
				</p>
			</PolicySection>

			<PolicySection id="minors" heading="11. Minors">
				<p class={paragraph}>
					The Service is not directed at children under 15 years of age. In
					accordance with Article 8 RGPD and French law, individuals under 15
					must obtain parental or guardian consent before creating an account.
					We do not knowingly collect personal data from children under 15
					without such consent. If you believe a child has provided us with
					personal data without appropriate consent, please contact us so we can
					delete it.
				</p>
			</PolicySection>

			<PolicySection
				id="data-protection-officer"
				heading="12. Data Protection Officer"
			>
				<p class={paragraph}>
					As a small-scale, individually operated service, OpenCadre has not
					appointed a Data Protection Officer, as this is not required under
					Article 37 RGPD at our current scale. For any data protection question
					or request, please contact us directly using the details in Section 2
					or Section 13.
				</p>
			</PolicySection>

			<PolicySection
				id="changes-to-this-policy"
				heading="13. Changes to This Policy"
			>
				<p class={paragraph}>
					We may update this Privacy Policy from time to time. We will notify
					you of any material changes by posting the new policy on this page and
					updating the "Last updated" date.
				</p>
			</PolicySection>

			<PolicySection id="contact" heading="14. Contact">
				<p class={paragraph}>
					For any questions about this Privacy Policy or to exercise your
					rights, please contact us at:{" "}
					<a href="mailto:re1sub@proton.me" class={link}>
						re1sub@proton.me
					</a>
				</p>
			</PolicySection>
			<p class={lastUpdated}>Last updated: December 15, 2026</p>
		</main>
		<Footer />
	</>
);

export default PrivacyPage;
