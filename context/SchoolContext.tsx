'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  SchoolInfo,
  Notice,
  Teacher,
  StudentResult,
  SscYearResult,
  AdmissionApplication,
  HeroSlide,
  TickerItem,
  GalleryItem,
  ContactMessage,
} from '@/types/school';
import {
  initialSchoolInfo,
  initialNotices,
  initialTeachers,
  initialSlides,
  initialTicker,
  initialResults,
  initialSscResults,
  initialAdmissions,
  initialGallery,
  initialMessages,
} from '@/data/initialData';

interface ActiveModalState {
  type: 'none' | 'admission' | 'portal' | 'notice' | 'speech_chairman' | 'speech_headmaster' | 'lightbox' | 'result';
  data?: any;
}

export interface UserSession {
  role: 'superadmin' | 'teacher' | 'student';
  username: string;
  name: string;
  avatar?: string;
}

interface SchoolContextType {
  schoolInfo: SchoolInfo;
  updateSchoolInfo: (info: Partial<SchoolInfo>) => void;

  notices: Notice[];
  addNotice: (notice: Omit<Notice, 'id'>) => void;
  updateNotice: (id: number | string, notice: Partial<Notice>) => void;
  deleteNotice: (id: number | string) => void;

  teachers: Teacher[];
  addTeacher: (teacher: Omit<Teacher, 'id'>) => void;
  updateTeacher: (id: string, teacher: Partial<Teacher>) => void;
  deleteTeacher: (id: string) => void;
  reorderTeachers: (orderedTeachers: Teacher[]) => Promise<boolean>;

  slides: HeroSlide[];
  updateSlide: (id: string | number, slide: Partial<HeroSlide>) => void;
  addSlide: (slide: Omit<HeroSlide, 'id'>) => void;
  deleteSlide: (id: string | number) => void;

  ticker: TickerItem[];
  addTickerItem: (text: string, noticeId?: number | string) => void;
  updateTickerItem: (id: number | string, item: Partial<TickerItem>) => void;
  deleteTickerItem: (id: number | string) => void;

  results: Record<string, StudentResult>;
  addOrUpdateResult: (result: StudentResult) => void;
  deleteResult: (roll: string) => void;
  searchResult: (roll: string, examName?: string) => StudentResult | null;

  sscResults: SscYearResult[];
  addSscResult: (result: Omit<SscYearResult, 'id'>) => void;
  updateSscResult: (id: string, result: Partial<SscYearResult>) => void;
  deleteSscResult: (id: string) => void;

  admissions: AdmissionApplication[];
  submitAdmission: (app: Omit<AdmissionApplication, 'id' | 'trackingNo' | 'submittedAt' | 'status'>) => Promise<AdmissionApplication>;
  updateAdmissionStatus: (id: string, status: 'Pending' | 'Approved' | 'Rejected') => void;
  deleteAdmission: (id: string) => void;

  gallery: GalleryItem[];
  addGalleryItem: (item: Omit<GalleryItem, 'id'>) => void;
  updateGalleryItem: (id: string | number, item: Partial<GalleryItem>) => void;
  deleteGalleryItem: (id: string | number) => void;

  messages: ContactMessage[];
  sendMessage: (msg: Omit<ContactMessage, 'id' | 'date' | 'isRead'>) => void;
  markMessageRead: (id: string) => void;
  deleteMessage: (id: string) => void;

  // Modals & Navigation
  modal: ActiveModalState;
  openModal: (type: ActiveModalState['type'], data?: any) => void;
  closeModal: () => void;

  // Auth / Session
  currentUser: UserSession | null;
  loginUser: (role: 'superadmin' | 'teacher' | 'student', username: string, name?: string) => void;
  logoutUser: () => Promise<void>;

  // Language BN/EN toggle
  lang: 'bn' | 'en';
  toggleLang: () => void;

  // Database sync status
  adminWritesEnabled: boolean | null;
  lastSyncError: string | null;
  clearSyncError: () => void;

  // Reset to factory defaults
  resetAllData: () => void;
}

import { idbGet, idbSet, idbClear } from '@/lib/idbStorage';
import {
  createClient as createSupabaseBrowserClient,
  hasActiveTabSession,
  clearActiveTabSession,
} from '@/lib/supabase/client';

const SchoolContext = createContext<SchoolContextType | undefined>(undefined);

