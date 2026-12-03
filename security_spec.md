# Spirit Tiles: Thai Horror — Firestore Security Specification

## 1. Data Invariants
1. **Strict Ownership (`/users/{userId}`)**: A player's private save document may only be read, created, updated, or deleted by the verified authenticated user whose `request.auth.uid == userId`. Listing `/users` is completely forbidden.
2. **PII Isolation**: `/users/{userId}`, `/leaderboard/{userId}`, and `/dailyLeaderboard/{entryId}` never store email addresses, phone numbers, or street addresses. Public leaderboard data is strictly isolated from private progress.
3. **Monotonic High Score & Speedrun Integrity**: On `/leaderboard/{userId}`, `highestLevel` and `totalClears` can never decrease. On `/dailyLeaderboard/{entryId}`, `dateKey` is immutable (`entryId == dateKey + '_' + uid`), and `clearTimeMs` can only improve (never get slower or bypass `1000..3600000`).
4. **Strict Schema & No Shadow Fields**: Every write must pass `isValidUserProgress(incoming())`, `isValidLeaderboardEntry(incoming())`, or `isValidDailyEntry(incoming())` enforcing `hasAll` and `hasOnly` keys, exact types, map/list size caps, string length caps, and allowlisted enums.
5. **Immutable Audit Fields & Server Timestamps**: `uid`, `createdAt`, and daily `dateKey` are immutable after creation; `createdAt == request.time` on create and `updatedAt == request.time` on create/update.
6. **Bounded Public Leaderboard Queries**: `/leaderboard` and `/dailyLeaderboard` list queries are capped at `request.query.limit <= 60` and enforce `resource.data` validity.

## 2. The "Dirty Dozen" Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Cross-User Profile Read**: User B attempts `get('/users/userA')`.
2. **User Collection Enumeration**: User A attempts `list('/users')`.
3. **Identity Spoofing on Create**: User A attempts `create('/users/userA')` with `uid: 'userB'` or `create('/dailyLeaderboard/2026-12-03_userB')`.
4. **Shadow / Ghost Field Injection**: User A attempts `update('/users/userA')` adding `isAdmin: true`, or adds an unknown key into `banishedCounts`.
5. **Unverified Email Write**: User with `email_verified: false` attempts `create('/leaderboard/userA')` or `create('/dailyLeaderboard/2026-12-03_userA')`.
6. **ID Poisoning**: Attacker attempts `create('/leaderboard/' + 'a'.repeat(200))` or mismatched daily doc ID (`wrong_id`).
7. **String Length & Map/Array Exhaustion (Denial of Wallet)**: User A submits `displayName` of 500 chars, `levelStars` with 1,000 entries, or `claimedChapters` with 200 items.
8. **Invalid Enum Poisoning**: User A submits `avatarBadge: 'evil_script'` or `lang: 'xx'`.
9. **Client Timestamp Forgery**: User A creates `/dailyLeaderboard/2026-12-03_userA` with `updatedAt: Timestamp(1999-01-01)`.
10. **Immutable Field Mutation**: User A updates `/dailyLeaderboard/2026-12-03_userA` attempting to alter `dateKey`, `createdAt`, or `uid`.
11. **Out-of-Range / Impossible Value Cheating**: User A submits `clearTimeMs: 50`, `highestLevel: 999999`, `spiritCoins: 9999999`, or negative `pocketCount: -5`.
12. **Unbounded Leaderboard Scrape**: Attacker runs `list('/dailyLeaderboard')` without `limit` or with `limit(500)`.
