/**
 * Single source of truth for public-facing identity, contact details, and links.
 * Keep this consistent across SEO metadata, navigation, hero, contact, and footer.
 */
export const site = {
	name: "Vert San",
	shortName: "Vert",
	title: "Vert San — Software Engineer",
	role: "Software Engineer",
	description:
		"Vert San is a software engineer building fast, accessible, and scalable web and mobile applications with modern architecture and thoughtful UX.",
	url: "https://vertsan.netlify.app",
	ogImage: "https://vertsan.netlify.app/og-image.png",
	locale: "en_US",
	email: "hello@vertsan.com",
	availability: "Available for freelance and full-time opportunities",
	socials: [
		{
			label: "GitHub",
			href: "https://github.com/vertsan",
			icon: "github" as const,
		},
		{
			label: "LinkedIn",
			href: "https://linkedin.com/in/vertsan",
			icon: "linkedin" as const,
		},
		{
			label: "Telegram",
			href: "https://t.me/vertsan",
			icon: "telegram" as const,
		},
		{
			label: "Email",
			href: "mailto:hello@vertsan.com",
			icon: "mail" as const,
		},
	],
} as const;

export type SocialIcon = (typeof site.socials)[number]["icon"];

export const canonicalUrl = (path = "/"): string =>
	new URL(path, site.url).toString();
