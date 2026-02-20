# Customer Feedback System

## 1. Purpose

Define customer feedback behavior for the Node API:

1. collect post-delivery ratings and comments
2. expose user and admin feedback views
3. support moderation/resolution for low-rating cases
4. keep full audit traceability for feedback lifecycle actions

## 2. Scope

In scope:

1. one feedback submission per order per user
2. editable feedback within configured edit window
3. admin/operator feedback list and resolution flow
4. low-rating escalation queue event
5. localized feedback category labels in API responses

Out of scope:

1. external survey vendors
2. NPS email campaign orchestration
3. public storefront review pages

## 3. Endpoints

Authenticated self-service:

1. `POST /api/v1/orders/{orderId}/feedback/`
2. `GET /api/v1/orders/{orderId}/feedback/`
3. `GET /api/v1/feedback/mine/`
4. `PATCH /api/v1/feedback/{feedbackId}/`

Admin/operator:

1. `GET /api/v1/feedback/`
2. `POST /api/v1/feedback/{feedbackId}/resolve/`

## 4. Core Rules

1. feedback is accepted only for eligible completed/delivered orders.
2. each user can submit only one feedback row per order.
3. `rating` must be an integer between configured min/max (default `1..5`).
4. feedback edits are allowed only within `FEEDBACK_EDIT_WINDOW_MINUTES`.
5. low ratings (`<= FEEDBACK_LOW_RATING_THRESHOLD`) enqueue escalation job.
6. resolving feedback requires admin/operator role and writes resolution metadata.
7. all create/update/resolve actions must emit audit records.

## 5. Data Model

1. `customerFeedback`
   - `id`
   - `orderId`
   - `userId`
   - `rating`
   - `comment`
   - `category` (`deliveryDelay|riderBehavior|orderCondition|appExperience|other`)
   - `status` (`open|inReview|resolved|dismissed`)
   - `isEdited`
   - `editedAt`
   - `resolvedAt`
   - `createdAt`

2. `customerFeedbackResolution`
   - `id`
   - `feedbackId`
   - `resolverUserId`
   - `resolutionAction` (`resolved|dismissed`)
   - `resolutionNote`
   - `createdAt`

## 6. API Response Contract Notes

1. feedback list responses include:
   - `count`
   - `pageSize`
   - `currentPage`
   - `results`

2. each feedback item should include:
   - entity ids (`feedbackId`, `orderId`, `userId`)
   - content fields (`rating`, `comment`, `category`)
   - moderation fields (`status`, `resolvedAt`, `resolutionNote`)
   - audit timeline fields (`createdAt`, `updatedAt`, `editedAt`)

## 7. Error Codes

1. `FEEDBACK_DISABLED`
2. `FEEDBACK_NOT_FOUND`
3. `FEEDBACK_ALREADY_SUBMITTED`
4. `FEEDBACK_ORDER_NOT_ELIGIBLE`
5. `FEEDBACK_EDIT_WINDOW_EXPIRED`
6. `FEEDBACK_RATING_OUT_OF_RANGE`
7. `FEEDBACK_RESOLUTION_FORBIDDEN`
8. `FEEDBACK_RESOLUTION_ALREADY_CLOSED`

## 8. Audit Requirements

1. `feedback.created`
2. `feedback.updated`
3. `feedback.resolved`
4. `feedback.escalated`

Include:

- `actorUserId` (or service actor)
- `feedbackId`
- `orderId`
- `rating`
- `status`
- `correlationId`

## 9. Queue and Realtime Integration

Worker jobs:

1. `feedback-escalate`

Socket/internal events:

1. `feedback.created`
2. `feedback.resolved`

Recommended channels:

1. `operator:hub:{hubId}` for operational visibility
2. `user:{userId}` for feedback resolution updates

## 10. Required Configuration

1. `FEEDBACK_ENABLED`
2. `FEEDBACK_REQUIRE_COMPLETED_ORDER`
3. `FEEDBACK_RATING_MIN`
4. `FEEDBACK_RATING_MAX`
5. `FEEDBACK_MAX_COMMENT_LENGTH`
6. `FEEDBACK_EDIT_WINDOW_MINUTES`
7. `FEEDBACK_LOW_RATING_THRESHOLD`
8. `FEEDBACK_AUTO_PUBLISH`

## 11. Test Checklist

1. create feedback succeeds once per user-order pair.
2. duplicate submit is rejected deterministically.
3. create fails for non-eligible order states.
4. rating bounds are enforced for create and patch.
5. edit succeeds only inside edit window.
6. low rating enqueues escalation and writes audit row.
7. admin resolve updates status and writes resolution/audit records.
