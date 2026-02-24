# SSL Configuration

## 1. Purpose

Define a standard SSL/TLS configuration for production traffic so API and socket traffic are encrypted in transit.

## 2. Scope

In scope:

1. TLS termination at Nginx.
2. HTTP to HTTPS redirect.
3. Certificate provisioning and rotation process.
4. Validation and troubleshooting checks.

Out of scope:

1. Cloud load-balancer managed TLS details (provider-specific).
2. Application-layer encryption beyond TLS transport.

## 3. Baseline TLS Policy

1. Serve HTTPS on port `443` with valid certificate chain.
2. Redirect all `http://` requests on port `80` to `https://`.
3. Use TLS `1.2` and `1.3` only.
4. Enable HSTS in production after HTTPS is stable.
5. Keep certificate private key outside the repository.

## 4. Certificate Options

1. Let's Encrypt (recommended for internet-facing hosts).
2. Organization CA / internal PKI (private/internal deployments).
3. Managed certificate at edge (cloud LB/CDN), with optional re-encryption to origin.

## 5. Nginx Configuration

Use the SSL example:

- `nginx/nginx.ssl.conf.example`

Key requirements:

1. `server` block on `80` redirects to `https://$host$request_uri`.
2. `server` block on `443 ssl http2` proxies to `api:3000`.
3. Socket.IO upgrade headers are enabled under HTTPS location.
4. Cert paths map to mounted files on host/container.

## 6. Let's Encrypt (Certbot) Example Steps

## 6.1 Obtain certificate

```bash
sudo certbot certonly --nginx \
  -d api.example.com \
  -m ops@example.com \
  --agree-tos \
  --non-interactive
```

## 6.2 Configure Nginx

1. Copy/adapt `nginx/nginx.ssl.conf.example` to active nginx config path.
2. Update domain and cert paths:
   - `/etc/letsencrypt/live/api.example.com/fullchain.pem`
   - `/etc/letsencrypt/live/api.example.com/privkey.pem`

3. Validate and reload:

   ```bash
   nginx -t && sudo systemctl reload nginx
   ```

## 6.3 Renewal

Test renewal:

```bash
sudo certbot renew --dry-run
```

Automate renewal with system timer/cron and post-renew reload hook:

```bash
sudo certbot renew --post-hook "systemctl reload nginx"
```

## 7. Docker/Compose Notes

For containerized Nginx:

1. Mount certificate directory read-only into nginx container.
2. Mount SSL-enabled nginx config.
3. Expose `443` and keep `80` for redirect/acme validation.

Example mount pattern:

1. `/etc/letsencrypt:/etc/letsencrypt:ro`
2. `./nginx/nginx.ssl.conf:/etc/nginx/nginx.conf:ro`

## 8. App and Contract Alignment

1. Set OAuth redirect URIs to `https://...` production callbacks.
2. Ensure client base URLs call `https://` endpoints only.
3. Preserve `X-Forwarded-Proto` handling for secure URL generation.
4. Keep `X-API-Version` and existing request headers unchanged under TLS.

## 9. Validation Checklist

1. `curl -I http://api.example.com` returns `301/308` to HTTPS.
2. `curl -I https://api.example.com/health` returns `200` with valid cert.
3. Certificate expiration is monitored (alert before expiry).
4. Socket connection succeeds over `wss://`.
5. OAuth callback completes on HTTPS domain.

## 10. References

1. `docs/operations/DEVOPS.md`
2. `docs/operations/DEPLOYMENT_RUNBOOK.md`
3. `docs/operations/ENV_AND_CONFIG.md`
4. `docs/operations/TROUBLESHOOTING.md`
