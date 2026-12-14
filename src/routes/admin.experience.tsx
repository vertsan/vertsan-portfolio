import { createFileRoute } from "@tanstack/react-router";
import CollectionManager from "#/components/admin/CollectionManager";

export const Route = createFileRoute("/admin/experience")({
	component: AdminExperience,
});

function AdminExperience() {
	return <CollectionManager collection="jobs" />;
}
