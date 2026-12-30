import { TanStackDevtools } from "@tanstack/react-devtools";
import {
	createRootRoute,
	HeadContent,
	Link,
	Scripts,
	useLocation,
} from "@tanstack/react-router";
import { TanStackRouterDevtoolsPanel } from "@tanstack/react-router-devtools";
import { lazy, Suspense } from "react";
import { canonicalUrl, site } from "#/lib/site";
import Footer from "../components/Footer";
import Header from "../components/Header";
import RouteProgress from "../components/RouteProgress";
import ScrollReveal from "../components/ScrollReveal";
import ScrollToTop from "../components/ScrollToTop";
import { Spinner } from "../components/ui/spinner";
import appCss from "../styles.css?url";

const ChatbotWidget = lazy(() => import("#/components/chatbot/ChatbotWidget"));
const ChristmasSnowOverlay = lazy(
	() => import("#/components/ChristmasSnowOverlay"),
);

const THEME_INIT_SCRIPT = `(function(){try{var stored=window.localStorage.getItem('theme');var mode=(stored==='light'||stored==='dark'||stored==='auto')?stored:'auto';var prefersDark=window.matchMedia('(prefers-color-scheme: dark)').matches;var resolved=mode==='auto'?(prefersDark?'dark':'light'):mode;var root=document.documentElement;root.classList.remove('light','dark');root.classList.add(resolved);if(mode==='auto'){root.removeAttribute('data-theme')}else{root.setAttribute('data-theme',mode)}root.style.colorScheme=resolved;}catch(e){}})();`;

export const Route = createRootRoute({
	head: () => ({
		meta: [
			{
				charSet: "utf-8",
			},
			{
				name: "viewport",
				content: "width=device-width, initial-scale=1, viewport-fit=cover",
			},
			{
				name: "theme-color",
				content: "#ffffff",
				media: "(prefers-color-scheme: light)",
			},
			{
				name: "theme-color",
				content: "#0e0e0e",
				media: "(prefers-color-scheme: dark)",
			},
			{
				name: "color-scheme",
				content: "light dark",
			},
			{
				name: "google-site-verification",
				content: "ysOW2503SgfmufIhlZ3WVrF7TONcyLm3mwwDjquUS4s",
			},
			{
				title: site.title,
			},
			{
				name: "description",
				content: site.description,
			},
			{
				name: "author",
				content: site.name,
			},
			{
				rel: "canonical",
				href: canonicalUrl(),
			},
			{
				property: "og:title",
				content: site.title,
			},
			{
				property: "og:description",
				content: site.description,
			},
			{
				property: "og:image",
				content: site.ogImage,
			},
			{
				property: "og:image:alt",
				content: `${site.name} — ${site.role}`,
			},
			{
				property: "og:image:width",
				content: "1200",
			},
			{
				property: "og:image:height",
				content: "630",
			},
			{
				property: "og:url",
				content: canonicalUrl(),
			},
			{
				property: "og:type",
				content: "website",
			},
			{
				property: "og:locale",
				content: site.locale,
			},
			{
				name: "twitter:card",
				content: "summary_large_image",
			},
			{
				name: "twitter:title",
				content: site.title,
			},
			{
				name: "twitter:description",
				content: site.description,
			},
			{
				name: "twitter:image",
				content: site.ogImage,
			},
			{
				property: "twitter:image:width",
				content: "1200",
			},
			{
				property: "twitter:image:height",
				content: "630",
			},
		],
		links: [
			{
				rel: "icon",
				type: "image/x-icon",
				href: "/vert.ico",
			},
			{
				rel: "stylesheet",
				href: appCss,
			},
			{
				rel: "preconnect",
				href: "https://fonts.googleapis.com",
			},
			{
				rel: "preconnect",
				href: "https://fonts.gstatic.com",
				crossOrigin: "anonymous",
			},
			{
				rel: "stylesheet",
				href: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Maven+Pro:wght@400..900&display=swap",
			},
		],
	}),
	shellComponent: RootDocument,
	pendingComponent: () => (
		<div
			className="flex min-h-[60vh] items-center justify-center"
			aria-busy="true"
			aria-live="polite"
		>
			<div className="flex flex-col items-center gap-3 text-muted-foreground">
				<Spinner className="size-6" />
				<p className="text-sm">Loading…</p>
			</div>
		</div>
	),
	notFoundComponent: () => (
		<div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-4 text-center sm:px-6">
			<p className="text-sm font-medium uppercase tracking-[0.18em] text-muted-foreground">
				Error 404
			</p>
			<h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
				Page not found
			</h1>
			<p className="max-w-md text-base text-muted-foreground">
				The page you’re looking for doesn’t exist or has been moved.
			</p>
			<Link
				to="/"
				className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
			>
				Back to home
			</Link>
		</div>
	),
	errorComponent: () => (
		<div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-4 text-center sm:px-6">
			<p className="text-sm font-medium uppercase tracking-[0.18em] text-muted-foreground">
				Something went wrong
			</p>
			<h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
				Unexpected error
			</h1>
			<p className="max-w-md text-base text-muted-foreground">
				Please refresh the page, or head back home if the problem continues.
			</p>
			<Link
				to="/"
				className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
			>
				Back to home
			</Link>
		</div>
	),
});

