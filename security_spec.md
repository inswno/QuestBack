# QuestBack Security Specification

## 1. Data Invariants
1. **Owner-Only Player Profiles**: A `/players/{uid}` document can only be read, created, or updated by `request.auth.uid == uid` with a verified email. No email or phone PII is stored in Firestore.
2. **Bounded Badges & Stats**: `unlockedBadges` must be a list of `<= 10` strings. `xp`, `level`, and counters are strictly bounded integers.
3. **Room Membership Gate**: Subcollections `/cards`, `/memes`, and `/members` under `/rooms/{roomId}` require the parent room to exist and the caller to be the room host or a registered member document in `/rooms/{roomId}/members/{uid}`.
4. **Card Identity & Anonymity**: `authorUid` must strictly equal `request.auth.uid` on create and remain immutable on update. The client UI hides `authorUid` whenever `isAnonymous == true` and renders `displayAlias`.
5. **Terminal State Lock**: Once a card's `status` becomes `'resolved'`, non-host edits are blocked and only `actionPlan` completion is frozen.
6. **Atomic Votes & Reactions**: Upvote creation/deletion writes `/votes/{uid}` and updates `card.upvoteCount` by strictly `+1` or `-1` in the same batch. Same for meme reactions.
7. **Strict Server Timestamps**: Every `createdAt` and `updatedAt` field must strictly match `request.time`.
8. **No Shadow Fields**: Every `create` uses `hasAll` + `hasOnly`; every `update` action branch uses `diff().affectedKeys().hasOnly(...)` combined with the full `isValid[Entity]` validator.
9. **No Blanket List Queries**: `/rooms` only permits `list` where `resource.data.hostUid == request.auth.uid`; users look up rooms via code (`get`) or their own `/players/{uid}/joinedRooms` subcollection.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Identity Spoofing on Player Create**: `{ uid: "victim_uid", ... }` by `attacker_uid` → `PERMISSION_DENIED`.
2. **Shadow Field Injection**: Player update including `isAdmin: true` → `PERMISSION_DENIED`.
3. **Resource Poisoning on Room ID**: `roomId` = 200-char string with spaces/`$` → `PERMISSION_DENIED`.
4. **Unverified Email Write**: Creating a room or card when `email_verified == false` → `PERMISSION_DENIED`.
5. **Cross-User PII/Profile Read**: User A calling `get('/players/userB')` → `PERMISSION_DENIED`.
6. **Orphan Card Create**: Creating a card under non-existent `/rooms/GHOST9/cards/c1` → `PERMISSION_DENIED`.
7. **Author Spoofing on Card**: Creating a feedback card with `authorUid: "someoneElse"` → `PERMISSION_DENIED`.
8. **Fake Initial Upvotes**: Creating a card with `upvoteCount: 999` or `status: 'resolved'` → `PERMISSION_DENIED`.
9. **Client Timestamp Forgery**: Creating a card with `createdAt: 2020-01-01` instead of `request.time` → `PERMISSION_DENIED`.
10. **Non-Member Feedback Read**: Outsider calling `list('/rooms/GUILD7/cards')` without joining → `PERMISSION_DENIED`.
11. **Terminal State Tampering**: Editing `message` of a card whose `status == 'resolved'` → `PERMISSION_DENIED`.
12. **Meme Base64 Blob Injection**: Setting `topText` to 2KB or invalid `templateId` → `PERMISSION_DENIED`.
