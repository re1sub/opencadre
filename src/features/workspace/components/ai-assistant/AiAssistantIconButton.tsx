interface AiAssistantIconButtonProps {
	ariaLabel: string | (() => string);
	name: string | (() => string);
	title?: string | (() => string);
	disabled?: boolean;
	size?: "s" | "m" | "l";
	class?: string;
	onClick?: (event: MouseEvent) => void;
}

const AiAssistantIconButton = (props: AiAssistantIconButtonProps) => {
	const ariaLabel = () =>
		typeof props.ariaLabel === "function" ? props.ariaLabel() : props.ariaLabel;
	const name = () =>
		typeof props.name === "function" ? props.name() : props.name;
	const title = () =>
		typeof props.title === "function"
			? props.title()
			: (props.title ?? ariaLabel());

	return (
		<wa-button
			type="button"
			appearance="plain"
			variant="neutral"
			size={props.size}
			class={props.class}
			aria-label={ariaLabel()}
			title={title()}
			disabled={props.disabled}
			onClick={props.onClick}
		>
			<wa-icon name={name()} label={ariaLabel()}></wa-icon>
		</wa-button>
	);
};

export default AiAssistantIconButton;
