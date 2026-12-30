import { TelegramIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Github, Linkedin, Mail } from "lucide-react";
import { cloneElement } from "react";
import type { SocialIcon as SocialIconName } from "#/lib/site";

const ICONS: Record<
	SocialIconName,
	React.ReactElement<{ className?: string }>
> = {
	github: <Github aria-hidden="true" />,
	linkedin: <Linkedin aria-hidden="true" />,
	telegram: <HugeiconsIcon aria-hidden="true" icon={TelegramIcon} />,
	mail: <Mail aria-hidden="true" />,
};

export default function SocialIcon({
	name,
	className,
}: {
	name: SocialIconName;
	className?: string;
}) {
	return cloneElement(ICONS[name], { className });
}
