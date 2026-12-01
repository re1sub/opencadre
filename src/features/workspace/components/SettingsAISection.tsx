import { useAiSettings } from "#/features/ai/hooks/useAiSettings";
import {
	dialogBody,
	settingsRowWithGap,
	settingsSection,
	settingsSectionTitle,
} from "./workspace.css";

const SettingsAISection = () => {
	const { includeContext, setIncludeContext } = useAiSettings();

	return (
		<div class={dialogBody}>
			<h3 class={settingsSectionTitle}>Assistant</h3>
			<wa-divider style={{ "--spacing": "0" }}></wa-divider>
			<div class={settingsSection}>
				<div class={settingsRowWithGap}>
					<div>
						Include workspace context
						<small
							style={{
								display: "block",
								color: "var(--wa-color-text-quiet)",
							}}
						>
							Sends decrypted page titles and content from this workspace with
							each request.
						</small>
					</div>
					<wa-switch
						checked={includeContext()}
						aria-label="Include workspace context"
						onChange={(e) =>
							setIncludeContext(
								Boolean((e.currentTarget as HTMLInputElement).checked),
							)
						}
					></wa-switch>
				</div>
			</div>
		</div>
	);
};

export default SettingsAISection;
