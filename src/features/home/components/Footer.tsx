import { For, Show } from "solid-js";
import { featureFlags } from "#/utils/featureFlags";
import logoSvg from "#assets/img/brand/logo.svg";
import { legalLinks } from "../constants";
import {
	body,
	columnGroup,
	columnLinks,
	footer,
	link,
	logo,
} from "./footer.css";

const resourceLinks = [
	{ label: "GitHub", href: "https://github.com/re1sub/opencadre" },
	{
		label: "Releases",
		href: "https://github.com/re1sub/opencadre/releases",
	},
	{
		label: "Report an issue",
		href: "https://github.com/re1sub/opencadre/issues",
	},
];

const Footer = () => {
	return (
		<footer class={footer}>
			<div class={body}>
				<a href="/" class={logo}>
					<img src={logoSvg} alt="OpenCadre" width="40px" height="40px" />
					opencadre
				</a>
				<div class={columnGroup}>
					<Show when={featureFlags.legalPages}>
						<>
							<div class={columnLinks}>
								<h4>Legal</h4>
								<For each={legalLinks}>
									{(item) => (
										<a class={link} href={item.href}>
											{item.label}
										</a>
									)}
								</For>
							</div>
						</>
					</Show>
					<div>
						<h4>Resources</h4>
						<div class={columnLinks}>
							<For each={resourceLinks}>
								{(item) => (
									<a class={link} href={item.href}>
										{item.label}
									</a>
								)}
							</For>
						</div>
					</div>
				</div>
			</div>
		</footer>
	);
};

export default Footer;
