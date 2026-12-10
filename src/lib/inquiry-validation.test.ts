import { describe, expect, it } from "vitest";
import { inquiryInputSchema } from "./inquiry-validation";

const validRequest = {
	fullName: "Sam Client",
	email: "client@example.com",
	country: "Cambodia",
	projectTitle: "A new storefront",
	description: "I need a simple online shop for a small local business.",
};

describe("project inquiry validation", () => {
	it("accepts a plain-language inquiry with only required information", () => {
		const result = inquiryInputSchema.safeParse(validRequest);
		expect(result.success).toBe(true);
		if (result.success) {
			expect(result.data.currency).toBe("USD");
			expect(result.data.preferredContactMethod).toBe("email");
		}
	});

	it("accepts custom requests without selecting a catalog service", () => {
		expect(
			inquiryInputSchema.safeParse({
				...validRequest,
				customService: "Something new",
			}).success,
		).toBe(true);
	});

	it("rejects invalid email, short descriptions, and unsupported currencies", () => {
		expect(
			inquiryInputSchema.safeParse({ ...validRequest, email: "not-an-email" })
				.success,
		).toBe(false);
		expect(
			inquiryInputSchema.safeParse({
				...validRequest,
				description: "Too short",
			}).success,
		).toBe(false);
		expect(
			inquiryInputSchema.safeParse({ ...validRequest, currency: "EUR" })
				.success,
		).toBe(false);
	});

	it("rejects invalid catalog identifiers and oversized fields", () => {
		expect(
			inquiryInputSchema.safeParse({ ...validRequest, serviceId: "not-a-uuid" })
				.success,
		).toBe(false);
		expect(
			inquiryInputSchema.safeParse({
				...validRequest,
				additionalNotes: "x".repeat(4001),
			}).success,
		).toBe(false);
	});
});
