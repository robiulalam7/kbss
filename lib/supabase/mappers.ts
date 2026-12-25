import {
  Notice,
  Teacher,
  StudentResult,
  SscYearResult,
  AdmissionApplication,
  HeroSlide,
  TickerItem,
  GalleryItem,
  ContactMessage,
  StudentProfile,
  StudyResource,
} from '@/types/school';

export function mapNoticeFromDb(row: any): Notice {
  return {
    id: row.id,
    day: row.day,
    month: row.month,
    year: row.year,
    category: row.category,
    badgeClass: row.badge_class || '',
    badgeText: row.badge_text,
    title: row.title,
    isNew: Boolean(row.is_new),
    desc: row.description || '',
    attachmentUrl: row.attachment_url || '',
  };
}

export function mapNoticeToDb(notice: Partial<Notice>) {
  const payload: Record<string, any> = {};
  if (notice.day !== undefined) payload.day = notice.day;
  if (notice.month !== undefined) payload.month = notice.month;
  if (notice.year !== undefined) payload.year = notice.year;
  if (notice.category !== undefined) payload.category = notice.category;
  if (notice.badgeClass !== undefined) payload.badge_class = notice.badgeClass;
  if (notice.badgeText !== undefined) payload.badge_text = notice.badgeText;
  if (notice.title !== undefined) payload.title = notice.title;
  if (notice.isNew !== undefined) payload.is_new = notice.isNew;
  if (notice.desc !== undefined) payload.description = notice.desc;
  if (notice.attachmentUrl !== undefined) payload.attachment_url = notice.attachmentUrl;
  return payload;
}

export function mapTeacherFromDb(row: any): Teacher {
  return {
    id: row.id,
    name: row.name,
    role: row.role,
    subject: row.subject,
    phone: row.phone || '',
    edu: row.edu || '',
    photo: row.photo || '',
    category:
      row.category === 'smc' || row.category === 'staff' || row.category === 'teacher'
        ? row.category
        : undefined,
    order: row.sort_order ?? 0,
  };
}

export function mapTeacherToDb(teacher: Partial<Teacher>) {
  const payload: Record<string, any> = {};
  if (teacher.id !== undefined) payload.id = teacher.id;
  if (teacher.name !== undefined) payload.name = teacher.name;
  if (teacher.role !== undefined) payload.role = teacher.role;
  if (teacher.subject !== undefined) payload.subject = teacher.subject;
  if (teacher.phone !== undefined) payload.phone = teacher.phone;
  if (teacher.edu !== undefined) payload.edu = teacher.edu;
  if (teacher.photo !== undefined) payload.photo = teacher.photo;
  if (teacher.category !== undefined) payload.category = teacher.category;
  if (teacher.order !== undefined) payload.sort_order = teacher.order;
  return payload;
}

export function mapSlideFromDb(row: any): HeroSlide {
  return {
    id: row.id,
    tag: row.tag || '',
    titlePrefix: row.title_prefix || '',
    titleHighlight: row.title_highlight || '',
    desc: row.description || '',
    image: row.image,
    btn1Text: row.btn1_text || '',
    btn1Link: row.btn1_link || '',
    btn2Text: row.btn2_text || '',
    btn2Link: row.btn2_link || '',
  };
}

export function mapSlideToDb(slide: Partial<HeroSlide>) {
  const payload: Record<string, any> = {};
  if (slide.tag !== undefined) payload.tag = slide.tag;
  if (slide.titlePrefix !== undefined) payload.title_prefix = slide.titlePrefix;
  if (slide.titleHighlight !== undefined) payload.title_highlight = slide.titleHighlight;
  if (slide.desc !== undefined) payload.description = slide.desc;
  if (slide.image !== undefined) payload.image = slide.image;
  if (slide.btn1Text !== undefined) payload.btn1_text = slide.btn1Text;
  if (slide.btn1Link !== undefined) payload.btn1_link = slide.btn1Link;
  if (slide.btn2Text !== undefined) payload.btn2_text = slide.btn2Text;
  if (slide.btn2Link !== undefined) payload.btn2_link = slide.btn2Link;
  return payload;
}

