# 3. Turborepo Monorepo Architecture

## Status: Accepted

## Context
Inferlytics consists of several cohesive workspaces:
1. `apps/api`: NestJS API.
2. `apps/web`: Next.js 15 Web Portal.
3. `packages/shared`: Enums, common schemas, types.
4. `packages/db`: Prisma client, migrations, seeding.
5. `packages/sdk`: Custom Node.js client package.

To coordinate versioning, share code seamlessly (such as type schemas and client configurations), keep dependencies aligned, and establish efficient local build chains, we need a modern repository strategy.

## Decision
We chose a **Single Monorepo** managed using **Turborepo** and npm workspaces.

## Consequences

### Positive Outcomes
* **Zero-Configuration Code Sharing**: The SDK, API, and Web workspaces import typescript types from `@inferlytics/shared` directly without publishing packages to external registries (npm/artifactory) during local development.
* **Extremely Fast Builds**: Turborepo caches successful build steps locally and in CI, skipping compiled projects that have not changed, reducing lint/build times by 90%+.
* **Atomic Commits**: Features requiring simultaneous changes in the shared types, DB schema, backend controller, frontend charts, and SDK tracing client are committed and reviewed in a single pull request.
* **Unified Tooling**: Common configurations (Prettier, ESLint, TypeScript compiler baselines) are maintained at the root directory level.

### Negative Outcomes
* **Larger Initial Clone**: New developers must download all workspaces, increasing initial clone times slightly.
* **Monorepo Build Pipeline Complexity**: CI pipelines require specialized tools (like Turborepo filters) to trigger builds only for modified service DAGs.

## Alternatives Considered

### Multi-Repo Layout
* *Why Rejected*: Multi-repo approaches require developers to manage multiple local folders, coordinate parallel PRs across repositories, and handle tedious version bumping of packages in registries just to test a shared type adjustment.
