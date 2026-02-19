# API Examples

All examples assume:
- base URL: `http://localhost:3000/api/v1`
- JWT token in `Authorization: Bearer <token>` for protected endpoints
- API version header `X-API-Version: v1` (recommended for all requests; required when strict mode is enabled)

## 1. Login

```bash
curl -X POST http://localhost:3000/api/v1/login/ \
  -H "X-API-Version: v1" \
  -H "Content-Type: application/json" \
  -d '{
    "username": "trust",
    "password": "trust123456",
    "deviceInfo": {
      "deviceName": "Chrome on MacBook",
      "deviceOs": "macOS",
      "appVersion": "web-1.0.0",
      "deviceFingerprint": "fp_8bb0d9f2..."
    }
  }'
```

## 2. Update Rider Availability (manual)

```bash
curl -X PUT "http://localhost:3000/api/v1/riders/19/update-availability/?manual=true" \
  -H "X-API-Version: v1" \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{}'
```

## 3. Create Request

```bash
curl -X POST http://localhost:3000/api/v1/requests/ \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "store": 14,
    "orders": [10281, 10280, 10279]
  }'
```

## 4. Accept Request

```bash
curl -X POST http://localhost:3000/api/v1/requests/123/accept/ \
  -H "Authorization: Bearer <rider-token>"
```

Expected:
- `204` for success
- `409` if already accepted
- `410` if offer expired

## 5. Change Order Status

```bash
curl -X PATCH http://localhost:3000/api/v1/orders/3001/change-status/ \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "status": "returned",
    "reason": 1
  }'
```

## 6. Confirm Order Return

```bash
curl -X PATCH http://localhost:3000/api/v1/orders/3001/confirm-order-return/ \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "notes": "",
    "reason": 2
  }'
```

## 7. Reassign Orders

```bash
curl -X PATCH http://localhost:3000/api/v1/trips/77/reassign-orders/ \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "riderId": 25,
    "orderIds": [3001, 3002]
  }'
```

## 8. Adjust Delivery Fees

```bash
curl -X POST http://localhost:3000/api/v1/stores/adjust-delivery-fees/ \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "storeIds": [1, 2, 3],
    "value": 10,
    "valueType": "percentage"
  }'
```

## 9. Create Invoice

```bash
curl -X POST http://localhost:3000/api/v1/invoices/ \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "store": 3,
    "month": 2,
    "year": 2026,
    "notes": "monthly invoice",
    "invoiceDetails": {
      "orders": [200, 213]
    }
  }'
```

## 10. Calculate Invoice Orders Fee

```bash
curl -X POST http://localhost:3000/api/v1/invoices/calculate-invoice-orders-fee/ \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "storeId": 6,
    "orderIds": [423]
  }'
```

## 11. Error Example

```json
{
  "error": "Request offer expired",
  "code": "REQUEST_OFFER_EXPIRED",
  "details": {
    "requestId": 123
  }
}
```

## 12. Mobile Number Validation Error Example

```json
{
  "error": "Invalid mobile number format",
  "code": "INVALID_MOBILE_NO",
  "details": {
    "field": "mobileNo",
    "expected": "E.164 (+201001234567)"
  }
}
```

## 13. Export Riders Report (CSV)

```bash
curl -X GET "http://localhost:3000/api/v1/riders-report/export?format=csv" \
  -H "Authorization: Bearer <token>"
```

## 14. Export Stores Report (XLSX)

```bash
curl -X GET "http://localhost:3000/api/v1/stores-report/export?format=xlsx" \
  -H "Authorization: Bearer <token>" \
  -o storesReport.xlsx
```

## 15. Export Rider Availability Report (JSON)

```bash
curl -X GET "http://localhost:3000/api/v1/riders-availability-report/export?format=json" \
  -H "Authorization: Bearer <token>"
```

## 16. Social Login Start (Google Redirect)

```bash
curl -X GET "http://localhost:3000/api/v1/auth/social/google/start/?redirectUri=http://localhost:5173/auth/callback"
```

## 17. Social Login Callback (GitHub)

```bash
curl -X GET "http://localhost:3000/api/v1/auth/social/github/callback/?code=oauthCodeHere&state=stateHere"
```

