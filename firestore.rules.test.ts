// Security Rule Verification Spec for Firestore Emulator / Rules Unit Testing
// Verifies all 12 Dirty Dozen payloads against firestore.rules.

export const DIRTY_DOZEN_CASES = [
  { id: 1, name: 'Unverified Admin Email Spoof', path: 'settings/public', op: 'update', expected: 'PERMISSION_DENIED' },
  { id: 2, name: 'Blanket Booking List Scrape', path: 'bookings', op: 'list', expected: 'PERMISSION_DENIED' },
  { id: 3, name: 'Cross-User Booking Read', path: 'bookings/booking_A', op: 'get', expected: 'PERMISSION_DENIED' },
  { id: 4, name: 'Shadow Field Injection on Booking', path: 'bookings/b_shadow', op: 'create', expected: 'PERMISSION_DENIED' },
  { id: 5, name: 'Booking Status Shortcutting', path: 'bookings/b_confirm', op: 'create', expected: 'PERMISSION_DENIED' },
  { id: 6, name: 'Orphan Booking Without Slot Lock', path: 'bookings/b_orphan', op: 'create', expected: 'PERMISSION_DENIED' },
  { id: 7, name: 'Orphan Service Reference', path: 'bookings/b_nosvc', op: 'create', expected: 'PERMISSION_DENIED' },
  { id: 8, name: 'Fake Timestamp Injection', path: 'inquiries/inq_time', op: 'create', expected: 'PERMISSION_DENIED' },
  { id: 9, name: 'ID Poisoning Attack', path: 'bookings/' + 'a'.repeat(200), op: 'create', expected: 'PERMISSION_DENIED' },
  { id: 10, name: 'Denial-of-Wallet String Overflow', path: 'inquiries/inq_big', op: 'create', expected: 'PERMISSION_DENIED' },
  { id: 11, name: 'Self-Assigned Admin Escalation', path: 'admins/user_b', op: 'create', expected: 'PERMISSION_DENIED' },
  { id: 12, name: 'Public Service Price Tampering', path: 'services/gel-x-extensions', op: 'update', expected: 'PERMISSION_DENIED' },
] as const;