const STRUCTURED_DATA = {
	"@context": "https://schema.org",
	"@type": "Person",
	name: site.name,
	jobTitle: site.role,
	description: site.description,
	url: site.url,
	email: `mailto:${site.email}`,
	sameAs: site.socials
		.filter((social) => social.href.startsWith("http"))
		.map((social) => social.href),
};

function RootDocument({ children }: { children: React.ReactNode }) {
	const loc = useLocation();
	const isAdmin =
		loc.pathname.startsWith("/admin") || loc.pathname === "/login";

	return (
		<html lang="en" suppressHydrationWarning>
			<head>
				{/* biome-ignore lint/security/noDangerouslySetInnerHtml: static inline theme bootstrap */}
				<script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
				<script
					type="application/ld+json"
					// biome-ignore lint/security/noDangerouslySetInnerHtml: static JSON-LD from site config
					dangerouslySetInnerHTML={{
						__html: JSON.stringify(STRUCTURED_DATA),
					}}
				/>
				<HeadContent />
			</head>
			<body className="font-sans antialiased [overflow-wrap:anywhere] selection:bg-primary/20">
				<a
					href="#main-content"
					className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground focus:shadow-lg"
				>
					Skip to content
				</a>
				<ScrollReveal />
				<RouteProgress />
				{!isAdmin ? (
					<div className="flex min-h-screen flex-col overflow-x-clip bg-background pb-[env(safe-area-inset-bottom)]">
						<Header />
						<main
							id="main-content"
							tabIndex={-1}
							className="flex-1 outline-none"
						>
							<div key={loc.pathname} className="animate-page-enter">
								{children}
							</div>
						</main>
						<Footer />
						<ScrollToTop />
						<Suspense fallback={null}>
							<ChristmasSnowOverlay />
						</Suspense>
						<Suspense fallback={null}>
							<ChatbotWidget />
						</Suspense>
					</div>
				) : (
					<main id="main-content" tabIndex={-1} className="outline-none">
						{children}
						{loc.pathname === "/login" && (
							<Suspense fallback={null}>
								<ChristmasSnowOverlay />
							</Suspense>
						)}
					</main>
				)}
				{import.meta.env.DEV && (
					<TanStackDevtools
						config={{
							position: "bottom-right",
						}}
						plugins={[
							{
								name: "Tanstack Router",
								render: <TanStackRouterDevtoolsPanel />,
							},
						]}
					/>
				)}
				<Scripts />
			</body>
		</html>
	);
}
