# Security Specification & Threat Model

## 1. Data Invariants
1. **PII Isolation**: Customer PII (`customerName`, `email`, `phone`, `notes`) inside `bookings`, `inquiries`, and `courseRegistrations` may NEVER be listed or fetched by unauthenticated users or non-admin users (except an authenticated user reading their own `bookings` where `resource.data.userId == request.auth.uid`).
2. **Atomic Double-Booking Prevention**: Creating a booking in `/bookings/{bookingId}` MUST atomically create a corresponding `/bookedSlots/{slotId}` lock document in the same batch (`existsAfter`), where `slotId` is strictly formatted `YYYY-MM-DD_HH-mm` and contains zero PII.
3. **Immutable Audit & Ownership**: Once created, `bookings.createdAt`, `bookings.userId`, `bookings.referenceNumber`, and `bookings.slotId` cannot be altered; non-admin callers cannot update or delete bookings, services, gallery items, courses, testimonials, or salon settings.
4. **Admin Bootstrapping & Spoof Resistance**: Admin checks strictly verify `request.auth != null && request.auth.token.email_verified == true` before matching the owner email or checking `/admins/$(request.auth.uid)`.
5. **Bounded Payloads & Key Whitelists**: Every collection validates required keys (`hasAll`), forbids shadow fields (`hasOnly`), enforces `.size()` limits on all strings and arrays, validates document IDs with `isValidId()`, and binds `createdAt`/`updatedAt` to `request.time`.

## 2. Dirty Dozen Attack Payloads (Expected: PERMISSION_DENIED)
1. **Unverified Admin Email Spoof**: Sign in with matching admin email where `email_verified: false` -> attempt write to `/settings/public` -> DENIED.
2. **Blanket Booking List Scrape**: Unauthenticated or non-admin signed-in user executes `list` on `/bookings` without `userId == auth.uid` -> DENIED.
3. **Cross-User Booking Read**: Signed-in user `user_B` attempts `get` on `/bookings/booking_A` owned by `user_A` -> DENIED.
4. **Shadow Field Injection on Booking**: Guest creates booking with extra `"isAdminApproved": true` field -> DENIED by `hasOnly`.
5. **Booking Status Shortcutting**: Guest creates booking with `status: "Confirmed"` instead of `"Pending"` -> DENIED.
6. **Orphan Booking Without Slot Lock**: Guest creates `/bookings/b1` without atomically creating `/bookedSlots/2026-12-15_10-00` -> DENIED by `existsAfter`.
7. **Orphan Service Reference**: Guest creates booking pointing to non-existent `serviceId: "fake_service_999"` -> DENIED by `exists()`.
8. **Fake Timestamp Injection**: Guest creates inquiry with backdated `createdAt` instead of `request.time` -> DENIED.
9. **ID Poisoning Attack**: Attacker attempts `create` on `/bookings/<1500_char_junk_id>` -> DENIED by `isValidId`.
10. **Denial-of-Wallet String Overflow**: Attacker submits 50KB `message` in `/inquiries` -> DENIED by `size() <= 1000`.
11. **Self-Assigned Admin Escalation**: Non-admin user attempts `create` on `/admins/<their_uid>` with `role: "admin"` -> DENIED.
12. **Public Service Price Tampering**: Non-admin user attempts `update` on `/services/gel-x-extensions` changing `startingPrice` to `1` -> DENIED.
