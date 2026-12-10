import { createFileRoute, Link } from "@tanstack/react-router";
import {
	ArrowLeft,
	ArrowRight,
	CheckCircle2,
	LoaderCircle,
	Paperclip,
} from "lucide-react";
import { type ChangeEvent, type FormEvent, useEffect, useState } from "react";
import { Button } from "#/components/ui/button";

type Category = { id: string; name: string };
type Service = { id: string; categoryId: string; name: string };
type FormValues = {
	fullName: string;
	email: string;
	messenger: string;
	company: string;
	country: string;
	projectTitle: string;
	categoryId: string;
	serviceId: string;
	customService: string;
	description: string;
	problem: string;
	features: string;
	preferredTechnologies: string;
	budgetRange: string;
	currency: "USD" | "KHR";
	expectedTimeline: string;
	preferredContactMethod: "email" | "telegram" | "whatsapp";
	additionalNotes: string;
	companyWebsite: string;
};
const initialValues: FormValues = {
	fullName: "",
	email: "",
	messenger: "",
	company: "",
	country: "Cambodia",
	projectTitle: "",
	categoryId: "",
	serviceId: "",
	customService: "",
	description: "",
	problem: "",
	features: "",
	preferredTechnologies: "",
	budgetRange: "",
	currency: "USD",
	expectedTimeline: "",
	preferredContactMethod: "email",
	additionalNotes: "",
	companyWebsite: "",
};
const fieldClass =
	"mt-1.5 min-h-11 w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm outline-none transition placeholder:text-muted-foreground/60 focus:border-ring focus:ring-2 focus:ring-ring/20";
const labelClass = "block text-sm font-medium";

export const Route = createFileRoute("/request-project")({
	head: () => ({
		meta: [
			{ title: "Request a project | VertSan" },
			{
				name: "description",
				content:
					"Tell VertSan about your software project and receive a tailored next step.",
			},
		],
	}),
	component: RequestProjectPage,
});