export function mapTickerFromDb(row: any): TickerItem {
  return {
    id: row.id,
    text: row.text,
    noticeId: row.notice_id ?? undefined,
    active: Boolean(row.active),
  };
}

export function mapTickerToDb(item: Partial<TickerItem>) {
  const payload: Record<string, any> = {};
  if (item.text !== undefined) payload.text = item.text;
  if (item.noticeId !== undefined) {
    const parsed = Number(item.noticeId);
    payload.notice_id = Number.isFinite(parsed) && parsed > 0 ? parsed : null;
  }
  if (item.active !== undefined) payload.active = item.active;
  return payload;
}

export function mapResultFromDb(row: any): StudentResult {
  return {
    id: row.id,
    name: row.name,
    roll: row.roll,
    reg: row.reg || '',
    exam: row.exam,
    class: row.class_name,
    group: row.student_group || '',
    session: row.session || '',
    gpa: row.gpa,
    grade: row.grade,
    status: row.status,
    subjects: Array.isArray(row.subjects) ? row.subjects : [],
  };
}

export function mapResultToDb(result: StudentResult) {
  return {
    id: result.id || `res_${result.roll.trim()}`,
    name: result.name,
    roll: result.roll.trim(),
    reg: result.reg || '',
    exam: result.exam,
    class_name: result.class,
    student_group: result.group || '',
    session: result.session || '',
    gpa: result.gpa,
    grade: result.grade,
    status: result.status,
    subjects: result.subjects || [],
    updated_at: new Date().toISOString(),
  };
}

export function mapSscResultFromDb(row: any): SscYearResult {
  return {
    id: row.id,
    year: row.year,
    examName: row.exam_name,
    totalExaminees: row.total_examinees,
    passed: row.passed,
    gpa5Count: row.gpa5_count,
    passRate: row.pass_rate,
    pdfUrl: row.pdf_url || '',
    pdfFileName: row.pdf_file_name || '',
    publishDate: row.publish_date || '',
    description: row.description || '',
  };
}

export function mapSscResultToDb(result: Partial<SscYearResult>) {
  const payload: Record<string, any> = {};
  if (result.id !== undefined) payload.id = result.id;
  if (result.year !== undefined) payload.year = result.year;
  if (result.examName !== undefined) payload.exam_name = result.examName;
  if (result.totalExaminees !== undefined) payload.total_examinees = result.totalExaminees;
  if (result.passed !== undefined) payload.passed = result.passed;
  if (result.gpa5Count !== undefined) payload.gpa5_count = result.gpa5Count;
  if (result.passRate !== undefined) payload.pass_rate = result.passRate;
  if (result.pdfUrl !== undefined) payload.pdf_url = result.pdfUrl;
  if (result.pdfFileName !== undefined) payload.pdf_file_name = result.pdfFileName;
  if (result.publishDate !== undefined) payload.publish_date = result.publishDate;
  if (result.description !== undefined) payload.description = result.description;
  return payload;
}

export function mapAdmissionFromDb(row: any): AdmissionApplication {
  return {
    id: row.id,
    trackingNo: row.tracking_no,
    studentNameEn: row.student_name_en,
    studentNameBn: row.student_name_bn || '',
    desiredClass: row.desired_class,
    dob: row.dob,
    fatherName: row.father_name,
    fatherNameEn: row.father_name_en || '',
    motherName: row.mother_name,
    motherNameEn: row.mother_name_en || '',
    class5Result: row.class5_result || '',
    mobile: row.mobile,
    prevSchool: row.prev_school || '',
    address: row.address || '',
    submittedAt: row.submitted_at,
    status: row.status,
  };
}

