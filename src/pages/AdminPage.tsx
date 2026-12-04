import { useEffect, useState } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  CalendarCheck,
  Check,
  Image as ImageIcon,
  LogIn,
  LogOut,
  Plus,
  RefreshCw,
  ShieldAlert,
  Trash2,
  X,
} from 'lucide-react';
import { SalonImage } from '../components/SalonImage';
import { useSalon } from '../context/SalonContext';
import { SALON_IMAGES } from '../data/defaults';
import { OperationType, db, handleFirestoreError } from '../lib/firebase';
import { buildWhatsAppHref } from '../lib/salonApi';
import {
  Booking,
  BookingStatus,
  CourseRegistration,
  GALLERY_CATEGORIES,
  GalleryCategory,
  Inquiry,
  NailService,
  SalonSettings,
  ServiceCategory,
  Testimonial,
  TrainingCourse,
} from '../types/salon';

type AdminTab =
  | 'appointments'
  | 'services'
  | 'gallery'
  | 'courses'
  | 'testimonials'
  | 'inquiries'
  | 'settings';

export function AdminPage() {
  const {
    user,
    authReady,
    isAdmin,
    settings,
    services,
    gallery,
    courses,
    testimonials,
    signInWithGoogle,
    signOut,
    seedStarterCatalog,
  } = useSalon();

  const [activeTab, setActiveTab] = useState<AdminTab>('appointments');
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [registrations, setRegistrations] = useState<CourseRegistration[]>([]);
  const [statusFilter, setStatusFilter] = useState<'All' | BookingStatus>('All');
  const [feedback, setFeedback] = useState<string | null>(null);

  // Settings form state
  const [settingsForm, setSettingsForm] = useState<SalonSettings>(settings);
  const [savingSettings, setSavingSettings] = useState(false);

  // New Service form
  const [newSvcTitle, setNewSvcTitle] = useState('');
  const [newSvcCat, setNewSvcCat] = useState<ServiceCategory>('Natural Care');
  const [newSvcPrice, setNewSvcPrice] = useState('65');
  const [newSvcDuration, setNewSvcDuration] = useState('60');
  const [newSvcDesc, setNewSvcDesc] = useState('');

  // New Gallery form
  const [newGalTitle, setNewGalTitle] = useState('');
  const [newGalCat, setNewGalCat] = useState<GalleryCategory>('Luxury Nail Art');
  const [newGalUrl, setNewGalUrl] = useState<string>(SALON_IMAGES.sculpturalArt);
  const [newGalCaption, setNewGalCaption] = useState('');
  const [newGalPlaceholder, setNewGalPlaceholder] = useState(false);

  // New Course form
  const [newCourseTitle, setNewCourseTitle] = useState('');
  const [newCoursePrice, setNewCoursePrice] = useState('450');
  const [newCourseDuration, setNewCourseDuration] = useState('1 Day · 6 Hours');
  const [newCourseLevel, setNewCourseLevel] = useState('All Levels');
  const [newCourseDesc, setNewCourseDesc] = useState('');

  // New Testimonial form
  const [newRevName, setNewRevName] = useState('');
  const [newRevRating, setNewRevRating] = useState('5');
  const [newRevText, setNewRevText] = useState('');
  const [newRevDate, setNewRevDate] = useState('December 2026');
  const [newRevService, setNewRevService] = useState('BIAB Nails');

  useEffect(() => {
    setSettingsForm(settings);
  }, [settings]);

  useEffect(() => {
    if (!authReady || !isAdmin) return;

    const unsubBookings = onSnapshot(
      query(collection(db, 'bookings'), orderBy('createdAt', 'desc')),
      (snap) => {
        setBookings(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Booking, 'id'>) })));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'bookings'),
    );

    const unsubInquiries = onSnapshot(
      query(collection(db, 'inquiries'), orderBy('createdAt', 'desc')),
      (snap) => {
        setInquiries(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Inquiry, 'id'>) })));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'inquiries'),
    );

    const unsubRegs = onSnapshot(
      query(collection(db, 'courseRegistrations'), orderBy('createdAt', 'desc')),
      (snap) => {
        setRegistrations(
          snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<CourseRegistration, 'id'>),
          })),
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'courseRegistrations'),
    );

    return () => {
      unsubBookings();
      unsubInquiries();
      unsubRegs();
    };
  }, [authReady, isAdmin]);

  const notify = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(null), 4000);
  };

  if (!authReady) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-24 text-center text-sm text-[#5C534E]">
        Verifying studio session...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-lg mx-auto px-6 py-24">
        <div className="bg-white border border-[#E8D8CD] rounded-2xl p-8 sm:p-10 text-center space-y-6">
          <p className="text-xs text-[#7A1F3D] font-medium tracking-wider uppercase">
            Private Studio Management
          </p>
          <h1 className="font-display text-4xl font-medium text-[#25211F]">Admin Studio</h1>
          <p className="text-sm text-[#5C534E] leading-relaxed">
            Sign in with your authorized studio administrator Google account to manage appointments,
            pricing, gallery items, training courses, and business details.
          </p>
          <button
            type="button"
            onClick={() => void signInWithGoogle()}
            className="inline-flex items-center justify-center gap-2.5 w-full py-3.5 px-6 rounded-lg bg-[#7A1F3D] text-white text-sm font-medium hover:bg-[#5F162E] transition-colors cursor-pointer"
          >
            <LogIn className="w-4 h-4" />
            Sign in with Google
          </button>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="max-w-lg mx-auto px-6 py-24">
        <div className="bg-white border border-[#E8D8CD] rounded-2xl p-8 text-center space-y-5">
          <ShieldAlert className="w-8 h-8 text-[#7A1F3D] mx-auto" />
          <h1 className="font-display text-3xl font-medium text-[#25211F]">
            Administrator Access Required
          </h1>
          <p className="text-sm text-[#5C534E] leading-relaxed">
            Signed in as <strong>{user.email}</strong>. This account does not have studio
            administrator permissions.
          </p>
          <button
            type="button"
            onClick={() => void signOut()}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg border border-[#E8D8CD] text-sm font-medium text-[#25211F] hover:bg-[#FAF7F2] cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </div>
    );
  }

  const updateBookingStatus = async (booking: Booking, nextStatus: BookingStatus) => {
    try {
      const batch = writeBatch(db);
      batch.update(doc(db, 'bookings', booking.id), {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });

      const slotRef = doc(db, 'bookedSlots', booking.slotId);
      if (nextStatus === 'Confirmed') {
        batch.set(
          slotRef,
          {
            date: booking.preferredDate,
            time: booking.preferredTime,
            bookingId: booking.id,
            status: 'Confirmed',
            createdAt: serverTimestamp(),
          },
          { merge: false },
        );
      } else if (nextStatus === 'Cancelled' || nextStatus === 'Completed') {
        batch.delete(slotRef);
      }

      await batch.commit();
      notify(`Appointment ${booking.referenceNumber} marked as ${nextStatus}.`);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `bookings/${booking.id}`);
    }
  };

  const deleteBooking = async (booking: Booking) => {
    try {
      const batch = writeBatch(db);
      batch.delete(doc(db, 'bookings', booking.id));
      batch.delete(doc(db, 'bookedSlots', booking.slotId));
      await batch.commit();
      notify(`Appointment ${booking.referenceNumber} removed.`);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `bookings/${booking.id}`);
    }
  };

  const updateService = async (svc: NailService, patch: Partial<NailService>) => {
    try {
      const merged = { ...svc, ...patch };
      await setDoc(doc(db, 'services', svc.id), {
        title: merged.title,
        slug: merged.slug,
        category: merged.category,
        description: merged.description,
        included: merged.included,
        startingPrice: Number(merged.startingPrice),
        durationMinutes: Math.round(Number(merged.durationMinutes)),
        imageUrl: merged.imageUrl,
        featured: Boolean(merged.featured),
        sortOrder: Math.round(Number(merged.sortOrder)),
        active: Boolean(merged.active),
        updatedAt: serverTimestamp(),
      });
      notify(`Saved changes to ${merged.title}.`);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `services/${svc.id}`);
    }
  };

  const handleCreateService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSvcTitle.trim() || newSvcDesc.trim().length < 10) {
      notify('Please enter a service title and description (min 10 characters).');
      return;
    }
    const slug = newSvcTitle
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const id = slug || `service-${Date.now()}`;
    try {
      await setDoc(doc(db, 'services', id), {
        title: newSvcTitle.trim(),
        slug: id,
        category: newSvcCat,
        description: newSvcDesc.trim(),
        included: ['Consultation & nail prep', 'Signature studio finish'],
        startingPrice: Number(newSvcPrice) || 50,
        durationMinutes: Math.round(Number(newSvcDuration) || 60),
        imageUrl: SALON_IMAGES.heroManicure,
        featured: false,
        sortOrder: services.length + 1,
        active: true,
        updatedAt: serverTimestamp(),
      });
      setNewSvcTitle('');
      setNewSvcDesc('');
      notify(`Added service "${newSvcTitle.trim()}".`);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `services/${id}`);
    }
  };

  const handleAddGalleryItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGalTitle.trim() || !newGalUrl.trim()) {
      notify('Please enter an image title and URL.');
      return;
    }
    const id = `gal-${Date.now()}`;
    try {
      await setDoc(doc(db, 'gallery', id), {
        title: newGalTitle.trim(),
        category: newGalCat,
        caption: newGalCaption.trim(),
        imageUrl: newGalUrl.trim(),
        isPlaceholder: newGalPlaceholder,
        sortOrder: gallery.length + 1,
        createdAt: serverTimestamp(),
      });
      setNewGalTitle('');
      setNewGalCaption('');
      notify('Added new gallery image.');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `gallery/${id}`);
    }
  };

  const handleAddCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCourseTitle.trim() || newCourseDesc.trim().length < 10) {
      notify('Please enter a course title and description.');
      return;
    }
    const id = `course-${Date.now()}`;
    try {
      await setDoc(doc(db, 'courses', id), {
        title: newCourseTitle.trim(),
        description: newCourseDesc.trim(),
        duration: newCourseDuration.trim(),
        price: Number(newCoursePrice) || 400,
        level: newCourseLevel.trim(),
        syllabus: ['Hands-on studio instruction', 'Kit & hygiene checklist'],
        active: true,
        sortOrder: courses.length + 1,
        updatedAt: serverTimestamp(),
      });
      setNewCourseTitle('');
      setNewCourseDesc('');
      notify('Added training course.');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `courses/${id}`);
    }
  };

  const handleAddTestimonial = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRevName.trim() || newRevText.trim().length < 5) {
      notify('Please provide client name and review text.');
      return;
    }
    const id = `rev-${Date.now()}`;
    try {
      await setDoc(doc(db, 'testimonials', id), {
        customerName: newRevName.trim(),
        rating: Math.min(5, Math.max(1, Math.round(Number(newRevRating) || 5))),
        review: newRevText.trim(),
        visitDate: newRevDate.trim() || 'Recent Visit',
        serviceTag: newRevService.trim(),
        isSamplePlaceholder: false,
        published: true,
        createdAt: serverTimestamp(),
      });
      setNewRevName('');
      setNewRevText('');
      notify('Published client testimonial.');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `testimonials/${id}`);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      await setDoc(doc(db, 'settings', 'public'), {
        businessName: settingsForm.businessName.trim() || '[NAIL SALON NAME]',
        ownerName: settingsForm.ownerName.trim() || '[OWNER NAME]',
        location: settingsForm.location.trim() || '[CITY, STATE, COUNTRY]',
        addressLine: settingsForm.addressLine.trim() || '[STREET ADDRESS]',
        phone: settingsForm.phone.trim() || '[PHONE NUMBER]',
        whatsapp: settingsForm.whatsapp.trim() || '[WHATSAPP NUMBER]',
        email: settingsForm.email.trim() || '[BUSINESS EMAIL]',
        instagramUrl: settingsForm.instagramUrl.trim(),
        facebookUrl: settingsForm.facebookUrl.trim(),
        openingHours: settingsForm.openingHours.trim(),
        mapLat: Number(settingsForm.mapLat) || 40.7128,
        mapLng: Number(settingsForm.mapLng) || -74.006,
        heroHeadline: settingsForm.heroHeadline.trim(),
        heroSubheading: settingsForm.heroSubheading.trim(),
        aboutStory: settingsForm.aboutStory.trim(),
        hygienePhilosophy: settingsForm.hygienePhilosophy.trim(),
        gaMeasurementId: settingsForm.gaMeasurementId.trim(),
        updatedAt: serverTimestamp(),
      });
      notify('Saved website settings and business contact details.');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, 'settings/public');
    } finally {
      setSavingSettings(false);
    }
  };

  const filteredBookings =
    statusFilter === 'All' ? bookings : bookings.filter((b) => b.status === statusFilter);
  const pendingCount = bookings.filter((b) => b.status === 'Pending').length;
  const confirmedTotal = bookings
    .filter((b) => b.status === 'Confirmed' || b.status === 'Completed')
    .reduce((acc, b) => acc + (b.servicePrice || 0), 0);
  const newInquiriesCount = inquiries.filter((i) => i.status === 'New').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-12 space-y-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E8D8CD] pb-6">
        <div>
          <p className="text-xs text-[#7A1F3D] font-medium tracking-wider uppercase">
            Private Management Portal
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-medium text-[#25211F] mt-1">
            Studio Admin Dashboard
          </h1>
          <p className="text-xs text-[#5C534E] mt-1">Signed in as {user.email}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => {
              void seedStarterCatalog().then(() => notify('Synced starter catalog to database.'));
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#E8D8CD] bg-white text-xs font-medium text-[#25211F] hover:bg-[#FAF7F2] cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Sync Starter Catalog
          </button>
          <button
            type="button"
            onClick={() => void signOut()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#E8D8CD] bg-white text-xs font-medium text-[#25211F] hover:bg-[#FAF7F2] cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </div>

      {feedback && (
        <div className="rounded-xl border border-[#7A1F3D]/30 bg-white px-5 py-3.5 text-sm text-[#7A1F3D] flex items-center gap-2">
          <CalendarCheck className="w-4 h-4 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {/* Analytics Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white border border-[#E8D8CD] rounded-2xl p-5">
          <p className="text-xs text-[#5C534E]">Total Bookings</p>
          <p className="font-display text-3xl font-semibold text-[#25211F] mt-1 tabular-nums">
            {bookings.length}
          </p>
        </div>
        <div className="bg-white border border-[#E8D8CD] rounded-2xl p-5">
          <p className="text-xs text-[#5C534E]">Pending Requests</p>
          <p className="font-display text-3xl font-semibold text-[#7A1F3D] mt-1 tabular-nums">
            {pendingCount}
          </p>
        </div>
        <div className="bg-white border border-[#E8D8CD] rounded-2xl p-5">
          <p className="text-xs text-[#5C534E]">Confirmed Est. Value</p>
          <p className="font-display text-3xl font-semibold text-[#25211F] mt-1 tabular-nums">
            ${confirmedTotal}
          </p>
        </div>
        <div className="bg-white border border-[#E8D8CD] rounded-2xl p-5">
          <p className="text-xs text-[#5C534E]">Unread Inquiries</p>
          <p className="font-display text-3xl font-semibold text-[#25211F] mt-1 tabular-nums">
            {newInquiriesCount}
          </p>
        </div>
      </div>

      {/* Section Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[#E8D8CD] pb-4">
        {(
          [
            ['appointments', 'Appointments'],
            ['services', 'Services & Pricing'],
            ['gallery', 'Gallery'],
            ['courses', 'Courses & Students'],
            ['testimonials', 'Testimonials'],
            ['inquiries', 'Inquiries'],
            ['settings', 'Business & Content'],
          ] as [AdminTab, string][]
        ).map(([tabId, label]) => (
          <button
            key={tabId}
            type="button"
            onClick={() => setActiveTab(tabId)}
            className={`px-4 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === tabId
                ? 'bg-[#7A1F3D] text-white'
                : 'bg-white border border-[#E8D8CD] text-[#25211F] hover:bg-[#F3EDE3]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* TAB 1: APPOINTMENTS */}
      {activeTab === 'appointments' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            {(['All', 'Pending', 'Confirmed', 'Completed', 'Cancelled'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                  statusFilter === st
                    ? 'bg-[#25211F] text-white'
                    : 'bg-white border border-[#E8D8CD] text-[#5C534E]'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          {filteredBookings.length === 0 ? (
            <div className="bg-white border border-[#E8D8CD] rounded-2xl p-10 text-center text-sm text-[#5C534E]">
              No appointments match the selected filter.
            </div>
          ) : (
            <div className="space-y-4">
              {filteredBookings.map((b) => (
                <div
                  key={b.id}
                  className="bg-white border border-[#E8D8CD] rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#5C534E]">
                      <span className="font-mono font-semibold text-[#7A1F3D] tabular-nums">
                        {b.referenceNumber}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-medium text-[#25211F]">{b.status}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {b.preferredDate} at {b.preferredTime}
                      </span>
                    </div>
                    <h3 className="font-display text-2xl font-medium text-[#25211F]">
                      {b.customerName} — {b.serviceTitle}
                    </h3>
                    <p className="text-xs text-[#5C534E]">
                      {b.phone} · {b.email} · Est. ${b.servicePrice}
                    </p>
                    {b.designPreferences && (
                      <p className="text-xs text-[#25211F]">Design: {b.designPreferences}</p>
                    )}
                    {b.notes && <p className="text-xs text-[#5C534E]">Notes: {b.notes}</p>}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {b.status !== 'Confirmed' && (
                      <button
                        type="button"
                        onClick={() => void updateBookingStatus(b, 'Confirmed')}
                        className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg bg-[#7A1F3D] text-white text-xs font-medium hover:bg-[#5F162E] cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                        Confirm
                      </button>
                    )}
                    {b.status === 'Confirmed' && (
                      <button
                        type="button"
                        onClick={() => void updateBookingStatus(b, 'Completed')}
                        className="px-3.5 py-2 rounded-lg bg-[#25211F] text-white text-xs font-medium cursor-pointer"
                      >
                        Mark Completed
                      </button>
                    )}
                    {b.status !== 'Cancelled' && (
                      <button
                        type="button"
                        onClick={() => void updateBookingStatus(b, 'Cancelled')}
                        className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg border border-[#E8D8CD] text-xs font-medium text-[#25211F] hover:bg-[#FAF7F2] cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                        Cancel Slot
                      </button>
                    )}
                    <a
                      href={buildWhatsAppHref(
                        b.phone,
                        `Hello ${b.customerName}, your appointment (${b.referenceNumber}) for ${b.serviceTitle} on ${b.preferredDate} at ${b.preferredTime} with ${settings.businessName} is confirmed.`,
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3.5 py-2 rounded-lg border border-[#E8D8CD] text-xs font-medium text-[#7A1F3D] hover:bg-[#FAF7F2]"
                    >
                      WhatsApp Guest
                    </a>
                    <button
                      type="button"
                      onClick={() => void deleteBooking(b)}
                      aria-label={`Delete booking ${b.referenceNumber}`}
                      className="p-2 rounded-lg text-[#5C534E] hover:text-[#7A1F3D] cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: SERVICES & PRICING */}
      {activeTab === 'services' && (
        <div className="space-y-8">
          <form
            onSubmit={handleCreateService}
            className="bg-white border border-[#E8D8CD] rounded-2xl p-6 space-y-4"
          >
            <h2 className="font-display text-2xl font-medium text-[#25211F]">Add New Service</h2>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <input
                type="text"
                placeholder="Service Title"
                value={newSvcTitle}
                onChange={(e) => setNewSvcTitle(e.target.value)}
                className="px-3.5 py-2 rounded-lg border border-[#E8D8CD] text-sm"
              />
              <select
                value={newSvcCat}
                onChange={(e) => setNewSvcCat(e.target.value as ServiceCategory)}
                className="px-3.5 py-2 rounded-lg border border-[#E8D8CD] text-sm"
              >
                <option value="Extensions">Extensions</option>
                <option value="Natural Care">Natural Care</option>
                <option value="Spa Pedicure">Spa Pedicure</option>
                <option value="Nail Art">Nail Art</option>
              </select>
              <input
                type="number"
                min={0}
                placeholder="Price ($)"
                value={newSvcPrice}
                onChange={(e) => setNewSvcPrice(e.target.value)}
                className="px-3.5 py-2 rounded-lg border border-[#E8D8CD] text-sm tabular-nums"
              />
              <input
                type="number"
                min={5}
                placeholder="Duration (min)"
                value={newSvcDuration}
                onChange={(e) => setNewSvcDuration(e.target.value)}
                className="px-3.5 py-2 rounded-lg border border-[#E8D8CD] text-sm tabular-nums"
              />
            </div>
            <div className="flex flex-col sm:flex-row gap-4">
              <input
                type="text"
                placeholder="Treatment description (min 10 characters)..."
                value={newSvcDesc}
                onChange={(e) => setNewSvcDesc(e.target.value)}
                className="flex-1 px-3.5 py-2 rounded-lg border border-[#E8D8CD] text-sm"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 px-5 py-2 rounded-lg bg-[#7A1F3D] text-white text-xs font-medium hover:bg-[#5F162E] cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Add Service
              </button>
            </div>
          </form>

          <div className="space-y-3">
            {services.map((svc) => (
              <ServiceEditorRow
                key={svc.id}
                service={svc}
                onSave={(patch) => void updateService(svc, patch)}
                onDelete={() =>
                  void deleteDoc(doc(db, 'services', svc.id)).then(() =>
                    notify(`Removed ${svc.title}.`),
                  )
                }
              />
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: GALLERY */}
      {activeTab === 'gallery' && (
        <div className="space-y-8">
          <form
            onSubmit={handleAddGalleryItem}
            className="bg-white border border-[#E8D8CD] rounded-2xl p-6 space-y-4"
          >
            <h2 className="font-display text-2xl font-medium text-[#25211F] flex items-center gap-2">
              <ImageIcon className="w-5 h-5 text-[#7A1F3D]" />
              Add Portfolio Image
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <input
                type="text"
                placeholder="Design Title"
                value={newGalTitle}
                onChange={(e) => setNewGalTitle(e.target.value)}
                className="px-3.5 py-2 rounded-lg border border-[#E8D8CD] text-sm"
              />
              <select
                value={newGalCat}
                onChange={(e) => setNewGalCat(e.target.value as GalleryCategory)}
                className="px-3.5 py-2 rounded-lg border border-[#E8D8CD] text-sm"
              >
                {GALLERY_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <select
                value={
                  Object.values(SALON_IMAGES).includes(newGalUrl as (typeof SALON_IMAGES)[keyof typeof SALON_IMAGES])
                    ? newGalUrl
                    : ''
                }
                onChange={(e) => {
                  if (e.target.value) setNewGalUrl(e.target.value);
                }}
                aria-label="Choose Studio Preset Photo"
                className="px-3.5 py-2 rounded-lg border border-[#E8D8CD] text-sm text-[#25211F]"
              >
                <option value="">Custom Image URL</option>
                <option value={SALON_IMAGES.heroBlush}>Preset: Nude Pink & Gold Art</option>
                <option value={SALON_IMAGES.heroManicure}>Preset: Sheer Blush Almond</option>
                <option value={SALON_IMAGES.gelxFrench}>Preset: Burgundy Micro-French</option>
                <option value={SALON_IMAGES.bridalPearl3d}>Preset: Bridal 3D Micro-Pearls</option>
                <option value={SALON_IMAGES.catEyeBurgundy}>Preset: Burgundy Cat-Eye</option>
                <option value={SALON_IMAGES.marbleAcrylic}>Preset: Rosewater Marble Extensions</option>
                <option value={SALON_IMAGES.pinkChromeShort}>Preset: Pink Chrome Short Nails</option>
                <option value={SALON_IMAGES.pearlChrome}>Preset: Glazed Pearl Chrome</option>
                <option value={SALON_IMAGES.sculpturalArt}>Preset: Champagne Foil & Linework</option>
                <option value={SALON_IMAGES.luxuryPedicure}>Preset: Luxury Rose Pedicure</option>
                <option value={SALON_IMAGES.interiorAtelier}>Preset: Salon Interior Atelier</option>
                <option value={SALON_IMAGES.interiorPedicureLounge}>Preset: Pedicure & Reception Lounge</option>
              </select>
              <input
                type="text"
                placeholder="Image URL (https://... or /src/assets/images/...)"
                value={newGalUrl}
                onChange={(e) => setNewGalUrl(e.target.value)}
                className="px-3.5 py-2 rounded-lg border border-[#E8D8CD] text-sm"
              />
            </div>
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <input
                type="text"
                placeholder="Short caption..."
                value={newGalCaption}
                onChange={(e) => setNewGalCaption(e.target.value)}
                className="flex-1 w-full px-3.5 py-2 rounded-lg border border-[#E8D8CD] text-sm"
              />
              <label className="inline-flex items-center gap-2 text-xs text-[#5C534E]">
                <input
                  type="checkbox"
                  checked={newGalPlaceholder}
                  onChange={(e) => setNewGalPlaceholder(e.target.checked)}
                />
                Mark as placeholder
              </label>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-[#7A1F3D] text-white text-xs font-medium hover:bg-[#5F162E] cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Upload to Gallery
              </button>
            </div>
          </form>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {gallery.map((item) => (
              <div
                key={item.id}
                className="bg-white border border-[#E8D8CD] rounded-2xl overflow-hidden flex flex-col"
              >
                <div className="aspect-[4/3] bg-[#F3EDE3]">
                  <SalonImage
                    src={item.imageUrl}
                    alt={item.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-4 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs text-[#5C534E]">
                      {item.category}
                      {item.isPlaceholder ? ' · Placeholder' : ''}
                    </p>
                    <p className="font-medium text-sm text-[#25211F]">{item.title}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      void deleteDoc(doc(db, 'gallery', item.id)).then(() =>
                        notify('Deleted gallery item.'),
                      )
                    }
                    className="p-2 text-[#5C534E] hover:text-[#7A1F3D] cursor-pointer"
                    aria-label={`Delete ${item.title}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: COURSES & REGISTRATIONS */}
      {activeTab === 'courses' && (
        <div className="space-y-8">
          <form
            onSubmit={handleAddCourse}
            className="bg-white border border-[#E8D8CD] rounded-2xl p-6 space-y-4"
          >
            <h2 className="font-display text-2xl font-medium text-[#25211F]">
              Add Training Course
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <input
                type="text"
                placeholder="Course Title"
                value={newCourseTitle}
                onChange={(e) => setNewCourseTitle(e.target.value)}
                className="px-3.5 py-2 rounded-lg border border-[#E8D8CD] text-sm"
              />
              <input
                type="text"
                placeholder="Duration"
                value={newCourseDuration}
                onChange={(e) => setNewCourseDuration(e.target.value)}
                className="px-3.5 py-2 rounded-lg border border-[#E8D8CD] text-sm"
              />
              <input
                type="text"
                placeholder="Level"
                value={newCourseLevel}
                onChange={(e) => setNewCourseLevel(e.target.value)}
                className="px-3.5 py-2 rounded-lg border border-[#E8D8CD] text-sm"
              />
              <input
                type="number"
                placeholder="Price ($)"
                value={newCoursePrice}
                onChange={(e) => setNewCoursePrice(e.target.value)}
                className="px-3.5 py-2 rounded-lg border border-[#E8D8CD] text-sm tabular-nums"
              />
            </div>
            <div className="flex flex-col sm:flex-row gap-4">
              <input
                type="text"
                placeholder="Course overview..."
                value={newCourseDesc}
                onChange={(e) => setNewCourseDesc(e.target.value)}
                className="flex-1 px-3.5 py-2 rounded-lg border border-[#E8D8CD] text-sm"
              />
              <button
                type="submit"
                className="px-5 py-2 rounded-lg bg-[#7A1F3D] text-white text-xs font-medium hover:bg-[#5F162E] cursor-pointer"
              >
                Add Course
              </button>
            </div>
          </form>

          <div className="space-y-3">
            {courses.map((course) => (
              <div
                key={course.id}
                className="bg-white border border-[#E8D8CD] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <p className="text-xs text-[#5C534E]">
                    {course.level} · {course.duration} ·{' '}
                    <span className="tabular-nums">${course.price}</span>
                  </p>
                  <p className="font-display text-xl font-medium text-[#25211F]">{course.title}</p>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      void setDoc(doc(db, 'courses', course.id), {
                        title: course.title,
                        description: course.description,
                        duration: course.duration,
                        price: Number(course.price),
                        level: course.level,
                        syllabus: course.syllabus,
                        active: !course.active,
                        sortOrder: Math.round(Number(course.sortOrder)),
                        updatedAt: serverTimestamp(),
                      }).then(() =>
                        notify(`${course.title} ${!course.active ? 'activated' : 'hidden'}.`),
                      )
                    }
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                      course.active
                        ? 'bg-[#7A1F3D] text-white'
                        : 'border border-[#E8D8CD] text-[#5C534E]'
                    }`}
                  >
                    {course.active ? 'Offered (Public)' : 'Hidden'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      void deleteDoc(doc(db, 'courses', course.id)).then(() =>
                        notify(`Removed ${course.title}.`),
                      )
                    }
                    className="p-2 text-[#5C534E] hover:text-[#7A1F3D] cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-3 pt-4">
            <h3 className="font-display text-2xl font-medium text-[#25211F]">
              Student Course Registrations ({registrations.length})
            </h3>
            {registrations.length === 0 ? (
              <p className="text-sm text-[#5C534E]">No student registrations yet.</p>
            ) : (
              registrations.map((reg) => (
                <div
                  key={reg.id}
                  className="bg-white border border-[#E8D8CD] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <p className="text-xs text-[#7A1F3D] font-medium">
                      {reg.status} · {reg.courseTitle}
                    </p>
                    <p className="font-medium text-sm text-[#25211F]">{reg.fullName}</p>
                    <p className="text-xs text-[#5C534E]">
                      {reg.email} · {reg.phone} · {reg.experienceLevel}
                    </p>
                    {reg.notes && <p className="text-xs text-[#5C534E]">Notes: {reg.notes}</p>}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        void updateDoc(doc(db, 'courseRegistrations', reg.id), {
                          status: 'Confirmed',
                          notes: reg.notes,
                        }).then(() => notify('Registration confirmed.'))
                      }
                      className="px-3 py-1.5 rounded-lg bg-[#7A1F3D] text-white text-xs cursor-pointer"
                    >
                      Confirm
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        void deleteDoc(doc(db, 'courseRegistrations', reg.id)).then(() =>
                          notify('Registration deleted.'),
                        )
                      }
                      className="p-2 text-[#5C534E] hover:text-[#7A1F3D] cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 5: TESTIMONIALS */}
      {activeTab === 'testimonials' && (
        <div className="space-y-8">
          <form
            onSubmit={handleAddTestimonial}
            className="bg-white border border-[#E8D8CD] rounded-2xl p-6 space-y-4"
          >
            <h2 className="font-display text-2xl font-medium text-[#25211F]">
              Add Verified Client Review
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <input
                type="text"
                placeholder="Customer Name"
                value={newRevName}
                onChange={(e) => setNewRevName(e.target.value)}
                className="px-3.5 py-2 rounded-lg border border-[#E8D8CD] text-sm"
              />
              <select
                value={newRevRating}
                onChange={(e) => setNewRevRating(e.target.value)}
                className="px-3.5 py-2 rounded-lg border border-[#E8D8CD] text-sm"
              >
                <option value="5">5 Stars</option>
                <option value="4">4 Stars</option>
                <option value="3">3 Stars</option>
              </select>
              <input
                type="text"
                placeholder="Treatment Tag"
                value={newRevService}
                onChange={(e) => setNewRevService(e.target.value)}
                className="px-3.5 py-2 rounded-lg border border-[#E8D8CD] text-sm"
              />
              <input
                type="text"
                placeholder="Visit Date"
                value={newRevDate}
                onChange={(e) => setNewRevDate(e.target.value)}
                className="px-3.5 py-2 rounded-lg border border-[#E8D8CD] text-sm"
              />
            </div>
            <div className="flex flex-col sm:flex-row gap-4">
              <input
                type="text"
                placeholder="Authentic client review text..."
                value={newRevText}
                onChange={(e) => setNewRevText(e.target.value)}
                className="flex-1 px-3.5 py-2 rounded-lg border border-[#E8D8CD] text-sm"
              />
              <button
                type="submit"
                className="px-5 py-2 rounded-lg bg-[#7A1F3D] text-white text-xs font-medium hover:bg-[#5F162E] cursor-pointer"
              >
                Publish Review
              </button>
            </div>
          </form>

          <div className="space-y-3">
            {testimonials.map((t) => (
              <div
                key={t.id}
                className="bg-white border border-[#E8D8CD] rounded-xl p-5 flex items-center justify-between gap-4"
              >
                <div>
                  <p className="text-xs text-[#5C534E]">
                    {t.customerName} · {t.rating}/5 · {t.visitDate}
                    {t.isSamplePlaceholder ? ' · Sample Placeholder' : ''}
                  </p>
                  <p className="text-sm text-[#25211F] mt-1">&ldquo;{t.review}&rdquo;</p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    void deleteDoc(doc(db, 'testimonials', t.id)).then(() =>
                      notify('Removed testimonial.'),
                    )
                  }
                  className="p-2 text-[#5C534E] hover:text-[#7A1F3D] cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 6: INQUIRIES */}
      {activeTab === 'inquiries' && (
        <div className="space-y-4">
          {inquiries.length === 0 ? (
            <div className="bg-white border border-[#E8D8CD] rounded-2xl p-10 text-center text-sm text-[#5C534E]">
              No customer inquiries yet.
            </div>
          ) : (
            inquiries.map((inq) => (
              <div
                key={inq.id}
                className="bg-white border border-[#E8D8CD] rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <p className="text-xs text-[#7A1F3D] font-medium">
                    {inq.status} · {inq.subject}
                  </p>
                  <p className="font-medium text-sm text-[#25211F]">
                    {inq.name} ({inq.email}
                    {inq.phone ? ` · ${inq.phone}` : ''})
                  </p>
                  <p className="text-sm text-[#5C534E]">{inq.message}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      void updateDoc(doc(db, 'inquiries', inq.id), { status: 'Replied' }).then(
                        () => notify('Marked inquiry as Replied.'),
                      )
                    }
                    className="px-3.5 py-1.5 rounded-lg border border-[#E8D8CD] text-xs font-medium text-[#25211F] cursor-pointer"
                  >
                    Mark Replied
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      void deleteDoc(doc(db, 'inquiries', inq.id)).then(() =>
                        notify('Deleted inquiry.'),
                      )
                    }
                    className="p-2 text-[#5C534E] hover:text-[#7A1F3D] cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 7: BUSINESS & CONTENT SETTINGS */}
      {activeTab === 'settings' && (
        <form
          onSubmit={handleSaveSettings}
          className="bg-white border border-[#E8D8CD] rounded-2xl p-7 space-y-6"
        >
          <div>
            <h2 className="font-display text-2xl font-medium text-[#25211F]">
              Business Details &amp; Website Copy
            </h2>
            <p className="text-xs text-[#5C534E] mt-1">
              Update your salon identity, contact channels, map coordinates, and editorial copy.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <FieldInput
              label="Business Name"
              value={settingsForm.businessName}
              onChange={(v) => setSettingsForm({ ...settingsForm, businessName: v })}
            />
            <FieldInput
              label="Owner Name"
              value={settingsForm.ownerName}
              onChange={(v) => setSettingsForm({ ...settingsForm, ownerName: v })}
            />
            <FieldInput
              label="City, State, Country"
              value={settingsForm.location}
              onChange={(v) => setSettingsForm({ ...settingsForm, location: v })}
            />
            <FieldInput
              label="Street Address"
              value={settingsForm.addressLine}
              onChange={(v) => setSettingsForm({ ...settingsForm, addressLine: v })}
            />
            <FieldInput
              label="Phone Number"
              value={settingsForm.phone}
              onChange={(v) => setSettingsForm({ ...settingsForm, phone: v })}
            />
            <FieldInput
              label="WhatsApp Number"
              value={settingsForm.whatsapp}
              onChange={(v) => setSettingsForm({ ...settingsForm, whatsapp: v })}
            />
            <FieldInput
              label="Business Email"
              value={settingsForm.email}
              onChange={(v) => setSettingsForm({ ...settingsForm, email: v })}
            />
            <FieldInput
              label="Instagram URL"
              value={settingsForm.instagramUrl}
              onChange={(v) => setSettingsForm({ ...settingsForm, instagramUrl: v })}
            />
            <FieldInput
              label="Facebook URL"
              value={settingsForm.facebookUrl}
              onChange={(v) => setSettingsForm({ ...settingsForm, facebookUrl: v })}
            />
            <FieldInput
              label="Opening Hours"
              value={settingsForm.openingHours}
              onChange={(v) => setSettingsForm({ ...settingsForm, openingHours: v })}
            />
            <FieldInput
              label="Map Latitude"
              value={String(settingsForm.mapLat)}
              onChange={(v) => setSettingsForm({ ...settingsForm, mapLat: Number(v) || 0 })}
            />
            <FieldInput
              label="Map Longitude"
              value={String(settingsForm.mapLng)}
              onChange={(v) => setSettingsForm({ ...settingsForm, mapLng: Number(v) || 0 })}
            />
            <FieldInput
              label="Google Analytics ID (Optional, G-...)"
              value={settingsForm.gaMeasurementId}
              onChange={(v) => setSettingsForm({ ...settingsForm, gaMeasurementId: v })}
            />
          </div>

          <div className="space-y-4 pt-2 border-t border-[#E8D8CD]">
            <FieldInput
              label="Hero Headline"
              value={settingsForm.heroHeadline}
              onChange={(v) => setSettingsForm({ ...settingsForm, heroHeadline: v })}
            />
            <div>
              <label className="block text-xs font-medium text-[#25211F] mb-1">
                Hero Subheading
              </label>
              <textarea
                rows={2}
                value={settingsForm.heroSubheading}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, heroSubheading: e.target.value })
                }
                className="w-full px-3.5 py-2 rounded-lg border border-[#E8D8CD] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#25211F] mb-1">
                About Studio Story
              </label>
              <textarea
                rows={3}
                value={settingsForm.aboutStory}
                onChange={(e) => setSettingsForm({ ...settingsForm, aboutStory: e.target.value })}
                className="w-full px-3.5 py-2 rounded-lg border border-[#E8D8CD] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#25211F] mb-1">
                Hygiene &amp; Customer Care Philosophy
              </label>
              <textarea
                rows={3}
                value={settingsForm.hygienePhilosophy}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, hygienePhilosophy: e.target.value })
                }
                className="w-full px-3.5 py-2 rounded-lg border border-[#E8D8CD] text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={savingSettings}
            className="px-7 py-3 rounded-lg bg-[#7A1F3D] text-white text-sm font-medium hover:bg-[#5F162E] disabled:opacity-60 cursor-pointer"
          >
            {savingSettings ? 'Saving Settings...' : 'Save Website Settings'}
          </button>
        </form>
      )}
    </div>
  );
}

function FieldInput({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
}) {
  return (
    <div>
      <label className="block text-xs font-medium text-[#25211F] mb-1">{label}</label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3.5 py-2 rounded-lg border border-[#E8D8CD] text-sm text-[#25211F]"
      />
    </div>
  );
}

function ServiceEditorRow({
  service,
  onSave,
  onDelete,
}: {
  service: NailService;
  onSave: (patch: Partial<NailService>) => void;
  onDelete: () => void;
}) {
  const [price, setPrice] = useState(String(service.startingPrice));
  const [duration, setDuration] = useState(String(service.durationMinutes));
  const [active, setActive] = useState(service.active);
  const [featured, setFeatured] = useState(service.featured);

  return (
    <div className="bg-white border border-[#E8D8CD] rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
      <div className="flex items-center gap-4 min-w-0">
        <div className="w-16 h-12 rounded-lg overflow-hidden bg-[#F3EDE3] shrink-0">
          <SalonImage
            src={service.imageUrl}
            alt={service.title}
            sizes="80px"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="min-w-0">
          <p className="text-xs text-[#5C534E]">{service.category}</p>
          <p className="font-display text-xl font-medium text-[#25211F] truncate">
            {service.title}
          </p>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <label className="text-xs text-[#5C534E] flex items-center gap-1.5">
          $
          <input
            type="number"
            min={0}
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="w-20 px-2.5 py-1.5 rounded-lg border border-[#E8D8CD] text-sm text-[#25211F] tabular-nums"
          />
        </label>
        <label className="text-xs text-[#5C534E] flex items-center gap-1.5">
          Min
          <input
            type="number"
            min={5}
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
            className="w-20 px-2.5 py-1.5 rounded-lg border border-[#E8D8CD] text-sm text-[#25211F] tabular-nums"
          />
        </label>
        <label className="text-xs text-[#25211F] flex items-center gap-1.5">
          <input
            type="checkbox"
            checked={featured}
            onChange={(e) => setFeatured(e.target.checked)}
          />
          Featured
        </label>
        <label className="text-xs text-[#25211F] flex items-center gap-1.5">
          <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} />
          Active
        </label>
        <button
          type="button"
          onClick={() =>
            onSave({
              startingPrice: Number(price) || 0,
              durationMinutes: Math.round(Number(duration) || 30),
              active,
              featured,
            })
          }
          className="px-4 py-1.5 rounded-lg bg-[#7A1F3D] text-white text-xs font-medium hover:bg-[#5F162E] cursor-pointer"
        >
          Save
        </button>
        <button
          type="button"
          onClick={onDelete}
          aria-label={`Delete ${service.title}`}
          className="p-2 text-[#5C534E] hover:text-[#7A1F3D] cursor-pointer"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
