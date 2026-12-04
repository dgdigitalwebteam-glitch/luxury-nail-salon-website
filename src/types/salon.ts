export type ServiceCategory = 'Extensions' | 'Natural Care' | 'Spa Pedicure' | 'Nail Art';

export type GalleryCategory =
  | 'French Nails'
  | 'Chrome Nails'
  | 'Minimalist Nails'
  | 'Bridal Nails'
  | 'Luxury Nail Art'
  | 'Gel-X Designs'
  | 'Seasonal Designs';

export type BookingStatus = 'Pending' | 'Confirmed' | 'Completed' | 'Cancelled';

export interface SalonSettings {
  businessName: string;
  ownerName: string;
  location: string;
  addressLine: string;
  phone: string;
  whatsapp: string;
  email: string;
  instagramUrl: string;
  facebookUrl: string;
  openingHours: string;
  mapLat: number;
  mapLng: number;
  heroHeadline: string;
  heroSubheading: string;
  aboutStory: string;
  hygienePhilosophy: string;
  gaMeasurementId: string;
  updatedAt?: unknown;
}

export interface NailService {
  id: string;
  title: string;
  slug: string;
  category: ServiceCategory;
  description: string;
  included: string[];
  startingPrice: number;
  durationMinutes: number;
  imageUrl: string;
  featured: boolean;
  sortOrder: number;
  active: boolean;
  updatedAt?: unknown;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: GalleryCategory;
  caption: string;
  imageUrl: string;
  isPlaceholder: boolean;
  sortOrder: number;
  createdAt?: unknown;
}

export interface Booking {
  id: string;
  referenceNumber: string;
  customerName: string;
  phone: string;
  email: string;
  serviceId: string;
  serviceTitle: string;
  servicePrice: number;
  preferredDate: string;
  preferredTime: string;
  slotId: string;
  designPreferences: string;
  notes: string;
  status: BookingStatus;
  userId: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface BookedSlot {
  id: string;
  date: string;
  time: string;
  bookingId: string;
  status: 'Pending' | 'Confirmed';
  createdAt?: unknown;
}

export interface TrainingCourse {
  id: string;
  title: string;
  description: string;
  duration: string;
  price: number;
  level: string;
  syllabus: string[];
  active: boolean;
  sortOrder: number;
  updatedAt?: unknown;
}

export interface CourseRegistration {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  courseId: string;
  courseTitle: string;
  experienceLevel: string;
  notes: string;
  status: 'Pending' | 'Confirmed' | 'Archived';
  createdAt?: unknown;
}

export interface Testimonial {
  id: string;
  customerName: string;
  rating: number;
  review: string;
  visitDate: string;
  serviceTag: string;
  isSamplePlaceholder: boolean;
  published: boolean;
  createdAt?: unknown;
}

export interface Inquiry {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: 'New' | 'Replied' | 'Archived';
  createdAt?: unknown;
}

export const GALLERY_CATEGORIES: GalleryCategory[] = [
  'French Nails',
  'Chrome Nails',
  'Minimalist Nails',
  'Bridal Nails',
  'Luxury Nail Art',
  'Gel-X Designs',
  'Seasonal Designs',
];

export const STUDIO_TIME_SLOTS: { value: string; label: string }[] = [
  { value: '10:00', label: '10:00 AM' },
  { value: '11:30', label: '11:30 AM' },
  { value: '13:00', label: '1:00 PM' },
  { value: '14:30', label: '2:30 PM' },
  { value: '16:00', label: '4:00 PM' },
  { value: '17:30', label: '5:30 PM' },
];