## 18. Social Token Exchange (Google ID Token)

```bash
curl -X POST "http://localhost:3000/api/v1/auth/social/google/exchange/" \
  -H "Content-Type: application/json" \
  -d '{
    "providerToken": "googleIdTokenHere",
    "tokenType": "idToken",
    "redirectUri": "http://localhost:5173/auth/callback",
    "deviceInfo": {
      "deviceName": "Pixel 9",
      "deviceOs": "Android 15",
      "appVersion": "android-2.4.0",
      "deviceFingerprint": "fp_31f9c4a1..."
    }
  }'
```

## 19. Login Response Requiring MFA

```json
{
  "requiresMfa": true,
  "mfaToken": "short_lived_challenge_token",
  "mfaMethods": ["totp", "recoveryCode"]
}
```

## 20. Verify MFA OTP

```bash
curl -X POST "http://localhost:3000/api/v1/mfa/verify/" \
  -H "Content-Type: application/json" \
  -d '{
    "mfaToken": "short_lived_challenge_token",
    "otpCode": "123456"
  }'
```

## 21. Start MFA Enrollment (Authenticated)

```bash
curl -X POST "http://localhost:3000/api/v1/mfa/enroll/start/" \
  -H "Authorization: Bearer <token>"
```

## 22. Verify MFA Enrollment

```bash
curl -X POST "http://localhost:3000/api/v1/mfa/enroll/verify/" \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "otpCode": "123456"
  }'
```

## 23. MFA Recovery Code Fallback

```bash
curl -X POST "http://localhost:3000/api/v1/mfa/recovery/" \
  -H "Content-Type: application/json" \
  -d '{
    "mfaToken": "short_lived_challenge_token",
    "recoveryCode": "AB12CD34"
  }'
```

## 24. Social Login Response Requiring MFA

```json
{
  "provider": "google",
  "requiresMfa": true,
  "mfaToken": "short_lived_challenge_token",
  "mfaMethods": ["totp", "recoveryCode"]
}
```

## 25. List Logged Devices (Authenticated)

```bash
curl -X GET "http://localhost:3000/api/v1/auth/devices/" \
  -H "Authorization: Bearer <token>"
```

## 26. Revoke One Logged Device (Authenticated)

```bash
curl -X DELETE "http://localhost:3000/api/v1/auth/devices/7f64074d-90bc-4d15-9678-f50db176b2c8/" \
  -H "Authorization: Bearer <token>"
```

## 27. Revoke Other Devices (Keep Current)

```bash
curl -X POST "http://localhost:3000/api/v1/auth/devices/revoke-others/" \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "exceptCurrent": true
  }'
```

## 28. Get Loyalty Account (Authenticated)

```bash
curl -X GET "http://localhost:3000/api/v1/loyalty/account/" \
  -H "Authorization: Bearer <token>"
```

## 29. Get Loyalty Ledger (Authenticated)

```bash
curl -X GET "http://localhost:3000/api/v1/loyalty/ledger/?page=1&pageSize=20" \
  -H "Authorization: Bearer <token>"
```

## 30. List Loyalty Rewards (Authenticated)

```bash
curl -X GET "http://localhost:3000/api/v1/loyalty/rewards/" \
  -H "Authorization: Bearer <token>"
```

## 31. Redeem Loyalty Reward (Authenticated)

```bash
curl -X POST "http://localhost:3000/api/v1/loyalty/rewards/3/redeem/" \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "quantity": 1,
    "idempotencyKey": "redeem-3-user-19-20260219"
  }'
```

## 32. Admin Loyalty Adjust

```bash
curl -X POST "http://localhost:3000/api/v1/loyalty/adjust/" \
  -H "Authorization: Bearer <admin-token>" \
  -H "Content-Type: application/json" \
  -d '{
    "userId": 19,
    "pointsDelta": 50,
    "reason": "manual compensation",
    "idempotencyKey": "adjust-19-20260219-01"
  }'
```

## 33. Submit Order Feedback (Authenticated)

```bash
curl -X POST "http://localhost:3000/api/v1/orders/3001/feedback/" \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "rating": 2,
    "comment": "Rider arrived late",
    "category": "deliveryDelay"
  }'
```

