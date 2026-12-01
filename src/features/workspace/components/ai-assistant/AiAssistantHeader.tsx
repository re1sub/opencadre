import { header, headerActions, headerTitle } from "../aiAssistantPanel.css";
import AiAssistantIconButton from "./AiAssistantIconButton";

interface AiAssistantHeaderProps {
	isMaximized: () => boolean;
	onNewChat: () => void;
	onRecentChats: () => void;
	onToggleMaximize: () => void;
	onClose: () => void;
}

const AiAssistantHeader = (props: AiAssistantHeaderProps) => {
	return (
		<div class={header}>
			<span class={headerTitle}>AI Assistant (beta)</span>
			<div class={headerActions}>
				<AiAssistantIconButton
					name="plus"
					ariaLabel="Start new chat"
					onClick={props.onNewChat}
				/>
				<AiAssistantIconButton
					name="rotate-ccw-clock"
					ariaLabel="Recent chats (coming soon)"
					onClick={props.onRecentChats}
					disabled
				/>
				<AiAssistantIconButton
					name={() => (props.isMaximized() ? "minimize" : "maximize")}
					ariaLabel={() => (props.isMaximized() ? "Restore size" : "Maximize")}
					onClick={props.onToggleMaximize}
				/>
				<AiAssistantIconButton
					name="x"
					ariaLabel="Close AI Assistant"
					onClick={props.onClose}
				/>
			</div>
		</div>
	);
};

export default AiAssistantHeader;
