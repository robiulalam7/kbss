export interface Notice {
  id: number | string;
  day: string;
  month: string;
  year: string;
  category: 'admission' | 'exam' | 'academic' | 'admin';
  badgeClass?: string;
  badgeText: string;
  title: string;
  isNew: boolean;
  desc: string;
  attachmentUrl?: string;
}

export type TeacherCategory = 'teacher' | 'smc' | 'staff';

export interface Teacher {
  id: string;
  name: string;
  role: string;
  subject: string;
  phone: string;
  edu: string;
  photo: string;
  category?: TeacherCategory;
  order?: number;
}

export interface SubjectMark {
  code: string;
  name: string;
  marks: string;
  grade: string;
  gpa: string;
}

export interface StudentResult {
  id?: string;
  name: string;
  roll: string;
  reg: string;
  exam: string;
  class: string;
  group: string;
  session: string;
  gpa: string;
  grade: string;
  status: 'PASSED' | 'FAILED' | 'PROMOTED';
  subjects: SubjectMark[];
}

export interface SscYearResult {
  id: string;
  year: string;
  examName: string;
  totalExaminees: number;
  passed: number;
  gpa5Count: number;
  passRate: string;
  pdfUrl: string;
  pdfFileName?: string;
  publishDate: string;
  description?: string;
}

export interface AdmissionApplication {
  id: string;
  trackingNo: string;
  studentNameEn: string;
  studentNameBn: string;
  desiredClass: string;
  dob: string;
  fatherName: string;
  fatherNameEn?: string;
  motherName: string;
  motherNameEn?: string;
  class5Result?: string;
  mobile: string;
  prevSchool: string;
  address: string;
  submittedAt: string;
  status: 'Pending' | 'Approved' | 'Rejected';
}

export interface HeroSlide {
  id: string | number;
  tag: string;
  titlePrefix: string;
  titleHighlight: string;
  desc: string;
  image: string;
  btn1Text: string;
  btn1Link: string;
  btn2Text: string;
  btn2Link: string;
}

export interface TickerItem {
  id: number | string;
  text: string;
  noticeId?: number | string;
  active: boolean;
}

export interface GalleryItem {
  id: string | number;
  title: string;
  caption: string;
  image: string;
  category: 'campus' | 'lab' | 'sports';
  mediaType?: 'image' | 'video';
}

export interface SchoolInfo {
  schoolNameBn: string;
  schoolNameEn: string;
  eiin: string;
  schoolCode: string;
  estYear: string;
  board: string;
  district: string;
  upazila: string;
  village: string;
  postOffice: string;
  phone1: string;
  phone2: string;
  email: string;
  officeHours: string;
  mapEmbedUrl: string;
  facebookUrl: string;
  youtubeUrl: string;
  stats: {
    est: string;
    students: string;
    teachers: string;
    passRate: string;
  };
  chairman: {
    name: string;
    role: string;
    title: string;
    photo: string;
    summary: string;
    speech: string[];
  };
  headmaster: {
    name: string;
    role: string;
    title: string;
    photo: string;
    summary: string;
    speech: string[];
  };
  developer: {
    name: string;
    role: string;
    company: string;
    phone: string;
    email: string;
    avatar: string;
  };
}

export interface ContactMessage {
  id: string;
  name: string;
  mobile: string;
  email: string;
  subject: string;
  message: string;
  date: string;
  isRead: boolean;
}

export interface StudentProfile {
  id: string;
  email: string;
  fullName: string;
  roll: string;
  reg: string;
  className: string;
  studentGroup: string;
  session: string;
  phone: string;
  avatarUrl?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface StudyResource {
  id: string;
  title: string;
  subject: string;
  className: string;
  studentGroup: string;
  fileUrl: string;
  fileName: string;
  fileType: 'pdf' | 'doc' | 'docx' | 'link';
  fileSize: string;
  storagePath?: string;
  description: string;
  uploadedBy?: string;
  createdAt: string;
}
