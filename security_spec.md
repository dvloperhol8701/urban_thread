# URBAN THREAD — Firestore Security Specification (Phase 0)

## 1. Data Invariants
1. A customer profile (`/users/{userId}`) can only be read (`get`), created, or updated by the authenticated user whose `request.auth.uid == userId`. Listing `/users` is strictly denied to prevent PII enumeration.
2. A customer order (`/users/{userId}/orders/{orderId}`) cannot exist without matching `userId == request.auth.uid == path userId`, exact server timestamps (`createdAt == request.time`, `updatedAt == request.time`), initial status `'Confirmed · Preparing Shipment'`, delivery status `'Preparing Shipment'`, and a `paymentStatus` strictly matching `paymentMethod` (`'card'` -> `'Paid (Card / UPI)'`, `'cod'` -> `'Pending (Cash on Delivery)'`).
3. Only the owning user can `get` or `list` orders under `/users/{userId}/orders` (evaluated directly against both path `userId` and `resource.data.userId`).
4. Orders and order line items are immutable from client SDKs (`allow update, delete: if false;`). No user — not even the owner or another customer — can alter prices, totals, statuses, or delete order records.
5. An order line item (`/users/{userId}/orders/{orderId}/items/{itemId}`) must be created atomically alongside its parent order (`existsAfter` check) with `lineTotal == price * qty` (within 0.05 float tolerance).

## 2. The "Dirty Dozen" Attack Payloads (All Must Return `PERMISSION_DENIED`)
1. **Cross-account profile read:** User B calls `get /users/{userA}` -> DENIED (`!isOwner(userId)`).
2. **Global user scraping:** Any user calls `list /users` -> DENIED (`allow list: if false`).
3. **Cross-account order read:** User B calls `get /users/{userA}/orders/UT-100001` -> DENIED.
4. **Cross-account order list:** User B calls `list /users/{userA}/orders` -> DENIED.
5. **Identity spoofing on order create:** User B creates `/users/{userB}/orders/UT-100002` with `userId: userA` -> DENIED (`incoming().userId == userId`).
6. **Shadow field / privilege escalation on profile create:** User A creates `/users/{userA}` with extra field `tier: "Admin"` or `isAdmin: true` -> DENIED (`hasOnly` + `tier == 'Atelier Member'`).
7. **Profile tier tampering on update:** User A updates `/users/{userA}` modifying `tier` or `uid` or `createdAt` -> DENIED (`affectedKeys().hasOnly(...)` + immutability checks).
8. **Order tampering by owner or attacker:** User A or B calls `update /users/{userA}/orders/UT-100001` with `total: 0` or `status: "Delivered"` -> DENIED (`allow update: if false`).
9. **Order deletion by owner or attacker:** User A or B calls `delete /users/{userA}/orders/UT-100001` -> DENIED (`allow delete: if false`).
10. **Forged client timestamp:** User A creates order with `createdAt: Timestamp(2020, 1, 1)` instead of `request.time` -> DENIED (`incoming().createdAt == request.time`).
11. **Payment status forgery:** User A creates order with `paymentMethod: "cod"` and `paymentStatus: "Paid (Card / UPI)"` -> DENIED.
12. **Orphaned / poisoned line item:** User A creates `/users/{userA}/orders/NONEXISTENT/items/0` without parent order in same batch, or with `lineTotal: 1` for `price: 34990, qty: 1`, or with `userId` length > 128 chars -> DENIED (`isValidId` + `existsAfter` + `lineTotal` check).
