# MOVA Security Specification (Firestore)

## Architecture & Data Scope
- **Rich personal data** (Vision Boards, uploaded images, goals, steps, journal entries, weekly reviews) remains **local-first** inside the user's browser IndexedDB (see `src/services/persistence.ts`). No base64 blobs are ever stored in Firestore.
- **Firestore** (`ai-studio-mova-b2ccaf56-641c-4822-9704-ae57b554b8ce`) stores solely the minimal `/users/{userId}` document containing display name, email, optional remote `https://` provider avatar URL, `providerId`, `theme` (`light` | `dark`), `focusYear`, and server timestamps.

## Security Invariants
1. **Default Deny**: All unmatched paths are denied (`allow read, write: if false;`).
2. **No Enumeration**: `list` on `/users/{userId}` is explicitly denied.
3. **Owner-Only PII Isolation**: `get`, `create`, `update`, and `delete` require `request.auth != null && request.auth.uid == userId`.
4. **Verified Writes**: `create`, `update`, and `delete` require `request.auth.token.email_verified == true`.
5. **Immutable Identity & Audit Fields**: `uid` must equal `userId` on create and cannot change on update; `createdAt` must equal `request.time` on create and cannot change on update; `updatedAt` must equal `request.time` on both create and update.
6. **Strict Schema & Bounds**: Exact key allowlist (`hasAll` + `hasOnly`), string length limits, enum enforcement for `theme` and `providerId`, integer range check for `focusYear` (`2024..2035`), and `http(s)://` regex check on `photoURL` to prevent `data:`/`javascript:` injection.
7. **Zero Privilege Escalation**: No client-writable `role`, `isAdmin`, or `plan` fields exist on `/users/{userId}`.

## Dirty Dozen Adversarial Test Cases
1. **Unauthenticated read of `/users/abc`**: DENIED (`request.auth == null`).
2. **User A reading `/users/userB`**: DENIED (`uid != userId`).
3. **User A listing `/users`**: DENIED (`allow list: if false`).
4. **Unverified email/password user creating `/users/{ownUid}`**: DENIED (`email_verified != true`).
5. **Create with mismatched `uid` field**: DENIED (`incoming().uid != userId`).
6. **Create with extra privilege field `{ role: "admin" }`**: DENIED (`hasOnly` check).
7. **Create or update with base64 `photoURL: "data:image/png;base64,..."`**: DENIED (regex `^https?://.*` fails).
8. **Create or update with `javascript:` `photoURL`**: DENIED (regex fails).
9. **Create or update with invalid `theme: "neon"`**: DENIED (enum check fails).
10. **Create or update with out-of-range `focusYear: 9999` or string `"2027"`**: DENIED (type/range check fails).
11. **Update tampering with `createdAt` or `uid`**: DENIED (immutability checks fail).
12. **Create/update with forged client timestamp `updatedAt: 2020-01-01`**: DENIED (`== request.time` fails).
