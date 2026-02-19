# Q&A

This document answers common implementation and business questions for the Node.js + TypeScript rewrite.

## 1. Are we rebuilding Django in Node?
No. Django code is reference-only for business rules. The implementation target is Node.js (Express + TypeScript) with equivalent behavior and contracts.

## 2. What is the main architecture style?
Modular monolith first (API + worker + socket gateway + scheduler) with clear boundaries so modules can be split later if needed.

## 3. How do we pick the nearest rider?
Use geospatial query (`ST_DWithin` + distance order), then apply availability and business filters, then reserve assignment using atomic DB update/transaction to avoid double-assignment.

## 4. How do we avoid rider assignment race conditions?
Use one of:
1. SQL row-level locking (`FOR UPDATE SKIP LOCKED`) in a transaction.
2. Optimistic concurrency (`version` check).
3. Redis short lock for hot paths.
Always finalize with idempotent state transition checks.

## 5. How is realtime handled without Firebase?
Realtime updates are emitted through Socket.IO channels and backed by queue events for reliability and replay-safe processing.

## 6. Where are uploads stored?
On the application server filesystem (no AWS dependency in current scope), with strict file type/size validation and signed download route policy.

## 7. Do we use snake_case or camelCase?
Use camelCase everywhere in the app layer, including API fields, DB table/column names, and function naming.

## 8. How is mobile number validated?
Use E.164 style normalization/validation (`+` + country code + number), enforce uniqueness where business requires, and reject invalid regional formats.

## 9. How is API versioning handled?
Path versioning (`/api/v1`) is primary. Header (`X-API-Version`) is supported for compatibility and controlled rollout.

## 10. Which export formats are supported?
`json`, `csv`, and `xlsx`. Large exports should run as async jobs with progress and expiry-aware download links.

## 11. How do we load env per stage?
Use `dotenv-flow` with stage-aware files and precedence. `APP_STAGE` overrides `NODE_ENV`.

## 12. What auth options are included?
JWT-based auth plus OAuth/social login (Google, Facebook, GitHub), MFA, and logged-device/session tracking.

## 13. How are audit logs captured?
All API actions, worker actions, and system actions should write standardized audit entries including actor, action, target, before/after summary, requestId, and timestamp.

## 14. What caching approach is expected?
Use Redis in API services only for now (read-heavy and hot computations), with explicit TTL and direct post-commit invalidation in API mutation handlers.

## 15. Are loyalty and feedback in scope?
Yes. Loyalty includes points ledger and redemption rules. Feedback includes rating/comment lifecycle, moderation, and reporting hooks.

## 16. How do we monitor performance?
Collect metrics/logs/traces, define SLO-based alerts, and run periodic load/stress tests before major releases.

## 17. What DevOps baseline is required?
Docker + Docker Compose for consistent environments, Nginx + PM2 for production process/proxy setup, and GitHub Actions for CI/CD.

## 18. What backup policy should be followed?
Automated DB and upload backups with retention policy, encrypted storage, and regular restore drills.

## 19. What SSL setup is expected?
Terminate TLS at Nginx with strong ciphers/protocols, auto-renew certificates, and verify HSTS/redirect behavior.

## 20. Which docs should be read first?
1. `docs/BUSINESS_LOGIC_AUDIT.md`
2. `docs/ARD.md`
3. `docs/ERD.md`
4. `docs/API_CONTRACT_SNAPSHOT.md`
5. `docs/IMPLEMENTATION_PLAN.md`
