import { createHash } from "node:crypto";
import type { ComponentType, WorkflowType } from "@finpilot/framework/types/schema";

function sortValue(value: unknown): unknown {
	if (Array.isArray(value)) {
		return value.map(sortValue);
	}

	if (value && typeof value === "object") {
		const entries = Object.entries(value as Record<string, unknown>).sort(([left], [right]) =>
			left.localeCompare(right)
		);

		const sorted: Record<string, unknown> = {};
		for (const [key, nestedValue] of entries) {
			sorted[key] = sortValue(nestedValue);
		}

		return sorted;
	}

	return value;
}

function hashPayload(payload: Record<string, unknown>): string {
	const canonical = JSON.stringify(sortValue(payload));
	return createHash("sha1").update(canonical).digest("hex").slice(0, 20);
}

export function getSchemaCacheKey(intent: string): string {
	return `schema:intent:${intent}`;
}

export function getFragmentCacheKey(params: {
	intent: string;
	componentType: ComponentType;
	workflow?: WorkflowType;
	props: Record<string, unknown>;
	contentVersion: string;
}): string {
	const digest = hashPayload({
		intent: params.intent,
		componentType: params.componentType,
		workflow: params.workflow ?? null,
		props: params.props,
		contentVersion: params.contentVersion
	});

	return `fragment:${params.intent}:${params.componentType}:${digest}`;
}
