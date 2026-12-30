# Security Specification & Payload-First TDD

## 1. Data Invariants
1. **Identity Isolation**: Every `UserProfile`, `Deck`, and `Flashcard` belongs strictly to a single authenticated and email-verified user (`request.auth.uid == userId` and `ownerId == request.auth.uid`). No cross-user reads, lists, writes, or deletes are permitted.
2. **Valid Subject & Card State**: Every `Deck` must have `subjectId` in `['kurdish', 'english', 'arabic', 'history', 'geography', 'economics', 'math']`. Every `Flashcard` must have `status` in `['learning', 'mastered']`.
3. **Referential Integrity**: A `Flashcard` under `/users/{userId}/decks/{deckId}/cards/{cardId}` must have `deckId == deckId`, `ownerId == userId`, and the parent deck must exist (`existsAfter`).
4. **Temporal & Immutable Integrity**: `createdAt` must equal `request.time` on creation and never change on update. `updatedAt` must equal `request.time` on creation and update. Ownership and ID fields (`uid`, `id`, `ownerId`, `deckId`) are immutable.
5. **Strict Key & Size Boundaries**: Shadow fields and oversized payloads (> maxLength) are rejected via `hasAll` / `hasOnly` and `.size()` checks.

## 2. The "Dirty Dozen" Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Unauthenticated Write**: Creating a deck with `request.auth == null`.
2. **Unverified Email Write**: Creating a deck with `request.auth.token.email_verified == false`.
3. **Cross-Tenant User Read**: User A reading `/users/userB`.
4. **Identity Spoofing on Deck Create**: User A creating `/users/userA/decks/d1` with `ownerId: "userB"`.
5. **Shadow Field Injection on Deck**: Sending `{ ...validDeck, isAdmin: true }`.
6. **Invalid Subject Enum**: Creating a deck with `subjectId: "islamic"`.
7. **ID Poisoning**: Creating a deck with `deckId` containing spaces, slashes, or 200+ characters.
8. **Oversized Flashcard Front/Back**: Creating a card with `front` > 800 chars or `back` > 1500 chars.
9. **Immutable Timestamp Tampering**: Updating a deck and attempting to modify `createdAt` or `ownerId`.
10. **Client-Forged Timestamp**: Creating a deck with a backdated `createdAt` instead of `request.time`.
11. **Orphaned Card Write**: Creating a card under a non-existent `deckId`.
12. **Blanket User List / Cross-User Deck List**: Querying `/users` or `/users/userB/decks` as User A.
