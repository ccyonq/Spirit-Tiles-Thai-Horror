# Spirit Tiles: Thai Horror — Firestore Security Specification

## 1. Data Invariants
1. **Strict Ownership (`/users/{userId}`)**: A player's private save document may only be read, created, updated, or deleted by the verified authenticated user whose `request.auth.uid == userId`. Listing `/users` is completely forbidden.
2. **PII Isolation**: Neither `/users/{userId}` nor `/leaderboard/{userId}` stores email addresses, phone numbers, or street addresses. Public leaderboard data is isolated in `/leaderboard/{userId}`.
3. **Monotonic High Score Integrity**: A player's `highestLevel` and `totalClears` on `/leaderboard/{userId}` can never decrease on update, and must remain within valid bounds (`1..9999`, `0..1000000`).
4. **Strict Schema & No Shadow Fields**: Every write must pass `isValidUserProgress(incoming())` or `isValidLeaderboardEntry(incoming())` enforcing `hasAll` and `hasOnly` keys, exact types, string length caps, and allowlisted enums.
5. **Immutable Audit Fields & Server Timestamps**: `uid` and `createdAt` are immutable after creation; `createdAt == request.time` on create and `updatedAt == request.time` on create/update.
6. **Bounded Public Leaderboard Queries**: `/leaderboard` list queries are capped at `request.query.limit <= 60` to prevent full-collection scraping while supporting Top 50 rankings with client tie-breaking.

## 2. The "Dirty Dozen" Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Cross-User Profile Read**: User B attempts `get('/users/userA')`.
2. **User Collection Enumeration**: User A attempts `list('/users')`.
3. **Identity Spoofing on Create**: User A attempts `create('/users/userA')` with `uid: 'userB'`.
4. **Shadow / Ghost Field Injection**: User A attempts `update('/users/userA')` adding `isAdmin: true`.
5. **Unverified Email Write**: User with `email_verified: false` attempts `create('/leaderboard/userA')`.
6. **ID Poisoning**: Attacker attempts `create('/leaderboard/' + 'a'.repeat(200))` or ID with spaces/slashes.
7. **String Length Exhaustion (Denial of Wallet)**: User A submits `displayName` of 500 chars or `photoURL` of 2,000 chars.
8. **Invalid Enum Poisoning**: User A submits `avatarBadge: 'evil_script'` or `lang: 'xx'`.
9. **Client Timestamp Forgery**: User A creates `/leaderboard/userA` with `updatedAt: Timestamp(1999-01-01)` to cheat tie-breaking.
10. **Immutable Field Mutation**: User A updates `/leaderboard/userA` attempting to alter `createdAt` or `uid`.
11. **Level Regression / Out-of-Range Cheating**: User A updates `/leaderboard/userA` with `highestLevel: 999999` or negative `rewindCount: -5`.
12. **Unbounded Leaderboard Scrape**: Attacker runs `list('/leaderboard')` without `limit` or with `limit(500)`.