function RequestProjectPage() {
	const [catalog, setCatalog] = useState<{
		categories: Category[];
		services: Service[];
	}>({ categories: [], services: [] });
	const [values, setValues] = useState(initialValues);
	const [loading, setLoading] = useState(true);
	const [submitting, setSubmitting] = useState(false);
	const [error, setError] = useState("");
	const [reference, setReference] = useState("");

	useEffect(() => {
		fetch("/api/services")
			.then((r) => r.json())
			.then((data) => {
				if (Array.isArray(data.categories) && Array.isArray(data.services)) {
					setCatalog({ categories: data.categories, services: data.services });
					const selected = new URLSearchParams(window.location.search).get(
						"service",
					);
					const service = data.services.find(
						(item: Service) => item.id === selected,
					);
					if (service)
						setValues((current) => ({
							...current,
							serviceId: service.id,
							categoryId: service.categoryId,
						}));
				}
			})
			.catch(() =>
				setError(
					"The service list is temporarily unavailable; you can still describe a custom project below.",
				),
			)
			.finally(() => setLoading(false));
	}, []);

	const visibleServices = catalog.services.filter(
		(service) => !values.categoryId || service.categoryId === values.categoryId,
	);
	function update(
		event: ChangeEvent<
			HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
		>,
	) {
		const { name, value } = event.target;
		setValues((current) => ({
			...current,
			[name]: value,
			...(name === "categoryId" ? { serviceId: "" } : {}),
		}));
	}

	async function submit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		setSubmitting(true);
		setError("");
		try {
			const response = await fetch("/api/inquiries", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(values),
			});
			const result = await response.json();
			if (!response.ok)
				throw new Error(result.error || "Your request could not be sent.");
			setReference(result.reference);
			window.scrollTo({ top: 0, behavior: "smooth" });
		} catch (cause) {
			setError(
				cause instanceof Error
					? cause.message
					: "Your request could not be sent. Please try again.",
			);
		} finally {
			setSubmitting(false);
		}
	}

	if (reference)
		return (
			<main className="mx-auto max-w-3xl px-5 pb-24 pt-24 sm:px-8">
				<div className="rounded-3xl border border-border bg-card p-7 text-center shadow-sm sm:p-12">
					<span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-600">
						<CheckCircle2 className="size-7" />
					</span>
					<p className="mt-7 text-xs font-semibold uppercase tracking-[.22em] text-muted-foreground">
						Request received
					</p>
					<h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
						Thanks, {values.fullName.split(" ")[0]}.
					</h1>
					<p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-muted-foreground">
						Your project inquiry has been saved. I’ll review your notes and get
						back to you using your preferred contact method.
					</p>
					<div className="mx-auto mt-7 max-w-sm rounded-2xl border border-border bg-muted/40 p-5">
						<p className="text-xs text-muted-foreground">
							Your reference number
						</p>
						<p className="mt-1 font-mono text-xl font-semibold tracking-wide">
							{reference}
						</p>
						<p className="mt-2 text-xs text-muted-foreground">
							Keep this for any follow-up about your request.
						</p>
					</div>
					<div className="mt-8 flex flex-wrap justify-center gap-3">
						<Button asChild variant="outline">
							<Link to="/services">Explore services</Link>
						</Button>
						<Button asChild>
							<Link to="/">Back to home</Link>
						</Button>
					</div>
				</div>
			</main>
		);

	return (
		<main className="mx-auto w-full max-w-5xl px-5 pb-24 pt-16 sm:px-8 sm:pt-24">
			<Link
				to="/services"
				className="inline-flex items-center gap-2 text-sm text-muted-foreground transition hover:text-foreground"
			>
				<ArrowLeft className="size-4" />
				All services
			</Link>
			<div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_280px] lg:gap-14">
				<div>
					<p className="text-xs font-semibold uppercase tracking-[.22em] text-primary">
						Project planner
					</p>
					<h1 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">
						Tell me what you’re looking to build.
					</h1>
					<p className="mt-4 max-w-2xl text-sm leading-6 text-muted-foreground">
						Start with the outcome, not the tech. Share whatever you know so far
						and I’ll follow up with thoughtful questions and a clear next step.
					</p>
					<form onSubmit={submit} className="mt-9 space-y-6">
						<section className="rounded-2xl border border-border bg-card p-5 sm:p-7">
							<div className="mb-5">
								<p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
									01 / The project
								</p>
								<h2 className="mt-1 text-lg font-semibold">
									What do you have in mind?
								</h2>
							</div>
							<div className="grid gap-4 sm:grid-cols-2">
								<label className={labelClass}>
									Project title
									<input
										className={fieldClass}
										name="projectTitle"
										value={values.projectTitle}
										onChange={update}
										placeholder="e.g. Online store for my bakery"
										required
										minLength={3}
										maxLength={160}
									/>
								</label>
								<label className={labelClass}>
									What kind of help do you need?
									<select
										className={fieldClass}
										name="categoryId"
										value={values.categoryId}
										onChange={update}
									>
										<option value="">Not sure / something else</option>
										{catalog.categories.map((category) => (
											<option key={category.id} value={category.id}>
												{category.name}
											</option>
										))}
									</select>
								</label>
								<label className={labelClass}>
									Specific service
									<select
										className={fieldClass}
										name="serviceId"
										value={values.serviceId}
										onChange={update}
										disabled={loading || visibleServices.length === 0}
									>
										<option value="">I’m not sure yet</option>
										{visibleServices.map((service) => (
											<option key={service.id} value={service.id}>
												{service.name}
											</option>
										))}
									</select>
								</label>
								<label className={labelClass}>
									Or describe a custom service
									<input
										className={fieldClass}
										name="customService"
										value={values.customService}
										onChange={update}
										placeholder="A short description"
										maxLength={160}
									/>
								</label>
							</div>
							<label className={`${labelClass} mt-4`}>
								Project description
								<textarea
									className={`${fieldClass} min-h-28 resize-y`}
									name="description"
									value={values.description}
									onChange={update}
									placeholder="What would you like to create? Describe it in your own words."
									required
									minLength={20}
									maxLength={12000}
								/>
							</label>
							<label className={`${labelClass} mt-4`}>
								What problem should it solve?{" "}
								<span className="font-normal text-muted-foreground">
									(optional)
								</span>
								<textarea
									className={`${fieldClass} min-h-24 resize-y`}
									name="problem"
									value={values.problem}
									onChange={update}
									placeholder="What’s hard today, or what would be better after this is built?"
									maxLength={4000}
								/>
							</label>
							<label className={`${labelClass} mt-4`}>
								Features you think you’ll need{" "}
								<span className="font-normal text-muted-foreground">
									(optional)
								</span>
								<textarea
									className={`${fieldClass} min-h-24 resize-y`}
									name="features"
									value={values.features}
									onChange={update}
									placeholder="One feature per line is helpful, but a rough list is fine."
									maxLength={5000}
								/>
							</label>
						</section>
						<section className="rounded-2xl border border-border bg-card p-5 sm:p-7">
							<div className="mb-5">
								<p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
									02 / Practical details
								</p>
								<h2 className="mt-1 text-lg font-semibold">
									Scope, budget, and timing
								</h2>
							</div>
							<div className="grid gap-4 sm:grid-cols-2">
								<label className={labelClass}>
									Budget range{" "}
									<span className="font-normal text-muted-foreground">
										(optional)
									</span>
									<select
										className={fieldClass}
										name="budgetRange"
										value={values.budgetRange}
										onChange={update}
									>
										<option value="">I’d like guidance</option>
										<option value="Under 500">Under 500</option>
										<option value="500-1500">500 – 1,500</option>
										<option value="1500-5000">1,500 – 5,000</option>
										<option value="5000-15000">5,000 – 15,000</option>
										<option value="15000+">15,000+</option>
										<option value="Custom">Custom / not sure</option>
									</select>
								</label>
								<label className={labelClass}>
									Currency
									<select
										className={fieldClass}
										name="currency"
										value={values.currency}
										onChange={update}
									>
										<option value="USD">USD — US Dollar</option>
										<option value="KHR">KHR — Cambodian Riel</option>
									</select>
								</label>
								<label className={labelClass}>
									When would you like to launch?
									<select
										className={fieldClass}
										name="expectedTimeline"
										value={values.expectedTimeline}
										onChange={update}
									>
										<option value="">No fixed deadline</option>
										<option value="Within 1 month">Within 1 month</option>
										<option value="1-3 months">1–3 months</option>
										<option value="3-6 months">3–6 months</option>
										<option value="6+ months">6+ months</option>
										<option value="Flexible">Flexible / let’s discuss</option>
									</select>
								</label>
								<label className={labelClass}>
									Preferred technologies{" "}
									<span className="font-normal text-muted-foreground">
										(optional)
									</span>
									<input
										className={fieldClass}
										name="preferredTechnologies"
										value={values.preferredTechnologies}
										onChange={update}
										placeholder="Skip this if you’re not sure"
										maxLength={500}
									/>
								</label>
							</div>
							<div className="mt-5 flex gap-3 rounded-xl border border-border bg-muted/30 p-4">
								<Paperclip className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
								<p className="text-xs leading-5 text-muted-foreground">
									Have designs, screenshots, or a brief? You can share reference
									files in a reply after I contact you.
								</p>
							</div>
						</section>
						<section className="rounded-2xl border border-border bg-card p-5 sm:p-7">
							<div className="mb-5">
								<p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
									03 / How to reach you
								</p>
								<h2 className="mt-1 text-lg font-semibold">
									A few contact details
								</h2>
							</div>
							<div className="grid gap-4 sm:grid-cols-2">
								<label className={labelClass}>
									Full name
									<input
										className={fieldClass}
										name="fullName"
										autoComplete="name"
										value={values.fullName}
										onChange={update}
										required
										minLength={2}
										maxLength={120}
									/>
								</label>
								<label className={labelClass}>
									Email address
									<input
										className={fieldClass}
										name="email"
										type="email"
										autoComplete="email"
										value={values.email}
										onChange={update}
										required
										maxLength={254}
										placeholder="you@example.com"
									/>
								</label>
								<label className={labelClass}>
									Country
									<input
										className={fieldClass}
										name="country"
										autoComplete="country-name"
										value={values.country}
										onChange={update}
										required
										minLength={2}
										maxLength={100}
									/>
								</label>
								<label className={labelClass}>
									Company / organization{" "}
									<span className="font-normal text-muted-foreground">
										(optional)
									</span>
									<input
										className={fieldClass}
										name="company"
										autoComplete="organization"
										value={values.company}
										onChange={update}
										maxLength={160}
									/>
								</label>
								<label className={labelClass}>
									Telegram / WhatsApp{" "}
									<span className="font-normal text-muted-foreground">
										(optional)
									</span>
									<input
										className={fieldClass}
										name="messenger"
										value={values.messenger}
										onChange={update}
										placeholder="Username or number"
										maxLength={100}
									/>
								</label>
								<label className={labelClass}>
									Best way to reach you
									<select
										className={fieldClass}
										name="preferredContactMethod"
										value={values.preferredContactMethod}
										onChange={update}
									>
										<option value="email">Email</option>
										<option value="telegram">Telegram</option>
										<option value="whatsapp">WhatsApp</option>
									</select>
								</label>
							</div>
							<label className={`${labelClass} mt-4`}>
								Anything else I should know?{" "}
								<span className="font-normal text-muted-foreground">
									(optional)
								</span>
								<textarea
									className={`${fieldClass} min-h-20 resize-y`}
									name="additionalNotes"
									value={values.additionalNotes}
									onChange={update}
									placeholder="Extra context, constraints, or links to public references"
									maxLength={4000}
								/>
							</label>
							<div
								className="absolute -left-[10000px] top-auto h-px w-px overflow-hidden"
								aria-hidden="true"
							>
								<label>
									Leave this empty
									<input
										name="companyWebsite"
										tabIndex={-1}
										autoComplete="off"
										value={values.companyWebsite}
										onChange={update}
									/>
								</label>
							</div>
						</section>
						{error && (
							<p
								role="alert"
								className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive"
							>
								{error}
							</p>
						)}
						<Button
							type="submit"
							size="lg"
							disabled={submitting}
							className="w-full sm:w-auto"
						>
							{submitting ? (
								<>
									<LoaderCircle className="mr-2 size-4 animate-spin" />
									Sending request…
								</>
							) : (
								<>
									Send project request <ArrowRight className="ml-2 size-4" />
								</>
							)}
						</Button>
						<p className="text-xs text-muted-foreground">
							Your details are used only to respond to this inquiry. No
							commitment is required.
						</p>
					</form>
				</div>
				<aside className="space-y-4 lg:pt-12">
					<div className="rounded-2xl border border-border bg-muted/30 p-5">
						<p className="text-sm font-semibold">What happens next?</p>
						<ol className="mt-4 space-y-4">
							{[
								"I’ll review your goals and constraints.",
								"We’ll clarify scope and any open questions.",
								"You’ll get a tailored proposal before work begins.",
							].map((step, index) => (
								<li
									key={step}
									className="flex gap-3 text-sm leading-5 text-muted-foreground"
								>
									<span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-background text-xs font-semibold text-foreground">
										0{index + 1}
									</span>
									{step}
								</li>
							))}
						</ol>
					</div>
					<div className="rounded-2xl border border-border p-5">
						<p className="text-sm font-semibold">Not ready for a full brief?</p>
						<p className="mt-2 text-sm leading-6 text-muted-foreground">
							Share what you know. I can help shape the technical plan and
							define a realistic first release.
						</p>
						<a
							className="mt-4 inline-flex text-sm font-medium underline underline-offset-4"
							href="mailto:itsanvert@gmail.com"
						>
							Email me directly
						</a>
					</div>
				</aside>
			</div>
		</main>
	);
}
