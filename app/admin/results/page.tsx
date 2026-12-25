'use client';

import React, { useState, useRef } from 'react';
import AdminLayout from '@/components/Admin/AdminLayout';
import { useSchool } from '@/context/SchoolContext';
import { StudentResult, SubjectMark, SscYearResult } from '@/types/school';
import ClassResultSheetsTab from '@/components/Admin/ClassResultSheetsTab';

export default function AdminResultsPage() {
  const {
    results,
    addOrUpdateResult,
    deleteResult,
    schoolInfo,
    sscResults,
    addSscResult,
    updateSscResult,
    deleteSscResult,
  } = useSchool();

  const [activeMainTab, setActiveMainTab] = useState<'ssc_sheets' | 'class_sheets' | 'individual_students'>('ssc_sheets');
  const [searchTerm, setSearchTerm] = useState('');

  // SSC PDF Modal state
  const [isSscModalOpen, setIsSscModalOpen] = useState(false);
  const [editingSsc, setEditingSsc] = useState<SscYearResult | null>(null);
  const [sscForm, setSscForm] = useState<Omit<SscYearResult, 'id'>>({
    year: '2026',
    examName: 'এসএসসি পরীক্ষা ২০২৬ (SSC Exam 2026)',
    totalExaminees: 198,
    passed: 195,
    gpa5Count: 52,
    passRate: '৯৮.৪৮%',
    pdfUrl: '/uploads/ssc_result_2026.pdf',
    pdfFileName: 'ssc_result_2026.pdf',
    publishDate: '১২ মে ২০২৬',
    description: 'কুমিল্লা শিক্ষা বোর্ডের অধীনে অনুষ্ঠিত ২০২৬ সালের এসএসসি পরীক্ষায় রেকর্ড সাফল্য।',
  });
  const [isUploadingPdf, setIsUploadingPdf] = useState(false);
  const [pdfUploadSuccessMsg, setPdfUploadSuccessMsg] = useState<string | null>(null);
  const pdfInputRef = useRef<HTMLInputElement>(null);
  const [previewingPdfUrl, setPreviewingPdfUrl] = useState<string | null>(null);

  // Individual Student Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [previewingResult, setPreviewingResult] = useState<StudentResult | null>(null);
  const [form, setForm] = useState<StudentResult>({
    roll: '',
    name: '',
    reg: '',
    exam: 'এসএসসি মডেল টেস্ট ২০২৬',
    class: '১০ম শ্রেণি (Class 10)',
    group: 'বিজ্ঞান (Science)',
    session: '2025-2026',
    gpa: '5.00',
    grade: 'A+',
    status: 'PASSED',
    subjects: [
      { code: '101', name: 'Bangla', marks: '85', grade: 'A+', gpa: '5.00' },
      { code: '107', name: 'English', marks: '80', grade: 'A+', gpa: '5.00' },
      { code: '109', name: 'Mathematics', marks: '90', grade: 'A+', gpa: '5.00' },
      { code: '136', name: 'Physics / Science', marks: '88', grade: 'A+', gpa: '5.00' },
      { code: '154', name: 'ICT', marks: '45', grade: 'A+', gpa: '5.00' },
    ],
  });

  // Open Add SSC Modal
  const openAddSscModal = () => {
    setEditingSsc(null);
    setPdfUploadSuccessMsg(null);
    setSscForm({
      year: new Date().getFullYear().toString(),
      examName: `এসএসসি পরীক্ষা ${new Date().getFullYear()} (SSC Exam ${new Date().getFullYear()})`,
      totalExaminees: 190,
      passed: 185,
      gpa5Count: 45,
      passRate: '৯৭.৫০%',
      pdfUrl: '/uploads/ssc_result_2026.pdf',
      pdfFileName: 'ssc_result.pdf',
      publishDate: new Date().toLocaleDateString('bn-BD', { dateStyle: 'long' }),
      description: 'অফিসিয়াল বোর্ড রেজাল্ট বিবরণী ও পরীক্ষার্থী তালিকা।',
    });
    setIsSscModalOpen(true);
  };

  // Open Edit SSC Modal
  const openEditSscModal = (item: SscYearResult) => {
    setEditingSsc(item);
    setPdfUploadSuccessMsg(null);
    setSscForm({
      year: item.year,
      examName: item.examName,
      totalExaminees: item.totalExaminees,
      passed: item.passed,
      gpa5Count: item.gpa5Count,
      passRate: item.passRate,
      pdfUrl: item.pdfUrl,
      pdfFileName: item.pdfFileName || `${item.year}_ssc_result.pdf`,
      publishDate: item.publishDate,
      description: item.description || '',
    });
    setIsSscModalOpen(true);
  };

  // Handle PDF file upload from admin's device
  const handlePdfUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.toLowerCase().endsWith('.pdf') && file.type !== 'application/pdf') {
      alert('অনুগ্রহ করে শুধুমাত্র PDF ফাইল নির্বাচন করুন।');
      return;
    }

    setIsUploadingPdf(true);
    setPdfUploadSuccessMsg(null);

    try {
      let finalUrl = '';
      // Try uploading to server endpoint /api/upload
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      if (res.ok) {
        const data = await res.json();
        if (data.success && data.url) {
          finalUrl = data.url;
        }
      }

      // If server upload not saved or fallback, convert to base64 Data URL
      if (!finalUrl) {
        const reader = new FileReader();
        finalUrl = await new Promise((resolve, reject) => {
          reader.onload = () => resolve(reader.result as string);
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });
      }

      setSscForm((prev) => ({
        ...prev,
        pdfUrl: finalUrl,
        pdfFileName: file.name,
      }));

      const sizeKB = Math.round(file.size / 1024);
      setPdfUploadSuccessMsg(`PDF সফলভাবে আপলোড হয়েছে: ${file.name} (${sizeKB} KB)`);
    } catch (err: any) {
      alert('পিডিএফ আপলোড করতে সমস্যা হয়েছে: ' + (err?.message || 'Error'));
    } finally {
      setIsUploadingPdf(false);
      e.target.value = '';
    }
  };

  // Save SSC Result record
  const handleSscSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sscForm.year || !sscForm.examName || !sscForm.pdfUrl) {
      alert('অনুগ্রহ করে বছর, পরীক্ষার নাম এবং রেজাল্ট শিট PDF নিশ্চিত করুন।');
      return;
    }

    if (editingSsc) {
      updateSscResult(editingSsc.id, sscForm);
    } else {
      addSscResult(sscForm);
    }
    setIsSscModalOpen(false);
  };

  // Open Individual student Add Modal
  const openAddModal = () => {
    setForm({
      roll: '',
      name: '',
      reg: '2026' + Math.floor(100000 + Math.random() * 900000),
      exam: 'এসএসসি মডেল টেস্ট ২০২৬',
      class: '১০ম শ্রেণি (Class 10)',
      group: 'বিজ্ঞান (Science)',
      session: '2025-2026',
      gpa: '5.00',
      grade: 'A+',
      status: 'PASSED',
      subjects: [
        { code: '101', name: 'Bangla', marks: '85', grade: 'A+', gpa: '5.00' },
        { code: '107', name: 'English', marks: '80', grade: 'A+', gpa: '5.00' },
        { code: '109', name: 'Mathematics', marks: '90', grade: 'A+', gpa: '5.00' },
        { code: '136', name: 'Physics / Science', marks: '88', grade: 'A+', gpa: '5.00' },
        { code: '154', name: 'ICT', marks: '45', grade: 'A+', gpa: '5.00' },
      ],
    });
    setIsModalOpen(true);
  };

  const openEditModal = (res: StudentResult) => {
    setForm({ ...res });
    setIsModalOpen(true);
  };

  const handleSubjectChange = (index: number, field: keyof SubjectMark, value: string) => {
    const updated = [...form.subjects];
    updated[index] = { ...updated[index], [field]: value };
    setForm({ ...form, subjects: updated });
  };

  const addSubjectRow = () => {
    setForm({
      ...form,
      subjects: [...form.subjects, { code: '100', name: 'New Subject', marks: '80', grade: 'A+', gpa: '5.00' }],
    });
  };

  const removeSubjectRow = (index: number) => {
    setForm({
      ...form,
      subjects: form.subjects.filter((_, i) => i !== index),
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.roll || !form.name) return;
    addOrUpdateResult(form);
    setIsModalOpen(false);
  };

  const resultsList = Object.values(results);
  const filtered = resultsList.filter(
    (r) =>
      r.roll.includes(searchTerm) ||
      r.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.exam.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <AdminLayout
      title="পরীক্ষার ফলাফল ও মার্কশিট ব্যবস্থাপনা"
      subtitle="বিগত ৫ বছরের এসএসসি ফলাফল শিট (PDF আপলোড) এবং শিক্ষার্থীদের ডিজিটাল মার্কশিট নিয়ন্ত্রণ করুন"
    >
      {/* Main Switcher Tabs */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: '22px', flexWrap: 'wrap' }}>
        <button
          type="button"
          className={`btn-admin-primary ${activeMainTab === 'ssc_sheets' ? '' : 'btn-admin-outline'}`}
          onClick={() => setActiveMainTab('ssc_sheets')}
          style={activeMainTab !== 'ssc_sheets' ? { background: '#ffffff' } : {}}
        >
          <i className="fas fa-file-pdf"></i> এসএসসি বার্ষিক ফলাফল শিট ও PDF আপলোড ({sscResults.length}টি বছর)
        </button>

        <button
          type="button"
          className={`btn-admin-primary ${activeMainTab === 'class_sheets' ? '' : 'btn-admin-outline'}`}
          onClick={() => setActiveMainTab('class_sheets')}
          style={activeMainTab !== 'class_sheets' ? { background: '#ffffff' } : {}}
        >
          <i className="fas fa-layer-group"></i> শ্রেণিভিত্তিক রেজাল্ট (৬ষ্ঠ–১০ম PDF)
        </button>

        <button
          type="button"
          className={`btn-admin-primary ${activeMainTab === 'individual_students' ? '' : 'btn-admin-outline'}`}
          onClick={() => setActiveMainTab('individual_students')}
          style={activeMainTab !== 'individual_students' ? { background: '#ffffff' } : {}}
        >
          <i className="fas fa-user-graduate"></i> শিক্ষার্থীদের রোলভিত্তিক মার্কশিট রেকর্ড ({resultsList.length}টি)
        </button>
      </div>

      {/* =========================================================================
          SECTION: CLASS-WISE RESULT SHEETS (CLASS 6-10 PDF)
         ========================================================================= */}
      {activeMainTab === 'class_sheets' && <ClassResultSheetsTab />}

      {/* =========================================================================
          SECTION 1: SSC YEAR RESULTS & PDF UPLOADS
         ========================================================================= */}
      {activeMainTab === 'ssc_sheets' && (
        <div className="admin-card">
          <div className="admin-card-header">
            <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
              <button type="button" className="btn-admin-primary" onClick={openAddSscModal}>
                <i className="fas fa-cloud-upload-alt"></i> নতুন এসএসসি ফলাফল ও PDF শিট আপলোড করুন
              </button>
            </div>
            <span style={{ fontSize: '0.85rem', color: '#64748b' }}>
              আর্কাইভভুক্ত মোট বছর: <strong>{sscResults.length}</strong>টি
            </span>
          </div>

          <div className="admin-table-responsive">
            <table className="admin-table">
              <thead>
                <tr>
                  <th style={{ width: '90px' }}>বছর</th>
                  <th>পরীক্ষার নাম</th>
                  <th>মোট পরীক্ষার্থী</th>
                  <th>উত্তীর্ণ</th>
                  <th>জিপিএ-৫</th>
                  <th>পাসের হার</th>
                  <th>প্রকাশের তারিখ</th>
                  <th>রেজাল্ট শিট (PDF)</th>
                  <th style={{ width: '130px', textAlign: 'center' }}>অ্যাকশন</th>
                </tr>
              </thead>
              <tbody>
                {sscResults.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <span
                        style={{
                          background: '#0f172a',
                          color: '#fff',
                          padding: '4px 10px',
                          borderRadius: '6px',
                          fontWeight: 700,
                          fontSize: '0.9rem',
                        }}
                      >
                        {item.year}
                      </span>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600, color: '#0f172a' }}>{item.examName}</div>
                      <small style={{ color: '#64748b' }}>{item.description || 'বোর্ড রেজাল্ট'}</small>
                    </td>
                    <td>
                      <strong>{item.totalExaminees}</strong> জন
                    </td>
                    <td>
                      <strong style={{ color: '#15803d' }}>{item.passed}</strong> জন
                    </td>
                    <td>
                      <span className="admin-badge admin-badge-warning">{item.gpa5Count} জন</span>
                    </td>
                    <td>
                      <strong style={{ color: '#7e22ce', fontSize: '0.95rem' }}>{item.passRate}</strong>
                    </td>
                    <td>
                      <span style={{ fontSize: '0.82rem', color: '#475569' }}>{item.publishDate}</span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <button
                          type="button"
                          onClick={() => setPreviewingPdfUrl(item.pdfUrl)}
                          className="btn-admin-outline"
                          style={{ padding: '3px 8px', fontSize: '0.74rem', color: '#dc2626', borderColor: '#fca5a5' }}
                        >
                          <i className="fas fa-file-pdf"></i> PDF ভিউ
                        </button>
                        <a
                          href={item.pdfUrl}
                          download={`SSC_${item.year}_KBSS.pdf`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-admin-outline"
                          style={{ padding: '3px 8px', fontSize: '0.74rem', color: '#15803d' }}
                          title="ডাউনলোড করুন"
                        >
                          <i className="fas fa-download"></i>
                        </a>
                      </div>
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <div style={{ display: 'flex', gap: '6px', justifyContent: 'center' }}>
                        <button
                          type="button"
                          onClick={() => openEditSscModal(item)}
                          className="btn-action-icon btn-action-edit"
                          title="সম্পাদনা করুন"
                        >
                          <i className="fas fa-edit"></i>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (confirm(`${item.year} সালের এসএসসি ফলাফল ও রেজাল্ট শিট মুছে ফেলতে চান?`)) {
                              deleteSscResult(item.id);
                            }
                          }}
                          className="btn-action-icon btn-action-delete"
                          title="মুছে ফেলুন"
                        >
                          <i className="fas fa-trash-alt"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* =========================================================================
          SECTION 2: INDIVIDUAL STUDENT MARKSHEET DATABASE
         ========================================================================= */}
      {activeMainTab === 'individual_students' && (
        <div className="admin-card">
          <div className="admin-card-header">
            <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap', flex: '1 1 240px', minWidth: 0 }}>
              <button type="button" className="btn-admin-primary" onClick={openAddModal}>
                <i className="fas fa-plus-circle"></i> নতুন শিক্ষার্থী ফলাফল এন্ট্রি করুন
              </button>
              <div style={{ position: 'relative', flex: '1 1 180px', maxWidth: '240px' }}>
                <input
                  type="text"
                  placeholder="রোল বা নাম খুঁজুন..."
                  className="form-control"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  style={{ width: '100%', paddingLeft: '32px', fontSize: '0.84rem' }}
                />
                <i
                  className="fas fa-search"
                  style={{ position: 'absolute', left: '10px', top: '10px', color: '#94a3b8' }}
                ></i>
              </div>
            </div>
            <span style={{ fontSize: '0.85rem', color: '#64748b' }}>
              মোট ডাটা রেকর্ড: <strong>{filtered.length}</strong>টি
            </span>
          </div>

          <div className="admin-table-responsive">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>রোল নং</th>
                  <th>শিক্ষার্থীর নাম</th>
                  <th>পরীক্ষার নাম</th>
                  <th>শ্রেণি ও বিভাগ</th>
                  <th>রেজিস্ট্রেশন</th>
                  <th>GPA</th>
                  <th>গ্রেড</th>
                  <th>স্ট্যাটাস</th>
                  <th style={{ width: '120px', textAlign: 'center' }}>অ্যাকশন</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((res) => (
                  <tr key={res.roll}>
                    <td>
                      <strong style={{ color: '#0f172a', fontSize: '1rem' }}>{res.roll}</strong>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600, color: '#0f172a' }}>{res.name}</div>
                    </td>
                    <td>
                      <span className="admin-badge admin-badge-info">{res.exam}</span>
                    </td>
                    <td>{res.class}</td>
                    <td>{res.reg}</td>
                    <td>
                      <strong style={{ color: '#15803d', fontSize: '1rem' }}>{res.gpa}</strong>
                    </td>
                    <td>
                      <span className="admin-badge admin-badge-warning">{res.grade}</span>
                    </td>
                    <td>
                      <span
                        className={`admin-badge ${
                          res.status === 'PASSED' ? 'admin-badge-success' : 'admin-badge-danger'
                        }`}
                      >
                        {res.status}
                      </span>
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <div style={{ display: 'flex', gap: '6px', justifyContent: 'center' }}>
                        <button
                          type="button"
                          onClick={() => setPreviewingResult(res)}
                          className="btn-action-icon"
                          title="মার্কশিট দেখুন"
                        >
                          <i className="fas fa-print"></i>
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(res)}
                          className="btn-action-icon btn-action-edit"
                          title="সম্পাদনা করুন"
                        >
                          <i className="fas fa-edit"></i>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (confirm(`রোল ${res.roll}-এর ফলাফল মুছে ফেলতে চান?`)) {
                              deleteResult(res.roll);
                            }
                          }}
                          className="btn-action-icon btn-action-delete"
                          title="মুছে ফেলুন"
                        >
                          <i className="fas fa-trash-alt"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL: ADD / EDIT SSC RESULT & PDF UPLOAD
         ========================================================================= */}
      {isSscModalOpen && (
        <div className="admin-modal-backdrop" onClick={() => setIsSscModalOpen(false)}>
          <div className="admin-modal-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '700px' }}>
            <div className="admin-card-header">
              <div className="admin-card-title">
                <i className="fas fa-file-pdf" style={{ color: '#ea2027' }}></i>{' '}
                {editingSsc ? `${editingSsc.year} সালের এসএসসি ফলাফল ও PDF সম্পাদন` : 'নতুন এসএসসি ফলাফল ও PDF শিট আপলোড'}
              </div>
              <button
                type="button"
                className="btn-action-icon"
                onClick={() => setIsSscModalOpen(false)}
                style={{ border: 'none' }}
              >
                &times;
              </button>
            </div>
            <div className="admin-card-body">
              <form onSubmit={handleSscSubmit}>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">
                      পরীক্ষার সাল (Year) <span style={{ color: 'red' }}>*</span>
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="যেমন: 2026 / 2027"
                      value={sscForm.year}
                      onChange={(e) => setSscForm({ ...sscForm, year: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">
                      পরীক্ষার শিরোনাম <span style={{ color: 'red' }}>*</span>
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="যেমন: এসএসসি পরীক্ষা ২০২৬ (SSC Exam 2026)"
                      value={sscForm.examName}
                      onChange={(e) => setSscForm({ ...sscForm, examName: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">মোট পরীক্ষার্থী সংখ্যা</label>
                    <input
                      type="number"
                      className="form-control"
                      value={sscForm.totalExaminees}
                      onChange={(e) => setSscForm({ ...sscForm, totalExaminees: parseInt(e.target.value) || 0 })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">উত্তীর্ণ শিক্ষার্থী সংখ্যা</label>
                    <input
                      type="number"
                      className="form-control"
                      value={sscForm.passed}
                      onChange={(e) => setSscForm({ ...sscForm, passed: parseInt(e.target.value) || 0 })}
                      required
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">জিপিএ-৫ (A+) প্রাপ্ত সংখ্যা</label>
                    <input
                      type="number"
                      className="form-control"
                      value={sscForm.gpa5Count}
                      onChange={(e) => setSscForm({ ...sscForm, gpa5Count: parseInt(e.target.value) || 0 })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">পাসের হার (Pass Rate)</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="যেমন: ৯৮.৪৮%"
                      value={sscForm.passRate}
                      onChange={(e) => setSscForm({ ...sscForm, passRate: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">ফলাফল প্রকাশের তারিখ</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="যেমন: ১২ মে ২০২৬"
                      value={sscForm.publishDate}
                      onChange={(e) => setSscForm({ ...sscForm, publishDate: e.target.value })}
                      required
                    />
                  </div>
                </div>

                {/* DEVICE PDF UPLOAD BOX */}
                <div
                  style={{
                    background: '#f8fafc',
                    border: '2px dashed #cbd5e1',
                    borderRadius: '12px',
                    padding: '20px',
                    marginBottom: '20px',
                  }}
                >
                  <label className="form-label" style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <i className="fas fa-file-pdf" style={{ color: '#ea2027', fontSize: '1.2rem' }}></i>
                    ডিভাইস থেকে রেজাল্ট শিট PDF আপলোড করুন <span style={{ color: 'red' }}>*</span>
                  </label>

                  <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap', marginBottom: '10px' }}>
                    <input
                      ref={pdfInputRef}
                      type="file"
                      accept="application/pdf,.pdf"
                      onChange={handlePdfUpload}
                      style={{ display: 'none' }}
                    />

                    <button
                      type="button"
                      className="btn-admin-primary"
                      onClick={() => pdfInputRef.current?.click()}
                      disabled={isUploadingPdf}
                      style={{ padding: '9px 18px', fontSize: '0.88rem' }}
                    >
                      <i className="fas fa-cloud-upload-alt"></i>{' '}
                      {isUploadingPdf ? 'পিডিএফ আপলোড হচ্ছে...' : 'কম্পিউটার / মোবাইল থেকে PDF সিলেক্ট করুন'}
                    </button>

                    {sscForm.pdfUrl && (
                      <button
                        type="button"
                        className="btn-admin-outline"
                        onClick={() => setPreviewingPdfUrl(sscForm.pdfUrl)}
                        style={{ padding: '8px 14px', fontSize: '0.82rem' }}
                      >
                        <i className="fas fa-eye"></i> আপলোডকৃত PDF দেখুন
                      </button>
                    )}
                  </div>

                  {pdfUploadSuccessMsg && (
                    <div style={{ color: '#15803d', fontSize: '0.84rem', fontWeight: 600, marginTop: '6px' }}>
                      <i className="fas fa-check-circle" style={{ marginRight: '6px' }}></i>
                      {pdfUploadSuccessMsg}
                    </div>
                  )}

                  {/* PDF Path / URL Input */}
                  <div style={{ marginTop: '10px' }}>
                    <label style={{ fontSize: '0.78rem', color: '#64748b', display: 'block', marginBottom: '4px' }}>
                      পিডিএফ ফাইলের পাথ / লিঙ্ক:
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      value={sscForm.pdfUrl}
                      onChange={(e) => setSscForm({ ...sscForm, pdfUrl: e.target.value })}
                      placeholder="/uploads/ssc_result_2026.pdf অথবা https://..."
                      required
                      style={{ fontSize: '0.82rem', padding: '6px 12px' }}
                    />
                  </div>
                </div>

                <div style={{ marginBottom: '20px' }}>
                  <label className="form-label">সংক্ষিপ্ত বিবরণ বা মন্তব্য (ঐচ্ছিক)</label>
                  <textarea
                    className="form-control"
                    rows={3}
                    placeholder="যেমন: বিজ্ঞান বিভাগে শতভাগ পাস ও ৫২ জন জিপিএ-৫..."
                    value={sscForm.description}
                    onChange={(e) => setSscForm({ ...sscForm, description: e.target.value })}
                  ></textarea>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                  <button type="button" className="btn-admin-outline" onClick={() => setIsSscModalOpen(false)}>
                    বাতিল
                  </button>
                  <button type="submit" className="btn-admin-primary">
                    <i className="fas fa-save"></i> সংরক্ষণ করুন
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL: PDF PREVIEW MODAL
         ========================================================================= */}
      {previewingPdfUrl && (
        <div
          className="admin-modal-backdrop"
          onClick={() => setPreviewingPdfUrl(null)}
          style={{ zIndex: 9999 }}
        >
          <div
            className="admin-modal-card"
            onClick={(e) => e.stopPropagation()}
            style={{ maxWidth: '900px', height: '90vh', display: 'flex', flexDirection: 'column' }}
          >
            <div
              style={{
                padding: '14px 20px',
                background: '#0f172a',
                color: '#fff',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <i className="fas fa-file-pdf" style={{ color: '#ea2027', fontSize: '1.2rem' }}></i>
                <span style={{ fontWeight: 600 }}>এসএসসি রেজাল্ট শিট প্রিভিউ</span>
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <a
                  href={previewingPdfUrl}
                  download="SSC_Result_Sheet.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-admin-outline"
                  style={{
                    background: '#1e293b',
                    color: '#fff',
                    border: '1px solid #475569',
                    padding: '4px 12px',
                    fontSize: '0.8rem',
                    textDecoration: 'none',
                  }}
                >
                  <i className="fas fa-download"></i> ডাউনলোড
                </a>
                <button
                  type="button"
                  onClick={() => setPreviewingPdfUrl(null)}
                  style={{ background: 'transparent', border: 'none', color: '#fff', fontSize: '1.3rem', cursor: 'pointer' }}
                >
                  &times;
                </button>
              </div>
            </div>
            <div style={{ flex: 1, background: '#334155' }}>
              <iframe
                src={previewingPdfUrl}
                title="SSC Result Sheet Preview"
                width="100%"
                height="100%"
                style={{ border: 'none', display: 'block' }}
              />
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL: ADD / EDIT INDIVIDUAL STUDENT RESULT
         ========================================================================= */}
      {isModalOpen && (
        <div className="admin-modal-backdrop" onClick={() => setIsModalOpen(false)}>
          <div className="admin-modal-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '750px' }}>
            <div className="admin-card-header">
              <div className="admin-card-title">
                <i className="fas fa-award"></i> পরীক্ষার ফলাফল এন্ট্রি ও সম্পাদন
              </div>
              <button
                type="button"
                className="btn-action-icon"
                onClick={() => setIsModalOpen(false)}
                style={{ border: 'none' }}
              >
                &times;
              </button>
            </div>
            <div className="admin-card-body">
              <form onSubmit={handleSubmit}>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">
                      ক্লাস রোল নম্বর <span style={{ color: 'red' }}>*</span>
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      value={form.roll}
                      onChange={(e) => setForm({ ...form, roll: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">
                      শিক্ষার্থীর নাম <span style={{ color: 'red' }}>*</span>
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">রেজিস্ট্রেশন নম্বর</label>
                    <input
                      type="text"
                      className="form-control"
                      value={form.reg}
                      onChange={(e) => setForm({ ...form, reg: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">পরীক্ষার নাম</label>
                    <input
                      type="text"
                      className="form-control"
                      value={form.exam}
                      onChange={(e) => setForm({ ...form, exam: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">শ্রেণি</label>
                    <input
                      type="text"
                      className="form-control"
                      value={form.class}
                      onChange={(e) => setForm({ ...form, class: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">বিভাগ / গ্রুপ</label>
                    <input
                      type="text"
                      className="form-control"
                      value={form.group}
                      onChange={(e) => setForm({ ...form, group: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">শিক্ষাবর্ষ</label>
                    <input
                      type="text"
                      className="form-control"
                      value={form.session}
                      onChange={(e) => setForm({ ...form, session: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">জিপিএ (GPA)</label>
                    <input
                      type="text"
                      className="form-control"
                      value={form.gpa}
                      onChange={(e) => setForm({ ...form, gpa: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">লেটার গ্রেড</label>
                    <input
                      type="text"
                      className="form-control"
                      value={form.grade}
                      onChange={(e) => setForm({ ...form, grade: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">স্ট্যাটাস</label>
                    <select
                      className="form-control"
                      value={form.status}
                      onChange={(e) => setForm({ ...form, status: e.target.value as any })}
                    >
                      <option value="PASSED">উত্তীর্ণ (PASSED)</option>
                      <option value="FAILED">অনুত্তীর্ণ (FAILED)</option>
                      <option value="PROMOTED">উত্তীর্ণ সহ পদোন্নতি (PROMOTED)</option>
                    </select>
                  </div>
                </div>

                {/* Subject List */}
                <div style={{ marginTop: '20px', marginBottom: '14px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                    <h4 style={{ margin: 0, fontSize: '0.95rem' }}>বিষয় ও প্রাপ্ত নম্বরের বিবরণ</h4>
                    <button type="button" className="btn-admin-outline" onClick={addSubjectRow} style={{ padding: '4px 10px', fontSize: '0.78rem' }}>
                      <i className="fas fa-plus"></i> বিষয় যোগ করুন
                    </button>
                  </div>

                  <div style={{ maxHeight: '200px', overflowY: 'auto' }}>
                    {form.subjects.map((sub, index) => (
                      <div key={index} style={{ display: 'flex', gap: '8px', marginBottom: '8px', alignItems: 'center' }}>
                        <input
                          type="text"
                          placeholder="কোড"
                          style={{ width: '80px' }}
                          className="form-control"
                          value={sub.code}
                          onChange={(e) => handleSubjectChange(index, 'code', e.target.value)}
                        />
                        <input
                          type="text"
                          placeholder="বিষয়ের নাম"
                          style={{ flex: 1 }}
                          className="form-control"
                          value={sub.name}
                          onChange={(e) => handleSubjectChange(index, 'name', e.target.value)}
                        />
                        <input
                          type="text"
                          placeholder="নম্বর"
                          style={{ width: '70px' }}
                          className="form-control"
                          value={sub.marks}
                          onChange={(e) => handleSubjectChange(index, 'marks', e.target.value)}
                        />
                        <input
                          type="text"
                          placeholder="গ্রেড"
                          style={{ width: '60px' }}
                          className="form-control"
                          value={sub.grade}
                          onChange={(e) => handleSubjectChange(index, 'grade', e.target.value)}
                        />
                        <input
                          type="text"
                          placeholder="GP"
                          style={{ width: '60px' }}
                          className="form-control"
                          value={sub.gpa}
                          onChange={(e) => handleSubjectChange(index, 'gpa', e.target.value)}
                        />
                        <button
                          type="button"
                          onClick={() => removeSubjectRow(index)}
                          className="btn-action-icon btn-action-delete"
                          style={{ width: '32px', height: '32px' }}
                        >
                          <i className="fas fa-times"></i>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                  <button type="button" className="btn-admin-outline" onClick={() => setIsModalOpen(false)}>
                    বাতিল
                  </button>
                  <button type="submit" className="btn-admin-primary">
                    <i className="fas fa-save"></i> সংরক্ষণ করুন
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL: STUDENT MARKSHEET PRINT PREVIEW
         ========================================================================= */}
      {previewingResult && (
        <div className="admin-modal-backdrop" onClick={() => setPreviewingResult(null)}>
          <div className="admin-modal-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '650px' }}>
            <div className="admin-card-header">
              <div className="admin-card-title">মার্কশিট প্রিন্ট প্রিভিউ</div>
              <button
                type="button"
                className="btn-action-icon"
                onClick={() => setPreviewingResult(null)}
                style={{ border: 'none' }}
              >
                &times;
              </button>
            </div>
            <div className="admin-card-body">
              <div className="result-sheet-card" style={{ border: '1px solid #e2e8f0' }}>
                <div className="result-sheet-header">
                  <h4 style={{ margin: 0, color: 'var(--primary-red)' }}>{schoolInfo.schoolNameBn}</h4>
                  <p style={{ fontSize: '0.82rem', margin: '3px 0 0 0' }}>{schoolInfo.schoolNameEn}</p>
                  <span style={{ fontSize: '0.78rem', color: '#64748b' }}>EIIN: {schoolInfo.eiin} | বোর্ড: {schoolInfo.board}</span>
                  <div style={{ marginTop: '8px' }}>
                    <span className="admin-badge admin-badge-info">{previewingResult.exam}</span>
                  </div>
                </div>

                <div className="result-info-grid" style={{ fontSize: '0.84rem' }}>
                  <div>
                    <span>নাম:</span> {previewingResult.name}
                  </div>
                  <div>
                    <span>রোল:</span> {previewingResult.roll}
                  </div>
                  <div>
                    <span>রেজি:</span> {previewingResult.reg}
                  </div>
                  <div>
                    <span>শ্রেণি:</span> {previewingResult.class}
                  </div>
                  <div>
                    <span>GPA:</span> <strong style={{ color: '#15803d' }}>{previewingResult.gpa}</strong>
                  </div>
                  <div>
                    <span>গ্রেড:</span> {previewingResult.grade}
                  </div>
                </div>

                <table className="marksheet-table" style={{ fontSize: '0.82rem', marginTop: '12px' }}>
                  <thead>
                    <tr>
                      <th>কোড</th>
                      <th>বিষয়</th>
                      <th>নম্বর</th>
                      <th>গ্রেড</th>
                      <th>GP</th>
                    </tr>
                  </thead>
                  <tbody>
                    {previewingResult.subjects.map((s, idx) => (
                      <tr key={idx}>
                        <td>{s.code}</td>
                        <td>{s.name}</td>
                        <td>{s.marks}</td>
                        <td>{s.grade}</td>
                        <td>{s.gpa}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '16px' }}>
                <button type="button" className="btn-admin-outline" onClick={() => setPreviewingResult(null)}>
                  বন্ধ করুন
                </button>
                <button type="button" className="btn-admin-primary" onClick={() => window.print()}>
                  <i className="fas fa-print"></i> প্রিন্ট করুন
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
