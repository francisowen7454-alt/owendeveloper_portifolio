# Firestore Security Specification (`security_spec.md`)

## 1. Data Invariants
1. **Owner-Only PII Read Access**: Client inquiries (`/clientRequests/{requestId}`) contain client names, proposed website names, and business requirements. Only the verified bootstrapped owner (`francisowen.7454@gmail.com` with `email_verified == true`) may `get`, `list`, `update`, or `delete` documents.
2. **Scoped Public Submission**: Prospective clients may `create` a new `/clientRequests/{requestId}` document only when `status` is strictly `'new'`, `isRead` is strictly `false`, `createdAt == request.time`, `recipientEmail == 'francisowen.7454@gmail.com'`, `updatedAt` is absent, and every string/list/number satisfies strict blueprint bounds.
3. **Immutable Lead Content**: Once created, `clientName`, `websiteName`, `businessType`, `websiteType`, `pages`, `integrations`, `answersSummary`, `recommendationsSummary`, `projectTier`, `estimatedBudget`, `estimatedTime`, `recipientEmail`, and `createdAt` cannot be modified. Only the owner may update `status`, `isRead`, and `updatedAt`.
4. **No Shadow Fields**: Both `create` and `update` reject any unexpected keys via `keys().hasOnly(...)` and `affectedKeys().hasOnly(...)`.
5. **No Client-Delegated List Queries**: `allow list` validates `resource.data.recipientEmail == 'francisowen.7454@gmail.com'` directly without any `get()` or `exists()` calls.

## 2. The "Dirty Dozen" Attack Payloads (All Must Fail with PERMISSION_DENIED)
1. **Unauthenticated List Read**: Unauthenticated user calls `list` on `/clientRequests` -> DENIED (`isBootstrappedAdmin()` required).
2. **Non-Admin Authenticated Get**: Random signed-in user (`attacker@gmail.com`) calls `get` on `/clientRequests/req_1` -> DENIED.
3. **Email Spoofing Attack**: Signed-in user with `email == 'francisowen.7454@gmail.com'` and `email_verified == false` calls `list` -> DENIED.
4. **Shadow Field Injection on Create**: Public user submits valid `ClientRequest` plus `isAdmin: true` -> DENIED (`keys().hasOnly(...)`).
5. **Pre-Completed Status Spoofing**: Public user creates `ClientRequest` with `status: 'completed'` or `isRead: true` -> DENIED.
6. **Client-Forged Timestamp**: Public user creates `ClientRequest` with `createdAt` set in the past instead of `serverTimestamp()` (`request.time`) -> DENIED.
7. **ID Poisoning**: Public user targets `/clientRequests/` with a 200-char or symbol-injected ID -> DENIED (`isValidId()`).
8. **Out-of-Bounds Pages Number**: Public user submits `pages: 5000` or `pages: 0` -> DENIED.
9. **Array Type/Size Poisoning**: Public user submits `integrations: [123, 456]` or an array of 50 items -> DENIED.
10. **Oversized String Exhaustion**: Public user sends 50KB string in `answersSummary` -> DENIED (`size() <= 800`).
11. **Wrong Recipient Spoof**: Public user submits `recipientEmail: 'other@example.com'` -> DENIED.
12. **Unprivileged Delete / Update**: Non-admin user calls `update` or `delete` on `/clientRequests/req_1` -> DENIED.
