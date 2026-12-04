import { Motion } from "solid-motionone";
import demo from "#assets/img/home/desktop.png";
import { SECTION_IDS } from "../constants";
import { hero, screenshot, screenshotImage, title } from "./hero.css";

const Hero = () => {
	return (
		<section class={hero} id={SECTION_IDS.home}>
			<Motion.div
				initial={{ opacity: 0, y: 20 }}
				animate={{ opacity: 1, y: 0 }}
				transition={{ duration: 0.7 }}
			>
				<h1 class={title}>
					Boards, notes, and tasks. Organized.
					<br />
					Real-time, collaborative, and{" "}
					<wa-icon
						name="sparkles"
						style={{ color: "var(--wa-color-brand)" }}
					></wa-icon>
					AI-powered. Free.
				</h1>
				<div class={screenshot}>
					<img
						src={demo}
						alt="OpenCadre board editor"
						class={screenshotImage}
					/>
				</div>
			</Motion.div>
		</section>
	);
};

export default Hero;
