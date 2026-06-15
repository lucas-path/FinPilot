import { validateBackendContracts } from "@finpilot/framework/backend/validation";

async function main(): Promise<void> {
  const baseUrl = process.env.BACKEND_API_BASE_URL?.trim();

  if (!baseUrl) {
    console.error("BACKEND_API_BASE_URL is required for backend contract validation.");
    process.exit(1);
    return;
  }

  const report = await validateBackendContracts(baseUrl);

  console.log(`Checked backend contracts at ${report.baseUrl} (${report.checkedAt})`);

  for (const result of report.results) {
    if (result.status === "ok") {
      console.log(`[ok] ${result.endpoint}`);
    } else {
      console.error(`[error] ${result.endpoint} -> ${result.message ?? "Unknown error"}`);
    }
  }

  if (!report.ok) {
    process.exit(1);
    return;
  }

  console.log("Backend contract validation passed.");
}

void main();
