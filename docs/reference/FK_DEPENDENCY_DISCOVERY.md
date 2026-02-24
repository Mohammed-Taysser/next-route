# FK Dependency Discovery (Dynamic)

This document explains how to discover delete dependencies dynamically from PostgreSQL metadata instead of hard-coding every table relationship.

## Goal

Use DB metadata to answer:

1. Which tables depend on a given entity table?
2. What is dependency depth (direct vs indirect)?
3. Does a specific record have dependent records that should block delete?

## Why This Exists

Current pre-delete checks are explicit and business-friendly, but they are hard-coded in services. As schema grows, that list becomes expensive to maintain.

Prisma does not currently provide a built-in runtime API to return a full FK dependency graph with recursive depth traversal. So dynamic discovery should query PostgreSQL system catalogs.

## Recommended Strategy

Use a hybrid model:

1. Keep explicit service-level validators for business message quality and custom rules.
2. Add metadata-driven discovery as a shared fallback/helper for coverage and drift detection.
3. Keep DB FK constraints as final protection against race conditions.

## PostgreSQL Metadata Source

Primary source: `pg_constraint` (`contype = 'f'`) with joins to:

- `pg_class` (table OIDs -> table names)
- `pg_namespace` (schema names)
- `pg_attribute` (column names)

## Query: Direct FK Edges

```sql
SELECT
  parent_ns.nspname AS parent_schema,
  parent.relname AS parent_table,
  child_ns.nspname AS child_schema,
  child.relname AS child_table,
  con.conname AS fk_name
FROM pg_constraint con
JOIN pg_class child ON child.oid = con.conrelid
JOIN pg_namespace child_ns ON child_ns.oid = child.relnamespace
JOIN pg_class parent ON parent.oid = con.confrelid
JOIN pg_namespace parent_ns ON parent_ns.oid = parent.relnamespace
WHERE con.contype = 'f'
ORDER BY parent_schema, parent_table, child_schema, child_table;
```

Use this to build a graph: `parentTable -> childTable`.

## Query: Recursive Dependency Depth

```sql
WITH RECURSIVE fk_tree AS (
  SELECT
    1 AS depth,
    con.confrelid AS parent_oid,
    con.conrelid AS child_oid,
    ARRAY[con.confrelid, con.conrelid] AS path
  FROM pg_constraint con
  WHERE con.contype = 'f'
    AND con.confrelid = to_regclass($1)

  UNION ALL

  SELECT
    t.depth + 1,
    con.confrelid AS parent_oid,
    con.conrelid AS child_oid,
    t.path || con.conrelid
  FROM fk_tree t
  JOIN pg_constraint con
    ON con.contype = 'f'
   AND con.confrelid = t.child_oid
  WHERE NOT con.conrelid = ANY(t.path)
)
SELECT
  depth,
  parent_oid::regclass::text AS parent_table,
  child_oid::regclass::text AS child_table
FROM fk_tree
ORDER BY depth, parent_table, child_table;
```

Input example for `$1`: `'public.store'`.

## Dynamic Record-Level Check Flow

For a delete request (`entity`, `id`):

1. Resolve entity -> physical table.
2. Load/cached FK graph for that table.
3. Traverse descendants by depth.
4. For each FK edge, execute count query for rows referencing the target id.
5. Aggregate non-zero counts and map to human-readable names.
6. If any dependency exists, throw `RESOURCE_IN_USE` with dependency details.

## Safety Rules

1. Never concatenate untrusted identifiers directly into SQL.
2. Only allow table/column identifiers from introspected metadata cache.
3. Always parameterize values (`$1`) for record IDs.
4. Set max recursion depth and visited-node guard to avoid loops.

## Performance Rules

1. Cache FK graph in memory with TTL and manual refresh option.
2. Warm cache on app boot and after migration/deploy.
3. Keep count queries indexed on FK columns.
4. For very hot paths, keep explicit validators and use dynamic checks as audit fallback.

## Limitations

1. Business-level relations not represented by FK (derived or soft links) are invisible to metadata queries.
2. Complex cross-entity rules (for example "active-only dependency") still require explicit service logic.
3. Error messaging quality is better with explicit names unless you maintain table->business label mapping.

## Suggested Integration Points

- Keep `src/shared/services/delete-constraint-validation.service.ts` as error normalizer.
- Add a new shared metadata service for:
  - graph load
  - recursive traversal
  - dependent-count summary
- Let modules choose between:
  - explicit validator only
  - explicit validator + dynamic fallback
  - dynamic only (low business complexity entities)

## Rollout Plan

1. Phase 1: Add metadata graph service in read-only mode and compare output against current hard-coded validators.
2. Phase 2: Enable dynamic fallback for entities missing explicit validator.
3. Phase 3: Add CI drift check to fail when FK graph changes without validator update.
4. Phase 4: Optionally auto-generate validator templates from FK graph.
