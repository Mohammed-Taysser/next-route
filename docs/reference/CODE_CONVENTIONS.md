# Code Conventions

## 1. Module file structure

Each module keeps explicit responsibility per file:

- `<module>.route.ts`
- `<module>.controller.ts`
- `<module>.service.ts`
- `<module>.dto.ts`
- `<module>.type.ts`
- `<module>.utils.ts` (when needed)
- `<module>.projection.ts` (Prisma projection definitions only)

## 2. What is a projection?

A projection is a reusable object that defines which fields are returned from Prisma queries.

Example:

- `operatorListProjection`: minimal fields for list endpoints
- `operatorDetailProjection`: richer fields for get-by-id endpoints

Why use projections:

- one source of truth for response shape per module
- keeps service methods focused on business logic, not field selection details
- avoids list/detail shape drift across create/update/get endpoints

## 3. Projection placement rule

Do not define module-level projection constants in service files.

Allowed:

- In `*.projection.ts`: `Prisma.validator<Prisma.ModelSelect>()({...})`
- In `*.service.ts`: imports from `*.projection.ts`

Not allowed in `*.service.ts`:

- `const ...Projection = ...`
- `Prisma.validator<Prisma.ModelSelect>()(...)`

Reason:

- keeps service files focused on business logic
- avoids duplicated list/detail payload definitions
- makes response projection changes centralized and reviewable

## 4. Naming convention for projections

Use stable names:

- `<entity>ListProjection`
- `<entity>DetailProjection`

Examples:

- `operatorListProjection`
- `operatorDetailProjection`
- `pricingTemplateListProjection`
- `pricingTemplateDetailProjection`

## 5. Enforcement policy

This convention is currently documentation-based (no lint/CI gate).
Reviewers should check this during code review.
