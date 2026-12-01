import { copyButton } from "../aiAssistantPanel.css";

interface AiAssistantCopyButtonProps {
	value: string;
	copyLabel: string;
	successLabel: string;
}

const AiAssistantCopyButton = (props: AiAssistantCopyButtonProps) => {
	return (
		<wa-copy-button
			class={copyButton}
			value={props.value}
			attr:copy-label={props.copyLabel}
			attr:success-label={props.successLabel}
			attr:error-label="Copy failed"
			attr:feedback-duration={1500}
			on:wa-after-hide={(e: Event) => e.stopPropagation()}
		></wa-copy-button>
	);
};

export default AiAssistantCopyButton;
