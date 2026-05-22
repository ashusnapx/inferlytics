# 5. Prisma ORM over Drizzle ORM

## Status: Accepted

## Context

Inferlytics stores highly structured, relational data including sessions, conversations, messages, prompt templates, version histories, and inference logs.

We need a database access layer that provides:

1. High-fidelity type-safety.
2. Robust, automated migration management.
3. Declarative schema representation.
4. Extensible tooling for developer seeding and testing.

## Decision

We chose **Prisma ORM** as our primary database interface layer instead of Drizzle ORM.

## Consequences

### Positive Outcomes

- **Single Declarative Schema**: `schema.prisma` acts as the single source of truth for the entire database layer. The syntax is clean, descriptive, and highly readable, avoiding verbose TypeScript table definitions.
- **Auto-generated Type Client**: Prisma automatically builds complete, deep-nested type-safe clients on every migration or client generation.
- **Automated Migration Workflows**: `prisma migrate dev` creates standard SQL files and tracks migration states in `_prisma_migrations` automatically, maintaining high database consistency.
- **Developer Tooling (Prisma Studio)**: Provides a built-in browser-based database inspector out of the box, facilitating rapid local debugging.

### Negative Outcomes

- **Prisma Engine Overhead**: Prisma relies on a compiled query engine written in Rust. This adds minimal overhead to startup times (cold starts) and resource footprints compared to thin TS query builders like Drizzle.
- **Query Optimization Limits**: High-performance SQL queries containing complex CTEs, window functions, or special operators must be written as raw SQL (`$queryRaw`) since the Prisma query API is optimized for general CRUD transactions.

## Alternatives Considered

### Drizzle ORM

- _Why Rejected_: Drizzle ORM is a highly lightweight, SQL-like query builder that is extremely fast. However, it requires writing verbose TypeScript schemas and managing migrations via `drizzle-kit` which can occasionally be complex to sync in dynamic monorepo environments. At our current scale, Prisma's operational maturity, schema clarity, and developer productivity advantages outweighed Drizzle's raw performance gains.