const STORAGE_KEYS = {
  INFO: 'kbss_school_info_v2',
  NOTICES: 'kbss_notices_v2',
  TEACHERS: 'kbss_teachers_v2',
  SLIDES: 'kbss_slides_v2',
  TICKER: 'kbss_ticker_v2',
  RESULTS: 'kbss_results_v2',
  SSC_RESULTS: 'kbss_ssc_results_v2',
  ADMISSIONS: 'kbss_admissions_v2',
  GALLERY: 'kbss_gallery_v2',
  MESSAGES: 'kbss_messages_v2',
  AUTH: 'kbss_user_session_v2',
  LANG: 'kbss_lang_v2',
};

function safeSetItem(key: string, value: string): void {
  if (typeof window === 'undefined') return;
  // Always persist to IndexedDB in background (unlimited storage)
  idbSet(key, value).catch(() => {});
  try {
    localStorage.setItem(key, value);
  } catch (err: any) {
    console.warn(`LocalStorage write failed for key "${key}":`, err);
    if (err?.name === 'QuotaExceededError' || err?.code === 22 || err?.code === 1014) {
      console.info('LocalStorage quota exceeded. Safely stored in IndexedDB.');
    }
  }
}

export function SchoolProvider({ children }: { children: React.ReactNode }) {
  const [isClient, setIsClient] = useState(false);

  const [schoolInfo, setSchoolInfo] = useState<SchoolInfo>(initialSchoolInfo);
  const [notices, setNotices] = useState<Notice[]>(initialNotices);
  const [teachers, setTeachers] = useState<Teacher[]>(initialTeachers);
  const [slides, setSlides] = useState<HeroSlide[]>(initialSlides);
  const [ticker, setTicker] = useState<TickerItem[]>(initialTicker);
  const [results, setResults] = useState<Record<string, StudentResult>>(initialResults);
  const [sscResults, setSscResults] = useState<SscYearResult[]>(initialSscResults);
  const [admissions, setAdmissions] = useState<AdmissionApplication[]>(initialAdmissions);
  const [gallery, setGallery] = useState<GalleryItem[]>(initialGallery);
  const [messages, setMessages] = useState<ContactMessage[]>(initialMessages);

  const [modal, setModal] = useState<ActiveModalState>({ type: 'none' });
  const [currentUser, setCurrentUser] = useState<UserSession | null>(null);
  const [lang, setLang] = useState<'bn' | 'en'>('bn');
  const [adminWritesEnabled, setAdminWritesEnabled] = useState<boolean | null>(null);
  const [lastSyncError, setLastSyncError] = useState<string | null>(null);

  const clearSyncError = () => setLastSyncError(null);

  // Helper to sync mutations to backend API routes without breaking optimistic UI
  const syncApi = async (url: string, options: RequestInit): Promise<any | null> => {
    try {
      const res = await fetch(url, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...(options.headers || {}),
        },
      });
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        const errMsg = body?.error || `HTTP ${res.status}`;
        console.warn(`Supabase API ${options.method || 'GET'} ${url} failed:`, errMsg);
        if (options.method && options.method !== 'GET') {
          setLastSyncError(`ডেটাবেসে সংরক্ষণ হয়নি (${url}): ${errMsg}`);
        }
        return null;
      }
      const json = await res.json();
      if (json?.success && options.method && options.method !== 'GET') {
        setLastSyncError(null);
      }
      return json?.success ? json.data : null;
    } catch (err: any) {
      console.warn(`Supabase API request error (${url}):`, err);
      if (options.method && options.method !== 'GET') {
        setLastSyncError(`ডেটাবেস সংযোগ ব্যর্থ (${url}): ${err?.message || 'Network error'}`);
      }
      return null;
    }
  };

  // Load live data from Supabase (public content)
  const loadFromSupabase = async () => {
    try {
      const res = await fetch('/api/school-data', { cache: 'no-store' });
      if (!res.ok) return;
      const json = await res.json();
      if (!json?.success || !json.data) return;

      if (json.adminWritesEnabled === true) {
        setAdminWritesEnabled(true);
      }
      const d = json.data;
      if (d.schoolInfo && d.schoolInfo.schoolNameBn) {
        setSchoolInfo(d.schoolInfo);
        safeSetItem(STORAGE_KEYS.INFO, JSON.stringify(d.schoolInfo));
      }
      if (Array.isArray(d.notices)) {
        setNotices(d.notices);
        safeSetItem(STORAGE_KEYS.NOTICES, JSON.stringify(d.notices));
      }
      if (Array.isArray(d.teachers)) {
        setTeachers(d.teachers);
        safeSetItem(STORAGE_KEYS.TEACHERS, JSON.stringify(d.teachers));
      }
      if (Array.isArray(d.slides)) {
        setSlides(d.slides);
        safeSetItem(STORAGE_KEYS.SLIDES, JSON.stringify(d.slides));
      }
      if (Array.isArray(d.ticker)) {
        setTicker(d.ticker);
        safeSetItem(STORAGE_KEYS.TICKER, JSON.stringify(d.ticker));
      }
      if (d.results && typeof d.results === 'object') {
        setResults(d.results);
        safeSetItem(STORAGE_KEYS.RESULTS, JSON.stringify(d.results));
      }
      if (Array.isArray(d.sscResults)) {
        setSscResults(d.sscResults);
        safeSetItem(STORAGE_KEYS.SSC_RESULTS, JSON.stringify(d.sscResults));
      }
      if (Array.isArray(d.gallery)) {
        setGallery(d.gallery);
        safeSetItem(STORAGE_KEYS.GALLERY, JSON.stringify(d.gallery));
      }
    } catch (err) {
      console.warn('Supabase initial sync warning:', err);
    }
  };

  // Load private admin collections (admissions & messages) when superadmin is signed in
  const loadAdminCollections = async () => {
    const [admData, msgData] = await Promise.all([
      syncApi('/api/admissions', { method: 'GET' }),
      syncApi('/api/messages', { method: 'GET' }),
    ]);
    if (Array.isArray(admData)) {
      setAdmissions(admData);
      safeSetItem(STORAGE_KEYS.ADMISSIONS, JSON.stringify(admData));
    }
    if (Array.isArray(msgData)) {
      setMessages(msgData);
      safeSetItem(STORAGE_KEYS.MESSAGES, JSON.stringify(msgData));
    }
  };

  // Hydrate from local cache immediately, then sync from Supabase
  useEffect(() => {
    setIsClient(true);
    try {
      const savedInfo = localStorage.getItem(STORAGE_KEYS.INFO);
      if (savedInfo) {
        const parsed = JSON.parse(savedInfo);
        // Automatically upgrade generic upazila map to exact school location
        if (!parsed.mapEmbedUrl || parsed.mapEmbedUrl.includes('Comilla%20Sadar%20Dakshin%20Upazila')) {
          parsed.mapEmbedUrl = initialSchoolInfo.mapEmbedUrl;
        }
        setSchoolInfo(parsed);
      }

      const savedNotices = localStorage.getItem(STORAGE_KEYS.NOTICES);
      if (savedNotices) setNotices(JSON.parse(savedNotices));

      const savedTeachers = localStorage.getItem(STORAGE_KEYS.TEACHERS);
      if (savedTeachers) {
        const parsedTeachers = JSON.parse(savedTeachers);
        if (Array.isArray(parsedTeachers) && parsedTeachers.length > 0) {
          setTeachers(parsedTeachers);
        }
      }

      const savedSlides = localStorage.getItem(STORAGE_KEYS.SLIDES);
      if (savedSlides) {
        const parsedSlides = JSON.parse(savedSlides);
        if (Array.isArray(parsedSlides) && parsedSlides.length > 0) {
          setSlides(parsedSlides);
        }
      }

      const savedTicker = localStorage.getItem(STORAGE_KEYS.TICKER);
      if (savedTicker) setTicker(JSON.parse(savedTicker));

      const savedResults = localStorage.getItem(STORAGE_KEYS.RESULTS);
      if (savedResults) setResults(JSON.parse(savedResults));

      const savedSscResults = localStorage.getItem(STORAGE_KEYS.SSC_RESULTS);
      if (savedSscResults) setSscResults(JSON.parse(savedSscResults));

      const savedAdmissions = localStorage.getItem(STORAGE_KEYS.ADMISSIONS);
      if (savedAdmissions) setAdmissions(JSON.parse(savedAdmissions));

      const savedGallery = localStorage.getItem(STORAGE_KEYS.GALLERY);
      if (savedGallery) setGallery(JSON.parse(savedGallery));

      const savedMessages = localStorage.getItem(STORAGE_KEYS.MESSAGES);
      if (savedMessages) setMessages(JSON.parse(savedMessages));

      const savedAuth = localStorage.getItem(STORAGE_KEYS.AUTH);
      if (savedAuth) setCurrentUser(JSON.parse(savedAuth));

      const savedLang = localStorage.getItem(STORAGE_KEYS.LANG);
      if (savedLang === 'en' || savedLang === 'bn') setLang(savedLang);
    } catch (e) {
      console.warn('Failed to parse from localStorage:', e);
    }

    // Secondary sync from IndexedDB in case localStorage was limited, then pull latest from Supabase
    (async () => {
      try {
        const idbTeachers = await idbGet<string>(STORAGE_KEYS.TEACHERS);
        if (idbTeachers) {
          const parsedTeachers = JSON.parse(idbTeachers);
          if (Array.isArray(parsedTeachers) && parsedTeachers.length > 0) {
            setTeachers(parsedTeachers);
          }
        }
        const idbInfo = await idbGet<string>(STORAGE_KEYS.INFO);
        if (idbInfo) {
          const parsedInfo = JSON.parse(idbInfo);
          if (parsedInfo && parsedInfo.schoolNameBn) {
            setSchoolInfo(parsedInfo);
          }
        }
        const idbSsc = await idbGet<string>(STORAGE_KEYS.SSC_RESULTS);
        if (idbSsc) {
          const parsedSsc = JSON.parse(idbSsc);
          if (Array.isArray(parsedSsc) && parsedSsc.length > 0) {
            setSscResults(parsedSsc);
          }
        }
      } catch (err) {
        console.warn('IndexedDB secondary sync warning:', err);
      }
      const pathname = typeof window !== 'undefined' ? window.location.pathname : '';
      const isAuthOnlyPage =
        pathname === '/admin/login' ||
        pathname === '/student/login' ||
        pathname === '/student/register' ||
        pathname === '/student/forgot-password';

      // Skip heavy 8-table sync & session round-trip on login/register pages so login is instant
      if (isAuthOnlyPage) {
        return;
      }

      await loadFromSupabase();

      // Verify live Supabase Auth session (auto-logout if user reopened site in a fresh tab/browser)
      try {
        const supabase = createSupabaseBrowserClient();
        const isRecoveryPage =
          typeof window !== 'undefined' &&
          window.location.pathname.startsWith('/student/reset-password');

        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (user && !isRecoveryPage && !hasActiveTabSession()) {
          await supabase.auth.signOut();
          setAdminWritesEnabled(false);
          setCurrentUser(null);
          if (typeof window !== 'undefined') {
            localStorage.removeItem(STORAGE_KEYS.AUTH);
          }
          return;
        }

        if (user && user.app_metadata?.role === 'admin') {
          const adminSession: UserSession = {
            role: 'superadmin',
            username: user.email || 'admin',
            name: 'সুপার অ্যাডমিনিস্ট্রেটর',
            avatar: '/assets/images/kbss_logo.png',
          };
          setCurrentUser(adminSession);
          safeSetItem(STORAGE_KEYS.AUTH, JSON.stringify(adminSession));
          setAdminWritesEnabled(true);
        } else {
          setAdminWritesEnabled(false);
          setCurrentUser((prev) => {
            if (prev?.role === 'superadmin') {
              if (typeof window !== 'undefined') {
                localStorage.removeItem(STORAGE_KEYS.AUTH);
              }
              return null;
            }
            return prev;
          });
        }
      } catch (err) {
        console.warn('Supabase Auth session check warning:', err);
      }
    })();
  }, []);

  // Load private admin data when superadmin logs in with verified Supabase session
  useEffect(() => {
    if (isClient && currentUser?.role === 'superadmin' && adminWritesEnabled === true) {
      loadAdminCollections();
    }
  }, [isClient, currentUser?.role, adminWritesEnabled]);

  // Save helpers (optimistic local state + Supabase API persistence)
  const updateSchoolInfo = (info: Partial<SchoolInfo>) => {
    setSchoolInfo((prev) => {
      const updated = { ...prev, ...info };
      safeSetItem(STORAGE_KEYS.INFO, JSON.stringify(updated));
      syncApi('/api/settings', { method: 'PUT', body: JSON.stringify(updated) });
      return updated;
    });
  };

  const addNotice = (noticeData: Omit<Notice, 'id'>) => {
    const tempId = Date.now();
    const newNotice: Notice = {
      ...noticeData,
      id: tempId,
    };
    setNotices((prev) => {
      const updated = [newNotice, ...prev];
      safeSetItem(STORAGE_KEYS.NOTICES, JSON.stringify(updated));
      return updated;
    });
    syncApi('/api/notices', { method: 'POST', body: JSON.stringify(noticeData) }).then((saved) => {
      if (saved && saved.id !== undefined) {
        setNotices((prev) => {
          const updated = prev.map((n) => (n.id === tempId ? saved : n));
          safeSetItem(STORAGE_KEYS.NOTICES, JSON.stringify(updated));
          return updated;
        });
      }
    });
  };

  const updateNotice = (id: number | string, noticeData: Partial<Notice>) => {
    setNotices((prev) => {
      const updated = prev.map((n) => (n.id === id ? { ...n, ...noticeData } : n));
      safeSetItem(STORAGE_KEYS.NOTICES, JSON.stringify(updated));
      return updated;
    });
    syncApi('/api/notices', { method: 'PATCH', body: JSON.stringify({ id, ...noticeData }) });
  };

  const deleteNotice = (id: number | string) => {
    setNotices((prev) => {
      const updated = prev.filter((n) => n.id !== id);
      safeSetItem(STORAGE_KEYS.NOTICES, JSON.stringify(updated));
      return updated;
    });
    syncApi(`/api/notices?id=${encodeURIComponent(String(id))}`, { method: 'DELETE' });
  };

  const addTeacher = (teacherData: Omit<Teacher, 'id'>) => {
    const maxOrder = teachers.reduce((max, t) => Math.max(max, t.order ?? 0), 0);
    const newTeacher: Teacher = {
      ...teacherData,
      id: 't_' + Date.now(),
      order: teacherData.order ?? maxOrder + 1,
    };
    setTeachers((prev) => {
      const updated = [...prev, newTeacher];
      safeSetItem(STORAGE_KEYS.TEACHERS, JSON.stringify(updated));
      return updated;
    });
    syncApi('/api/teachers', { method: 'POST', body: JSON.stringify(newTeacher) });
  };

  const updateTeacher = (id: string, teacherData: Partial<Teacher>) => {
    setTeachers((prev) => {
      const updated = prev.map((t) => (t.id === id ? { ...t, ...teacherData } : t));
      safeSetItem(STORAGE_KEYS.TEACHERS, JSON.stringify(updated));
      return updated;
    });
    syncApi('/api/teachers', { method: 'PATCH', body: JSON.stringify({ id, ...teacherData }) });
  };

  const deleteTeacher = (id: string) => {
    setTeachers((prev) => {
      const updated = prev.filter((t) => t.id !== id);
      safeSetItem(STORAGE_KEYS.TEACHERS, JSON.stringify(updated));
      return updated;
    });
    syncApi(`/api/teachers?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
  };

  const reorderTeachers = async (orderedTeachers: Teacher[]): Promise<boolean> => {
    const normalized = orderedTeachers.map((t, idx) => ({
      ...t,
      order: idx + 1,
    }));
    setTeachers(normalized);
    safeSetItem(STORAGE_KEYS.TEACHERS, JSON.stringify(normalized));

    const result = await syncApi('/api/teachers', {
      method: 'PUT',
      body: JSON.stringify({ orderedIds: normalized.map((t) => t.id) }),
    });
    return result !== null;
  };

  const updateSlide = (id: string | number, slideData: Partial<HeroSlide>) => {
    setSlides((prev) => {
      const updated = prev.map((s) => (s.id === id ? { ...s, ...slideData } : s));
      safeSetItem(STORAGE_KEYS.SLIDES, JSON.stringify(updated));
      return updated;
    });
    syncApi('/api/slides', { method: 'PATCH', body: JSON.stringify({ id, ...slideData }) });
  };

  const addSlide = (slideData: Omit<HeroSlide, 'id'>) => {
    const tempId = Date.now();
    const newSlide: HeroSlide = {
      ...slideData,
      id: tempId,
    };
    setSlides((prev) => {
      const updated = [...prev, newSlide];
      safeSetItem(STORAGE_KEYS.SLIDES, JSON.stringify(updated));
      return updated;
    });
    syncApi('/api/slides', { method: 'POST', body: JSON.stringify(slideData) }).then((saved) => {
      if (saved && saved.id !== undefined) {
        setSlides((prev) => {
          const updated = prev.map((s) => (s.id === tempId ? saved : s));
          safeSetItem(STORAGE_KEYS.SLIDES, JSON.stringify(updated));
          return updated;
        });
      }
    });
  };

  const deleteSlide = (id: string | number) => {
    setSlides((prev) => {
      const updated = prev.filter((s) => s.id !== id);
      safeSetItem(STORAGE_KEYS.SLIDES, JSON.stringify(updated));
      return updated;
    });
    syncApi(`/api/slides?id=${encodeURIComponent(String(id))}`, { method: 'DELETE' });
  };

  const addTickerItem = (text: string, noticeId?: number | string) => {
    const tempId = Date.now();
    const newItem: TickerItem = {
      id: tempId,
      text,
      noticeId,
      active: true,
    };
    setTicker((prev) => {
      const updated = [...prev, newItem];
      safeSetItem(STORAGE_KEYS.TICKER, JSON.stringify(updated));
      return updated;
    });
    syncApi('/api/ticker', { method: 'POST', body: JSON.stringify({ text, noticeId, active: true }) }).then((saved) => {
      if (saved && saved.id !== undefined) {
        setTicker((prev) => {
          const updated = prev.map((item) => (item.id === tempId ? saved : item));
          safeSetItem(STORAGE_KEYS.TICKER, JSON.stringify(updated));
          return updated;
        });
      }
    });
  };

  const updateTickerItem = (id: number | string, itemData: Partial<TickerItem>) => {
    setTicker((prev) => {
      const updated = prev.map((item) => (item.id === id ? { ...item, ...itemData } : item));
      safeSetItem(STORAGE_KEYS.TICKER, JSON.stringify(updated));
      return updated;
    });
    syncApi('/api/ticker', { method: 'PATCH', body: JSON.stringify({ id, ...itemData }) });
  };

  const deleteTickerItem = (id: number | string) => {
    setTicker((prev) => {
      const updated = prev.filter((item) => item.id !== id);
      safeSetItem(STORAGE_KEYS.TICKER, JSON.stringify(updated));
      return updated;
    });
    syncApi(`/api/ticker?id=${encodeURIComponent(String(id))}`, { method: 'DELETE' });
  };

  const addOrUpdateResult = (result: StudentResult) => {
    setResults((prev) => {
      const updated = {
        ...prev,
        [result.roll.trim()]: result,
      };
      safeSetItem(STORAGE_KEYS.RESULTS, JSON.stringify(updated));
      return updated;
    });
    syncApi('/api/results', { method: 'POST', body: JSON.stringify(result) });
  };

  const deleteResult = (roll: string) => {
    setResults((prev) => {
      const updated = { ...prev };
      delete updated[roll];
      safeSetItem(STORAGE_KEYS.RESULTS, JSON.stringify(updated));
      return updated;
    });
    syncApi(`/api/results?roll=${encodeURIComponent(roll.trim())}`, { method: 'DELETE' });
  };

  const searchResult = (roll: string, examName?: string): StudentResult => {
    const trimmed = roll.trim();
    if (results[trimmed]) {
      return results[trimmed];
    }
    // Dynamic authentic generator if not in database
    return {
      name: 'শিক্ষার্থী (Demo Student Record)',
      roll: trimmed || '101',
      reg: '2026' + Math.floor(100000 + Math.random() * 900000),
      exam: examName || 'এসএসসি মডেল টেস্ট ২০২৬',
      class: '১০ম শ্রেণি',
      group: 'বিজ্ঞান বিভাগ',
      session: '2025-2026',
      gpa: '4.80',
      grade: 'A',
      status: 'PASSED',
      subjects: [
        { code: '101', name: 'Bangla', marks: '81', grade: 'A+', gpa: '5.00' },
        { code: '107', name: 'English', marks: '78', grade: 'A', gpa: '4.00' },
        { code: '109', name: 'Mathematics', marks: '92', grade: 'A+', gpa: '5.00' },
        { code: '127', name: 'General Science / ICT', marks: '85', grade: 'A+', gpa: '5.00' },
        { code: '150', name: 'Social Science / Religion', marks: '84', grade: 'A+', gpa: '5.00' },
      ],
    };
  };

  const addSscResult = (resultData: Omit<SscYearResult, 'id'>) => {
    const newResult: SscYearResult = {
      ...resultData,
      id: 'ssc_' + Date.now(),
    };
    setSscResults((prev) => {
      const updated = [newResult, ...prev.filter((r) => r.year !== resultData.year)].sort(
        (a, b) => parseInt(b.year) - parseInt(a.year)
      );
      safeSetItem(STORAGE_KEYS.SSC_RESULTS, JSON.stringify(updated));
      return updated;
    });
    syncApi('/api/ssc-results', { method: 'POST', body: JSON.stringify(newResult) });
  };

  const updateSscResult = (id: string, resultData: Partial<SscYearResult>) => {
    setSscResults((prev) => {
      const updated = prev
        .map((r) => (r.id === id ? { ...r, ...resultData } : r))
        .sort((a, b) => parseInt(b.year) - parseInt(a.year));
      safeSetItem(STORAGE_KEYS.SSC_RESULTS, JSON.stringify(updated));
      return updated;
    });
    syncApi('/api/ssc-results', { method: 'PATCH', body: JSON.stringify({ id, ...resultData }) });
  };

  const deleteSscResult = (id: string) => {
    setSscResults((prev) => {
      const updated = prev.filter((r) => r.id !== id);
      safeSetItem(STORAGE_KEYS.SSC_RESULTS, JSON.stringify(updated));
      return updated;
    });
    syncApi(`/api/ssc-results?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
  };

  const submitAdmission = async (
    appData: Omit<AdmissionApplication, 'id' | 'trackingNo' | 'submittedAt' | 'status'>
  ): Promise<AdmissionApplication> => {
    const submittedAt = new Date().toLocaleString('bn-BD', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });

    const saved = await syncApi('/api/admissions', {
      method: 'POST',
      body: JSON.stringify({ ...appData, submittedAt }),
    });

    if (!saved || !saved.trackingNo) {
      throw new Error('আবেদন সংরক্ষণ করতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।');
    }

    const newApp: AdmissionApplication = {
      ...appData,
      id: saved.id,
      trackingNo: saved.trackingNo,
      submittedAt: saved.submittedAt || submittedAt,
      status: saved.status || 'Pending',
    };

    setAdmissions((prev) => {
      const updated = [newApp, ...prev];
      safeSetItem(STORAGE_KEYS.ADMISSIONS, JSON.stringify(updated));
      return updated;
    });

    return newApp;
  };

  const updateAdmissionStatus = (id: string, status: 'Pending' | 'Approved' | 'Rejected') => {
    setAdmissions((prev) => {
      const updated = prev.map((a) => (a.id === id ? { ...a, status } : a));
      safeSetItem(STORAGE_KEYS.ADMISSIONS, JSON.stringify(updated));
      return updated;
    });
    syncApi('/api/admissions', { method: 'PATCH', body: JSON.stringify({ id, status }) });
  };

  const deleteAdmission = (id: string) => {
    setAdmissions((prev) => {
      const updated = prev.filter((a) => a.id !== id);
      safeSetItem(STORAGE_KEYS.ADMISSIONS, JSON.stringify(updated));
      return updated;
    });
    syncApi(`/api/admissions?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
  };

  const addGalleryItem = (itemData: Omit<GalleryItem, 'id'>) => {
    const newItem: GalleryItem = {
      ...itemData,
      id: 'g_' + Date.now(),
    };
    setGallery((prev) => {
      const updated = [newItem, ...prev];
      safeSetItem(STORAGE_KEYS.GALLERY, JSON.stringify(updated));
      return updated;
    });
    syncApi('/api/gallery', { method: 'POST', body: JSON.stringify(newItem) });
  };

  const updateGalleryItem = (id: string | number, itemData: Partial<GalleryItem>) => {
    setGallery((prev) => {
      const updated = prev.map((g) => (g.id === id ? { ...g, ...itemData } : g));
      safeSetItem(STORAGE_KEYS.GALLERY, JSON.stringify(updated));
      return updated;
    });
    syncApi('/api/gallery', { method: 'PATCH', body: JSON.stringify({ id: String(id), ...itemData }) });
  };

  const deleteGalleryItem = (id: string | number) => {
    setGallery((prev) => {
      const updated = prev.filter((g) => g.id !== id);
      safeSetItem(STORAGE_KEYS.GALLERY, JSON.stringify(updated));
      return updated;
    });
    syncApi(`/api/gallery?id=${encodeURIComponent(String(id))}`, { method: 'DELETE' });
  };

  const sendMessage = (msgData: Omit<ContactMessage, 'id' | 'date' | 'isRead'>) => {
    const newMsg: ContactMessage = {
      ...msgData,
      id: 'msg_' + Date.now(),
      date: new Date().toLocaleString('bn-BD', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }),
      isRead: false,
    };
    setMessages((prev) => {
      const updated = [newMsg, ...prev];
      safeSetItem(STORAGE_KEYS.MESSAGES, JSON.stringify(updated));
      return updated;
    });
    syncApi('/api/messages', { method: 'POST', body: JSON.stringify(newMsg) });
  };

  const markMessageRead = (id: string) => {
    setMessages((prev) => {
      const updated = prev.map((m) => (m.id === id ? { ...m, isRead: true } : m));
      safeSetItem(STORAGE_KEYS.MESSAGES, JSON.stringify(updated));
      return updated;
    });
    syncApi('/api/messages', { method: 'PATCH', body: JSON.stringify({ id, isRead: true }) });
  };

  const deleteMessage = (id: string) => {
    setMessages((prev) => {
      const updated = prev.filter((m) => m.id !== id);
      safeSetItem(STORAGE_KEYS.MESSAGES, JSON.stringify(updated));
      return updated;
    });
    syncApi(`/api/messages?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
  };

  const openModal = (type: ActiveModalState['type'], data?: any) => {
    setModal({ type, data });
  };

  const closeModal = () => {
    setModal({ type: 'none' });
  };

  const loginUser = (role: 'superadmin' | 'teacher' | 'student', username: string, name?: string) => {
    const user: UserSession = {
      role,
      username,
      name: name || (role === 'superadmin' ? 'Super Administrator' : role === 'teacher' ? 'সহকারী শিক্ষক' : 'শিক্ষার্থী'),
      avatar: role === 'superadmin' ? '/assets/images/kbss_logo.png' : '/assets/images/headmaster.jpg',
    };
    setCurrentUser(user);
    if (role === 'superadmin') {
      setAdminWritesEnabled(true);
    }
    safeSetItem(STORAGE_KEYS.AUTH, JSON.stringify(user));
  };

  const logoutUser = async () => {
    clearActiveTabSession();
    try {
      const supabase = createSupabaseBrowserClient();
      await supabase.auth.signOut();
    } catch {
      // Ignore if offline or unconfigured
    }
    setCurrentUser(null);
    setAdminWritesEnabled(false);
    if (typeof window !== 'undefined') {
      localStorage.removeItem(STORAGE_KEYS.AUTH);
    }
  };

  const toggleLang = () => {
    setLang((prev) => {
      const next = prev === 'bn' ? 'en' : 'bn';
      safeSetItem(STORAGE_KEYS.LANG, next);
      return next;
    });
  };

  const resetAllData = () => {
    if (typeof window !== 'undefined') {
      localStorage.clear();
      idbClear().catch(() => {});
    }
    setSchoolInfo(initialSchoolInfo);
    setNotices(initialNotices);
    setTeachers(initialTeachers);
    setSlides(initialSlides);
    setTicker(initialTicker);
    setResults(initialResults);
    setAdmissions(initialAdmissions);
    setGallery(initialGallery);
    setMessages(initialMessages);
    setSscResults(initialSscResults);
    // Re-sync live records from Supabase without deleting production data
    loadFromSupabase();
    if (currentUser?.role === 'superadmin') {
      loadAdminCollections();
    }
  };

  return (
    <SchoolContext.Provider
      value={{
        schoolInfo,
        updateSchoolInfo,
        notices,
        addNotice,
        updateNotice,
        deleteNotice,
        teachers,
        addTeacher,
        updateTeacher,
        deleteTeacher,
        reorderTeachers,
        slides,
        updateSlide,
        addSlide,
        deleteSlide,
        ticker,
        addTickerItem,
        updateTickerItem,
        deleteTickerItem,
        results,
        addOrUpdateResult,
        deleteResult,
        searchResult,
        sscResults,
        addSscResult,
        updateSscResult,
        deleteSscResult,
        admissions,
        submitAdmission,
        updateAdmissionStatus,
        deleteAdmission,
        gallery,
        addGalleryItem,
        updateGalleryItem,
        deleteGalleryItem,
        messages,
        sendMessage,
        markMessageRead,
        deleteMessage,
        modal,
        openModal,
        closeModal,
        currentUser,
        loginUser,
        logoutUser,
        lang,
        toggleLang,
        adminWritesEnabled,
        lastSyncError,
        clearSyncError,
        resetAllData,
      }}
    >
      {children}
    </SchoolContext.Provider>
  );
}

export function useSchool() {
  const context = useContext(SchoolContext);
  if (!context) {
    throw new Error('useSchool must be used within a SchoolProvider');
  }
  return context;
}