## 34. Get Order Feedback (Authenticated)

```bash
curl -X GET "http://localhost:3000/api/v1/orders/3001/feedback/" \
  -H "Authorization: Bearer <token>"
```

## 35. Get My Feedback List (Authenticated)

```bash
curl -X GET "http://localhost:3000/api/v1/feedback/mine/?page=1&pageSize=20" \
  -H "Authorization: Bearer <token>"
```

## 36. Edit Feedback (Authenticated)

```bash
curl -X PATCH "http://localhost:3000/api/v1/feedback/901/" \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "rating": 3,
    "comment": "Issue resolved later",
    "category": "other"
  }'
```

## 37. Admin List Feedback

```bash
curl -X GET "http://localhost:3000/api/v1/feedback/?status=open&ratingMax=2&page=1&pageSize=50" \
  -H "Authorization: Bearer <admin-token>"
```

## 38. Admin Resolve Feedback

```bash
curl -X POST "http://localhost:3000/api/v1/feedback/901/resolve/" \
  -H "Authorization: Bearer <admin-token>" \
  -H "Content-Type: application/json" \
  -d '{
    "resolutionAction": "resolved",
    "resolutionNote": "Store contacted customer and compensated delay."
  }'
```

## 39. Metrics Scrape (Infra)

```bash
curl -X GET "http://localhost:3000/api/v1/metrics/" \
  -H "X-Metrics-Token: <metrics-token>"
```

## 40. Performance Summary (Admin/Operator)

```bash
curl -X GET "http://localhost:3000/api/v1/monitoring/performance/summary/?windowMinutes=15" \
  -H "Authorization: Bearer <admin-token>"
```

## 41. Endpoint Performance Breakdown (Admin/Operator)

```bash
curl -X GET "http://localhost:3000/api/v1/monitoring/performance/endpoints/?windowMinutes=60&limit=20" \
  -H "Authorization: Bearer <admin-token>"
```

## 42. Queue Performance Snapshot (Admin/Operator)

```bash
curl -X GET "http://localhost:3000/api/v1/monitoring/performance/queues/?windowMinutes=15" \
  -H "Authorization: Bearer <admin-token>"
```

## 43. Cache Performance Snapshot (Admin/Operator)

```bash
curl -X GET "http://localhost:3000/api/v1/monitoring/performance/cache/?windowMinutes=15" \
  -H "Authorization: Bearer <admin-token>"
```

## 44. Riders Report Query (Admin/Operator)

```bash
curl -X GET "http://localhost:3000/api/v1/riders-report/?fromDate=2026-02-01&toDate=2026-02-19&hubId=3&page=1&pageSize=20" \
  -H "Authorization: Bearer <admin-token>" \
  -H "Accept-Language: en"
```

## 45. Stores Report Query (Admin/Operator)

```bash
curl -X GET "http://localhost:3000/api/v1/stores-report/?fromDate=2026-02-01&toDate=2026-02-19&hubId=3&page=1&pageSize=20" \
  -H "Authorization: Bearer <admin-token>" \
  -H "Accept-Language: ar"
```

## 46. Rider Availability Report Query (Admin/Operator)

```bash
curl -X GET "http://localhost:3000/api/v1/riders-availability-report/?fromDate=2026-02-01&toDate=2026-02-19&hubId=3&page=1&pageSize=20" \
  -H "Authorization: Bearer <admin-token>"
```

## 47. Create Async Report Export Job

```bash
curl -X POST "http://localhost:3000/api/v1/reports/jobs/" \
  -H "Authorization: Bearer <admin-token>" \
  -H "Content-Type: application/json" \
  -d '{
    "reportType": "riders",
    "format": "xlsx",
    "filters": {
      "fromDate": "2026-02-01",
      "toDate": "2026-02-19",
      "hubId": 3
    }
  }'
```

## 48. Get Async Report Export Job Status

```bash
curl -X GET "http://localhost:3000/api/v1/reports/jobs/2fd99b3b-5fd9-4eb9-8a4b-4473c0db8f2f/" \
  -H "Authorization: Bearer <admin-token>"
```
