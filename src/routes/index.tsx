import { createFileRoute } from "@tanstack/react-router";
import AboutSection from "#/components/sections/AboutSection";
import GetInTouchSection from "#/components/sections/GetInTouchSection";
import HeroSection from "#/components/sections/HeroSection";
import ShowcaseSection from "#/components/sections/ShowcaseSection";
import TestimonialsSection from "#/components/sections/TestimonialsSection";
import { DataProvider, type InitialData } from "#/lib/data-context";
import { getPublicData } from "#/lib/public-data";
import { primeCache } from "#/lib/useLiveContent";

const EMPTY: InitialData = {
	projects: [],
	jobs: [],
	education: [],
	certificates: [],
	technologies: [],
};

export const Route = createFileRoute("/")({
	loader: async (): Promise<InitialData> => {
		try {
			return await getPublicData();
		} catch {
			return EMPTY;
		}
	},
	component: Home,
});

function Home() {
	const data = Route.useLoaderData();
	primeCache(data);

	return (
		<DataProvider data={data}>
			<HeroSection />
			<ShowcaseSection />
			<AboutSection hideIntro />
			<TestimonialsSection />
			<GetInTouchSection />
		</DataProvider>
	);
}
