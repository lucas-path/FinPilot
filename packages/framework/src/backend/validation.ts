import {
	articleResponseSchema,
	homeAggregatesResponseSchema,
	pageOrderResponseSchema,
	pageSectionsSchema,
	type BackendContractReportItem,
	versionResponseSchema
} from "./contracts";

export type BackendValidationResult = {
	ok: boolean;
	baseUrl: string;
	checkedAt: string;
	results: BackendContractReportItem[];
};

async function validateEndpoint<T>(
	baseUrl: string,
	endpoint: string,
	schema: { parse: (input: unknown) => T }
): Promise<BackendContractReportItem> {
	try {
		const normalizedBaseUrl = baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`;
		const normalizedEndpoint = endpoint.startsWith("/") ? endpoint.slice(1) : endpoint;
		const url = new URL(normalizedEndpoint, normalizedBaseUrl);
		const response = await fetch(url, {
			method: "GET",
			headers: {
				Accept: "application/json"
			},
			cache: "no-store",
			signal: AbortSignal.timeout(5000)
		});

		if (!response.ok) {
			return {
				endpoint,
				status: "error",
				message: `HTTP ${response.status}`
			};
		}

		const payload = await response.json();
		schema.parse(payload);

		return {
			endpoint,
			status: "ok"
		};
	} catch (error) {
		return {
			endpoint,
			status: "error",
			message: error instanceof Error ? error.message : "Unknown validation error"
		};
	}
}

export async function validateBackendContracts(baseUrl: string): Promise<BackendValidationResult> {
	const pageKeys = ["home", "investing", "saving", "retirement", "budgeting"] as const;

	const checks = [
		validateEndpoint(baseUrl, "/articles", articleResponseSchema),
		validateEndpoint(baseUrl, "/sections/order", pageOrderResponseSchema),
		validateEndpoint(baseUrl, "/sections/home-aggregates", homeAggregatesResponseSchema),
		validateEndpoint(baseUrl, "/content/version", versionResponseSchema),
		...pageKeys.map((pageKey) => validateEndpoint(baseUrl, `/sections/${pageKey}`, pageSectionsSchema))
	];

	const results = await Promise.all(checks);
	const failed = results.filter((result) => result.status === "error");

	return {
		ok: failed.length === 0,
		baseUrl,
		checkedAt: new Date().toISOString(),
		results
	};
}