export function mapAdmissionToDb(app: Partial<AdmissionApplication>) {
  const payload: Record<string, any> = {};
  if (app.id !== undefined) payload.id = app.id;
  if (app.trackingNo !== undefined) payload.tracking_no = app.trackingNo;
  if (app.studentNameEn !== undefined) payload.student_name_en = app.studentNameEn;
  if (app.studentNameBn !== undefined) payload.student_name_bn = app.studentNameBn;
  if (app.desiredClass !== undefined) payload.desired_class = app.desiredClass;
  if (app.dob !== undefined) payload.dob = app.dob;
  if (app.fatherName !== undefined) payload.father_name = app.fatherName;
  if (app.fatherNameEn !== undefined) payload.father_name_en = app.fatherNameEn;
  if (app.motherName !== undefined) payload.mother_name = app.motherName;
  if (app.motherNameEn !== undefined) payload.mother_name_en = app.motherNameEn;
  if (app.class5Result !== undefined) payload.class5_result = app.class5Result;
  if (app.mobile !== undefined) payload.mobile = app.mobile;
  if (app.prevSchool !== undefined) payload.prev_school = app.prevSchool;
  if (app.address !== undefined) payload.address = app.address;
  if (app.submittedAt !== undefined) payload.submitted_at = app.submittedAt;
  if (app.status !== undefined) payload.status = app.status;
  return payload;
}

export function mapGalleryFromDb(row: any): GalleryItem {
  return {
    id: row.id,
    title: row.title,
    caption: row.caption || '',
    image: row.image,
    category: row.category,
    mediaType: row.media_type === 'video' ? 'video' : 'image',
  };
}

export function mapGalleryToDb(item: Partial<GalleryItem>) {
  const payload: Record<string, any> = {};
  if (item.id !== undefined) payload.id = String(item.id);
  if (item.title !== undefined) payload.title = item.title;
  if (item.caption !== undefined) payload.caption = item.caption;
  if (item.image !== undefined) payload.image = item.image;
  if (item.category !== undefined) payload.category = item.category;
  if (item.mediaType !== undefined) payload.media_type = item.mediaType;
  return payload;
}

export function mapMessageFromDb(row: any): ContactMessage {
  return {
    id: row.id,
    name: row.name,
    mobile: row.mobile || '',
    email: row.email || '',
    subject: row.subject || '',
    message: row.message,
    date: row.date,
    isRead: Boolean(row.is_read),
  };
}

export function mapMessageToDb(msg: Partial<ContactMessage>) {
  const payload: Record<string, any> = {};
  if (msg.id !== undefined) payload.id = msg.id;
  if (msg.name !== undefined) payload.name = msg.name;
  if (msg.mobile !== undefined) payload.mobile = msg.mobile;
  if (msg.email !== undefined) payload.email = msg.email;
  if (msg.subject !== undefined) payload.subject = msg.subject;
  if (msg.message !== undefined) payload.message = msg.message;
  if (msg.date !== undefined) payload.date = msg.date;
  if (msg.isRead !== undefined) payload.is_read = msg.isRead;
  return payload;
}

export function mapStudentProfileFromDb(row: any): StudentProfile {
  return {
    id: row.id,
    email: row.email,
    fullName: row.full_name,
    roll: row.roll,
    reg: row.reg || '',
    className: row.class_name,
    studentGroup: row.student_group || 'সাধারণ',
    session: row.session || '2026',
    phone: row.phone || '',
    avatarUrl: row.avatar_url || '',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapStudyResourceFromDb(row: any): StudyResource {
  return {
    id: row.id,
    title: row.title,
    subject: row.subject || '',
    className: row.class_name || 'সকল শ্রেণি',
    studentGroup: row.student_group || 'সকল বিভাগ',
    fileUrl: row.file_url,
    fileName: row.file_name,
    fileType: row.file_type,
    fileSize: row.file_size || '',
    storagePath: row.storage_path || '',
    description: row.description || '',
    uploadedBy: row.uploaded_by || '',
    createdAt: row.created_at,
  };
}

