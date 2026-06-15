# Semantic Platform Roadmap

## Stage 1: Vertical Implementation (Current Repo)

Goal: prove the dynamic semantic runtime in a production-like use case.

Key outcomes:
- Strict planner-to-render contract enforcement
- Hierarchical page and fragment caching
- Provider abstraction with local and REST backends
- Admin observability, cache invalidation, and backend contract checks
- Shared backend contract validation service plus CLI command for CI usage

Exit criteria:
- Stable schema generation and rendering across target intents
- Backend compatibility checks pass for required endpoints
- Operational controls available for cache and monitoring

## Stage 2: Framework and SDK

Goal: extract reusable core runtime and publish an SDK for multiple domain websites.

Core packages to extract:
- Planner contract package
- Runtime schema assembly and validation package
- Cache adapter interfaces and implementations package
- Provider interfaces and backend contract package
- Admin telemetry and operational API package

SDK capabilities:
- Register components and workflows by contract
- Configure provider adapters per project
- Generate planner prompt contracts from component registry
- Expose standard admin routes for cache and backend validation

Migration strategy:
1. Isolate domain-specific content and intent dictionaries from framework logic.
2. Move shared contracts and runtime orchestration to package boundaries.
3. Keep this repository as a reference implementation for financial domain adapters.

Non-negotiables for both stages:
- No model-generated code execution paths
- JSON-only planner output with strict validation
- Safe failure behavior for unknown or invalid payloads
