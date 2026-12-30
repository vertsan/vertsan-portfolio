import { Link } from "@tanstack/react-router";
import SocialIcon from "#/components/SocialIcon";
import { Button } from "#/components/ui/button";
import { Separator } from "#/components/ui/separator";
import { site } from "#/lib/site";

const year = new Date().getFullYear();

const footerLinks = [
	{ to: "/" as const, label: "Home" },
	{ to: "/about" as const, label: "About" },
	{ to: "/projects" as const, label: "Projects" },
	{ to: "/services" as const, label: "Services" },
	{ to: "/certificates" as const, label: "Certificates" },
	{ to: "/request-project" as const, label: "Request a project" },
];

export default function Footer() {
	return (
		<footer className="border-t border-border/50 bg-background">
			<div className="mx-auto w-full max-w-6xl px-5 sm:px-6">
				<div className="grid gap-10 py-10 md:grid-cols-[1fr_auto] md:items-start md:gap-12 md:py-12">
					<div className="space-y-4">
						<Link
							to="/"
							className="inline-flex text-lg font-semibold tracking-tight text-foreground"
							aria-label="Vert home"
						>
							Vert<span className="text-primary">.</span>
						</Link>
						<p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
							Software engineer building accessible, performant web experiences
							with care.
						</p>
						<div className="flex items-center gap-2">
							{site.socials.map(({ href, label, icon }) => (
								<Button
									key={label}
									variant="outline"
									size="icon"
									asChild
									className="size-9 rounded-full border-border/70 bg-transparent text-muted-foreground hover:text-foreground"
								>
									<a
										href={href}
										target={href.startsWith("http") ? "_blank" : undefined}
										rel={
											href.startsWith("http")
												? "noopener noreferrer"
												: undefined
										}
										aria-label={label}
										title={label}
									>
										<SocialIcon name={icon} className="size-4" />
									</a>
								</Button>
							))}
						</div>
					</div>

					<nav
						aria-label="Footer navigation"
						className="grid grid-cols-2 gap-x-8 gap-y-3 sm:grid-cols-3 md:justify-items-end"
					>
						{footerLinks.map((link) => (
							<Link
								key={link.label}
								to={link.to}
								className="text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background rounded-sm"
							>
								{link.label}
							</Link>
						))}
					</nav>
				</div>

				<Separator className="bg-border/50" />

				<div className="flex flex-col gap-3 py-5 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
					<p>&copy; {year} Vert San. All rights reserved.</p>
					<div className="flex items-center gap-4">
						<Link
							to="/visitors"
							className="transition-colors hover:text-foreground rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
						>
							Visitors
						</Link>
						<span className="text-border" aria-hidden="true">
							|
						</span>
						<span>Phnom Penh, Cambodia</span>
					</div>
				</div>
			</div>
		</footer>
	);
}
