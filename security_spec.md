# Spirit Tiles: Thai Horror — Firestore Security Specification

## 1. Data Invariants
1. **Strict Ownership (`/users_v2/{userId}`)**: A player's private save document may only be read, created, updated, or deleted by the verified authenticated user whose `request.auth.uid == userId`. Listing `/users_v2` is completely forbidden.
2. **PII Isolation**: `/users_v2/{userId}`, `/leaderboard_v2/{userId}`, `/dailyLeaderboard_v2/{entryId}`, and `/marketListings_v2/{listingId}` never store email addresses, phone numbers, or street addresses. Public data is strictly isolated from private progress.
3. **Monotonic High Score & Speedrun Integrity**: On `/leaderboard_v2/{userId}`, `highestLevel`, `totalStars`, and `totalClears` can never decrease. On `/dailyLeaderboard_v2/{entryId}`, `dateKey` is immutable (`entryId == dateKey + '_' + uid`), and `clearTimeMs` can only improve (never get slower or bypass `1000..3600000`).
4. **Strict Schema & No Shadow Fields**: Every write must pass `isValidUserProgress(incoming())`, `isValidLeaderboardEntry(incoming())`, `isValidDailyEntry(incoming())`, or `isValidMarketListing(incoming())` enforcing `hasAll` and `hasOnly` keys, exact types, map/list size caps, string length caps, and allowlisted enums.
5. **Immutable Audit Fields & Server Timestamps**: `uid`, `createdAt`, `dateKey`, `sellerUid`, `itemId`, and `price` are immutable after creation; `createdAt == request.time` on create and `updatedAt == request.time` on create/update.
6. **Bounded Public Queries**: `/leaderboard_v2`, `/dailyLeaderboard_v2`, and `/marketListings_v2` list queries are capped at `request.query.limit <= 60` and enforce `resource.data` validity.
7. **Atomic Market Economy**: Creating a market listing atomically deducts 1 item from `/users_v2/{sellerUid}`, purchasing atomically deducts `price` Spirit Coins and adds 1 item to `/users_v2/{buyerUid}` while transitioning `status` from `'active'` to `'sold'`, cancelling deletes an `'active'` listing while returning 1 item to `/users_v2/{sellerUid}`, and claiming a `'sold'` listing transitions `status` to `'claimed'` (terminal state) while adding `price` Spirit Coins to `/users_v2/{sellerUid}`.
8. **Legacy Pre-Reset Lockdown**: Retired v1 collections (`/users`, `/leaderboard`, `/dailyLeaderboard`, `/marketListings`) block all reads, creates, and updates; verified owners may only delete their own legacy `/users/{uid}` and `/leaderboard/{uid}` documents during automatic cleanup.

## 2. The "Dirty Dozen" Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Cross-User Profile Read**: User B attempts `get('/users_v2/userA')`.
2. **User Collection Enumeration**: User A attempts `list('/users_v2')`.
3. **Identity Spoofing on Create**: User A attempts `create('/users_v2/userA')` with `uid: 'userB'` or `create('/marketListings_v2/abc')` with `sellerUid: 'userB'`.
4. **Shadow / Ghost Field Injection**: User A attempts `update('/users_v2/userA')` adding `isAdmin: true`, or adds an unknown key into `marketListings_v2`.
5. **Unverified Email Write**: User with `email_verified: false` attempts `create('/marketListings_v2/abc')` or `update('/marketListings_v2/abc')`.
6. **ID Poisoning**: Attacker attempts `create('/marketListings_v2/' + 'a'.repeat(200))` or invalid characters in ID.
7. **String Length & Map/Array Exhaustion (Denial of Wallet)**: User A submits `displayName` of 500 chars, `levelStars` with 1,000 entries, or `claimedChapters` with 200 items.
8. **Invalid Enum Poisoning**: User A submits `avatarBadge: 'evil_script'`, `itemId: 'god_sword'`, or `status: 'hacked'`.
9. **Client Timestamp Forgery**: User A creates `/marketListings_v2/abc` with `updatedAt: Timestamp(1999-01-01)`.
10. **Immutable Field Mutation / Self-Buy**: Seller attempts to buy their own listing (`buyerUid == sellerUid`), mutate `price` after creation, or re-open a `'claimed'` listing.
11. **Out-of-Range / Impossible Value Cheating**: User A submits `hearts: 99`, `potionCount: -5`, `price: 0`, or buys a listing without deducting `price` Spirit Coins from `/users_v2/{buyerUid}` in the same transaction.
12. **Unbounded Market/Leaderboard Scrape**: Attacker runs `list('/marketListings_v2')` without `limit` or with `limit(500)`.
