import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  DEFAULT_COURSES,
  DEFAULT_GALLERY,
  DEFAULT_SALON_SETTINGS,
  DEFAULT_SERVICES,
  DEFAULT_TESTIMONIALS,
} from '../data/defaults';
import {
  OWNER_ADMIN_EMAIL,
  OperationType,
  auth,
  db,
  googleAuthProvider,
  handleFirestoreError,
} from '../lib/firebase';
import {
  GalleryItem,
  NailService,
  SalonSettings,
  Testimonial,
  TrainingCourse,
} from '../types/salon';

interface SalonContextValue {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  settings: SalonSettings;
  services: NailService[];
  gallery: GalleryItem[];
  courses: TrainingCourse[];
  testimonials: Testimonial[];
  catalogSeeded: boolean;
  loading: boolean;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  seedStarterCatalog: () => Promise<void>;
}

const SalonContext = createContext<SalonContextValue | null>(null);

export function SalonProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  const [settings, setSettings] = useState<SalonSettings>(DEFAULT_SALON_SETTINGS);
  const [services, setServices] = useState<NailService[]>(DEFAULT_SERVICES);
  const [gallery, setGallery] = useState<GalleryItem[]>(DEFAULT_GALLERY);
  const [courses, setCourses] = useState<TrainingCourse[]>(DEFAULT_COURSES);
  const [testimonials, setTestimonials] = useState<Testimonial[]>(DEFAULT_TESTIMONIALS);
  const [catalogSeeded, setCatalogSeeded] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser && currentUser.emailVerified) {
        if (currentUser.email === OWNER_ADMIN_EMAIL) {
          setIsAdmin(true);
        } else {
          try {
            const adminDoc = await getDoc(doc(db, 'admins', currentUser.uid));
            setIsAdmin(adminDoc.exists());
          } catch {
            setIsAdmin(false);
          }
        }
      } else {
        setIsAdmin(false);
      }
      setAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  // Subscribe to public salon settings
  useEffect(() => {
    const settingsRef = doc(db, 'settings', 'public');
    const unsub = onSnapshot(
      settingsRef,
      (snap) => {
        if (snap.exists()) {
          setSettings({ ...DEFAULT_SALON_SETTINGS, ...(snap.data() as SalonSettings) });
        } else {
          setSettings(DEFAULT_SALON_SETTINGS);
        }
      },
      (error) => {
        console.warn('Settings snapshot notice:', error.message);
      },
    );
    return () => unsub();
  }, []);

  // Subscribe to services
  useEffect(() => {
    const servicesQ = query(collection(db, 'services'), orderBy('sortOrder', 'asc'));
    const unsub = onSnapshot(
      servicesQ,
      (snap) => {
        if (!snap.empty) {
          const items = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<NailService, 'id'>) }));
          setServices(items);
          setCatalogSeeded(true);
        } else {
          setServices(DEFAULT_SERVICES);
          setCatalogSeeded(false);
        }
        setLoading(false);
      },
      (error) => {
        console.warn('Services snapshot notice:', error.message);
        setLoading(false);
      },
    );
    return () => unsub();
  }, []);

  // Subscribe to gallery
  useEffect(() => {
    const galleryQ = query(collection(db, 'gallery'), orderBy('sortOrder', 'asc'));
    const unsub = onSnapshot(
      galleryQ,
      (snap) => {
        if (!snap.empty) {
          setGallery(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<GalleryItem, 'id'>) })));
        } else {
          setGallery(DEFAULT_GALLERY);
        }
      },
      (error) => {
        console.warn('Gallery snapshot notice:', error.message);
      },
    );
    return () => unsub();
  }, []);

  // Subscribe to courses
  useEffect(() => {
    const coursesQ = query(collection(db, 'courses'), orderBy('sortOrder', 'asc'));
    const unsub = onSnapshot(
      coursesQ,
      (snap) => {
        if (!snap.empty) {
          setCourses(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<TrainingCourse, 'id'>) })));
        } else {
          setCourses(DEFAULT_COURSES);
        }
      },
      (error) => {
        console.warn('Courses snapshot notice:', error.message);
      },
    );
    return () => unsub();
  }, []);

  // Subscribe to testimonials (admin sees all; public queries published == true to satisfy security rule)
  useEffect(() => {
    if (!authReady) return;
    const testimonialsQ = isAdmin
      ? query(collection(db, 'testimonials'))
      : query(collection(db, 'testimonials'), where('published', '==', true));

    const unsub = onSnapshot(
      testimonialsQ,
      (snap) => {
        if (!snap.empty) {
          setTestimonials(
            snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Testimonial, 'id'>) })),
          );
        } else {
          setTestimonials(DEFAULT_TESTIMONIALS);
        }
      },
      (error) => {
        console.warn('Testimonials snapshot notice:', error.message);
      },
    );
    return () => unsub();
  }, [authReady, isAdmin]);

  const seedStarterCatalog = useCallback(async () => {
    if (!isAdmin) return;
    try {
      const batch = writeBatch(db);
      const settingsSnap = await getDoc(doc(db, 'settings', 'public'));
      if (!settingsSnap.exists()) {
        batch.set(doc(db, 'settings', 'public'), {
          businessName: DEFAULT_SALON_SETTINGS.businessName,
          ownerName: DEFAULT_SALON_SETTINGS.ownerName,
          location: DEFAULT_SALON_SETTINGS.location,
          addressLine: DEFAULT_SALON_SETTINGS.addressLine,
          phone: DEFAULT_SALON_SETTINGS.phone,
          whatsapp: DEFAULT_SALON_SETTINGS.whatsapp,
          email: DEFAULT_SALON_SETTINGS.email,
          instagramUrl: DEFAULT_SALON_SETTINGS.instagramUrl,
          facebookUrl: DEFAULT_SALON_SETTINGS.facebookUrl,
          openingHours: DEFAULT_SALON_SETTINGS.openingHours,
          mapLat: DEFAULT_SALON_SETTINGS.mapLat,
          mapLng: DEFAULT_SALON_SETTINGS.mapLng,
          heroHeadline: DEFAULT_SALON_SETTINGS.heroHeadline,
          heroSubheading: DEFAULT_SALON_SETTINGS.heroSubheading,
          aboutStory: DEFAULT_SALON_SETTINGS.aboutStory,
          hygienePhilosophy: DEFAULT_SALON_SETTINGS.hygienePhilosophy,
          gaMeasurementId: DEFAULT_SALON_SETTINGS.gaMeasurementId,
          updatedAt: serverTimestamp(),
        });
      }

      const existingServices = await getDocs(collection(db, 'services'));
      if (existingServices.empty) {
        for (const svc of DEFAULT_SERVICES) {
          const { id, ...rest } = svc;
          batch.set(doc(db, 'services', id), {
            ...rest,
            updatedAt: serverTimestamp(),
          });
        }
      }

      const existingGallery = await getDocs(collection(db, 'gallery'));
      if (existingGallery.empty) {
        for (const item of DEFAULT_GALLERY) {
          const { id, ...rest } = item;
          batch.set(doc(db, 'gallery', id), {
            ...rest,
            createdAt: serverTimestamp(),
          });
        }
      }

      const existingCourses = await getDocs(collection(db, 'courses'));
      if (existingCourses.empty) {
        for (const course of DEFAULT_COURSES) {
          const { id, ...rest } = course;
          batch.set(doc(db, 'courses', id), {
            ...rest,
            updatedAt: serverTimestamp(),
          });
        }
      }

      const existingTestimonials = await getDocs(collection(db, 'testimonials'));
      if (existingTestimonials.empty) {
        for (const t of DEFAULT_TESTIMONIALS) {
          const { id, ...rest } = t;
          batch.set(doc(db, 'testimonials', id), {
            ...rest,
            createdAt: serverTimestamp(),
          });
        }
      }

      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'catalog_seed');
    }
  }, [isAdmin]);

  // Automatically initialize Firestore catalog on first admin sign-in if empty
  useEffect(() => {
    if (authReady && isAdmin && !catalogSeeded) {
      void seedStarterCatalog();
    }
  }, [authReady, isAdmin, catalogSeeded, seedStarterCatalog]);

  // Update Schema.org BeautySalon JSON-LD and optional Google Analytics
  useEffect(() => {
    const jsonLdEl = document.getElementById('salon-jsonld');
    if (jsonLdEl) {
      const schemaData: Record<string, unknown> = {
        '@context': 'https://schema.org',
        '@type': 'BeautySalon',
        name: settings.businessName,
        description: settings.heroSubheading,
        openingHours: settings.openingHours,
        telephone: settings.phone,
        email: settings.email,
        address: {
          '@type': 'PostalAddress',
          streetAddress: settings.addressLine,
          addressLocality: settings.location,
        },
        url: window.location.origin,
      };
      jsonLdEl.textContent = JSON.stringify(schemaData);
    }

    const gaId = settings.gaMeasurementId?.trim();
    if (gaId && /^G-[A-Z0-9]+$/i.test(gaId) && !document.getElementById('ga-script')) {
      const script = document.createElement('script');
      script.id = 'ga-script';
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`;
      document.head.appendChild(script);

      const inline = document.createElement('script');
      inline.id = 'ga-inline';
      inline.textContent = `window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', '${gaId}');`;
      document.head.appendChild(inline);
    }
  }, [settings]);

  const signInWithGoogle = async () => {
    await signInWithPopup(auth, googleAuthProvider);
  };

  const signOut = async () => {
    await firebaseSignOut(auth);
  };

  return (
    <SalonContext.Provider
      value={{
        user,
        authReady,
        isAdmin,
        settings,
        services,
        gallery,
        courses,
        testimonials,
        catalogSeeded,
        loading,
        signInWithGoogle,
        signOut,
        seedStarterCatalog,
      }}
    >
      {children}
    </SalonContext.Provider>
  );
}

export function useSalon() {
  const ctx = useContext(SalonContext);
  if (!ctx) {
    throw new Error('useSalon must be used inside SalonProvider');
  }
  return ctx;
}
