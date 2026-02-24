# DevOps Baseline

## 1. Purpose

Provide a production-ready DevOps baseline for the Node platform with:

1. Docker + Docker Compose for consistent environments.
2. Nginx reverse proxy + PM2 process management for runtime hardening.
3. GitHub Actions for automated tests, image build, and deployment.

## 2. Files

1. `Dockerfile`
2. `docker-compose.yml`
3. `docker-compose.prod.yml`
4. `nginx/nginx.conf`
5. `nginx/nginx.ssl.conf.example`
6. `ecosystem.config.cjs`
7. `.github/workflows/ci.yml`
8. `.github/workflows/deploy.yml`

## 3. Docker and Compose

Development:

1. API + Postgres + Redis from `docker-compose.yml`.
2. Source mounted into container for local iteration.
3. Standardized env and dependency stack across machines.
4. Stage-aware env files loaded by `dotenv-flow` (`.env`, `.env.{stage}`, `.env.{stage}.local`).

Run:

```bash
docker compose up --build
```

Production-style compose:

1. `api` service behind `nginx`.
2. Image tag controlled by `DOCKER_TAG`.
3. Persistent volumes for Postgres/Redis.

Run:

```bash
docker compose -f docker-compose.prod.yml up -d
```

## 4. Nginx + PM2

Nginx:

1. Reverse proxy for API traffic.
2. WebSocket upgrade support for Socket.IO.
3. Forwarded headers for real client IP and proto.
4. TLS termination and HTTPS redirect policy from `docs/operations/SSL_CONFIGURATION.md`.

PM2:

1. `pm2-runtime` used in container for process supervision.
2. Cluster mode with `instances: max`.
3. Memory restart threshold and structured runtime logs.
4. Keep `pm2` in production dependencies (not only dev dependencies).

Queue dashboard (optional, internal-only):

1. expose queue monitor endpoint (for example `/ops/queues`) behind authentication.
2. protect with HTTP basic auth and network allowlist; never expose publicly without access controls.
3. prefer read-only UI access for operations users.
4. disable dashboard route in production when not needed.

## 5. GitHub Actions

CI workflow (`.github/workflows/ci.yml`):

1. Runs on pull requests and main/develop pushes.
2. Executes install, lint, typecheck, tests, and build (when `package.json` exists).

Deploy workflow (`.github/workflows/deploy.yml`):

1. Builds and pushes Docker image to GHCR on main.
2. Optional SSH deployment step using repository secrets:

- `DEPLOY_HOST`
- `DEPLOY_USER`
- `DEPLOY_SSH_KEY`

## 6. Required Secrets and Runtime Inputs

GitHub repository secrets:

1. `DEPLOY_HOST`
2. `DEPLOY_USER`
3. `DEPLOY_SSH_KEY`

Server-side:

1. `.env` aligned with `docs/operations/ENV_AND_CONFIG.md`.
2. Docker and Docker Compose plugin installed.
3. Target deploy path (default in workflow script: `/opt/next-route`).
4. Stage file policy is defined (`.env.staging` and `.env.production` at minimum).
5. if queue dashboard is enabled, set strong dashboard credentials and ingress restrictions.

## 7. Deployment Flow

1. Merge to `main`.
2. CI validates quality gates.
3. Deploy workflow builds/pushes image.
4. Server pulls new tag and runs `docker compose -f docker-compose.prod.yml up -d`.
5. Validate smoke checks from `docs/operations/DEPLOYMENT_RUNBOOK.md`.

## 8. Operational Notes

1. Keep Nginx TLS termination and certificate rotation managed by your platform policy.
2. Keep PM2 log retention aligned with audit and observability retention rules.
3. Use immutable image tags (commit SHA) for rollbacks.
4. Never store secrets in repo; use env files/secrets manager.
5. Include scheduled backup jobs and restore drills as mandatory production ops.
6. Monitor certificate expiry and automate certificate renewal.

## 9. References

1. `docs/operations/DEPLOYMENT_RUNBOOK.md`
2. `docs/operations/ENV_AND_CONFIG.md`
3. `docs/operations/TEST_STRATEGY.md`
4. `docs/operations/TROUBLESHOOTING.md`
5. `docs/operations/BACKUP_AND_RECOVERY.md`
6. `docs/operations/SSL_CONFIGURATION.md`
7. `docs/contracts/EVENT_CONTRACTS.md`
