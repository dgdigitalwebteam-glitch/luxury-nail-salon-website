import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { OperationType, auth, db, handleFirestoreError } from './firebase';
import { BookedSlot, NailService, SalonSettings } from '../types/salon';

export function buildSlotId(date: string, time: string): string {
  return `${date}_${time.replace(':', '-')}`;
}

export function generateReferenceNumber(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i += 1) {
    suffix += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `AT-${suffix}`;
}

export function buildWhatsAppHref(whatsapp: string, message: string): string {
  const digits = whatsapp.replace(/[^\d]/g, '');
  if (digits.length >= 7) {
    return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
  }
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}

export async function fetchBookedSlotsForDate(date: string): Promise<BookedSlot[]> {
  try {
    const q = query(collection(db, 'bookedSlots'), where('date', '==', date));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<BookedSlot, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, `bookedSlots?date=${date}`);
  }
}

export interface CreateBookingInput {
  customerName: string;
  phone: string;
  email: string;
  service: NailService;
  preferredDate: string;
  preferredTime: string;
  designPreferences: string;
  notes: string;
  settings: SalonSettings;
}

export interface CreateBookingResult {
  bookingId: string;
  referenceNumber: string;
  emailStatus: string;
  whatsappUrl: string;
}

export async function createAppointmentBooking(
  input: CreateBookingInput,
): Promise<CreateBookingResult> {
  const slotId = buildSlotId(input.preferredDate, input.preferredTime);
  const slotRef = doc(db, 'bookedSlots', slotId);

  // Pre-check slot availability
  const existingSlot = await getDoc(slotRef);
  if (existingSlot.exists()) {
    throw new Error('This appointment time slot has just been reserved. Please choose another time.');
  }

  // Ensure the selected service exists in Firestore
  const serviceRef = doc(db, 'services', input.service.id);
  const serviceSnap = await getDoc(serviceRef);
  if (!serviceSnap.exists()) {
    throw new Error(
      'Online booking requires the studio service catalog to be published first in Admin Studio.',
    );
  }

  const bookingRef = doc(collection(db, 'bookings'));
  const referenceNumber = generateReferenceNumber();
  const userId = auth.currentUser?.uid ?? '';

  const batch = writeBatch(db);
  batch.set(slotRef, {
    date: input.preferredDate,
    time: input.preferredTime,
    bookingId: bookingRef.id,
    status: 'Pending',
    createdAt: serverTimestamp(),
  });

  batch.set(bookingRef, {
    referenceNumber,
    customerName: input.customerName.trim(),
    phone: input.phone.trim(),
    email: input.email.trim(),
    serviceId: input.service.id,
    serviceTitle: input.service.title,
    servicePrice: Number(input.service.startingPrice),
    preferredDate: input.preferredDate,
    preferredTime: input.preferredTime,
    slotId,
    designPreferences: input.designPreferences.trim(),
    notes: input.notes.trim(),
    status: 'Pending',
    userId,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    if (msg.toLowerCase().includes('already exists') || msg.toLowerCase().includes('permission')) {
      throw new Error(
        'That time slot is no longer available or could not be reserved. Please pick another slot.',
      );
    }
    handleFirestoreError(error, OperationType.CREATE, `bookings/${bookingRef.id}`);
  }

  // Request server-side confirmation email & formatted WhatsApp link
  let emailStatus = 'not_configured';
  let whatsappUrl = buildWhatsAppHref(
    input.settings.whatsapp,
    `Hello ${input.settings.businessName}, my booking reference is ${referenceNumber} for ${input.service.title} on ${input.preferredDate} at ${input.preferredTime}.`,
  );

  try {
    const resp = await fetch('/api/notifications/booking', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        referenceNumber,
        customerName: input.customerName.trim(),
        email: input.email.trim(),
        serviceTitle: input.service.title,
        preferredDate: input.preferredDate,
        preferredTime: input.preferredTime,
        businessName: input.settings.businessName,
        whatsappNumber: input.settings.whatsapp,
      }),
    });
    if (resp.ok) {
      const data = (await resp.json()) as { emailStatus?: string; whatsappUrl?: string };
      if (data.emailStatus) emailStatus = data.emailStatus;
      if (data.whatsappUrl) whatsappUrl = data.whatsappUrl;
    }
  } catch {
    // Notification failure never invalidates the saved database booking
  }

  return {
    bookingId: bookingRef.id,
    referenceNumber,
    emailStatus,
    whatsappUrl,
  };
}

export async function submitContactInquiry(payload: {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}): Promise<void> {
  const ref = doc(collection(db, 'inquiries'));
  try {
    await setDoc(ref, {
      name: payload.name.trim(),
      email: payload.email.trim(),
      phone: payload.phone.trim(),
      subject: payload.subject.trim(),
      message: payload.message.trim(),
      status: 'New',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `inquiries/${ref.id}`);
  }
}

export async function submitCourseRegistration(payload: {
  fullName: string;
  email: string;
  phone: string;
  courseId: string;
  courseTitle: string;
  experienceLevel: string;
  notes: string;
}): Promise<void> {
  const courseSnap = await getDoc(doc(db, 'courses', payload.courseId));
  if (!courseSnap.exists()) {
    throw new Error(
      'Course registration requires the training catalog to be published first in Admin Studio.',
    );
  }

  const ref = doc(collection(db, 'courseRegistrations'));
  try {
    await setDoc(ref, {
      fullName: payload.fullName.trim(),
      email: payload.email.trim(),
      phone: payload.phone.trim(),
      courseId: payload.courseId,
      courseTitle: payload.courseTitle,
      experienceLevel: payload.experienceLevel,
      notes: payload.notes.trim(),
      status: 'Pending',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `courseRegistrations/${ref.id}`);
  }
}
