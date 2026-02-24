# Soft Delete Plan

## Goal

Introduce soft delete for sensitive entities so data is never physically removed by default, and deleted records are hidden from normal reads.

## Scope

- Replace hard delete behavior in API services with soft delete updates.
- Keep soft-deleted data excluded from all standard list/get endpoints.
- Reserve deleted-data visibility for `SUPER_ADMIN` only (implementation action can be added later).

## Data Model

Add these columns to sensitive tables:

- `deletedAt: DateTime?`
- `deletedById: BigInt?` (actor user id)
- `deleteReason: String?` (optional, business/audit context)

Keep `isActive` separate:

- `isActive`: business enable/disable state.
- `deletedAt`: record lifecycle (soft-deleted vs live).

## Migration Strategy

1. Add nullable soft-delete columns via Prisma migration.
2. Backfill existing rows as live (`deletedAt = null`).
3. Review unique constraints for reused values after delete:
   - Keep strict uniqueness forever, or
   - Use partial unique indexes on active/live rows (`WHERE deleted_at IS NULL`) where required.

## Service Layer Rules

### Delete Operations

- Replace `delete` with `update`:
  - Set `deletedAt = now()`
  - Set `deletedById = actorId`
  - Optionally set `deleteReason`

### Read Operations

- Default behavior: always filter `deletedAt = null`.
- Hide deleted rows from all normal list/get endpoints.
- For now, no public `includeDeleted` switch.
- Future: allow `includeDeleted=true` only for `SUPER_ADMIN`.

### Restore (Optional but Recommended)

- Add restore action:
  - `deletedAt = null`
  - `deletedById = null`
  - `deleteReason = null` (or keep in dedicated audit log only)

## Filter Builder Standard

For every `build*Filters` utility, enforce live-only records by default:

- `deletedAt: null`

When super-admin retrieval is added later, use an explicit scoped option to relax this filter.

## Authorization Notes (Future Action)

- Add policy:
  - `SUPER_ADMIN` can query deleted records.
  - Non-super-admin cannot read deleted records.
- Add guarded endpoints for:
  - list deleted
  - get deleted by id
  - restore soft-deleted record

## Audit Requirements

Log all soft-delete and restore actions with:

- actor id and role
- entity type and entity id
- action (`SOFT_DELETE` / `RESTORE`)
- reason (if provided)
- timestamp

## API/Error Contract Additions

Recommended error codes to add while implementing:

- `*_ALREADY_DELETED`
- `*_NOT_DELETED` (for restore attempts)
- `*_RESTORE_FORBIDDEN` (if role not allowed)

## Rollout Phases

1. **Schema phase**: add columns + migrations.
2. **Read phase**: default `deletedAt = null` filtering everywhere.
3. **Write phase**: replace hard delete with soft delete update.
4. **Audit phase**: log delete/restore actions.
5. **Admin phase**: super-admin includeDeleted + restore endpoints.
6. **Hard-delete policy phase** (optional): retention-based purge jobs.

## Test Checklist

- soft-deleted record remains in DB.
- normal list/get cannot return deleted records.
- delete endpoint marks record as deleted and stores actor.
- restore endpoint brings record back to normal reads.
- unauthorized role cannot fetch deleted records.
