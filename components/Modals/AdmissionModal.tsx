'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useSchool } from '@/context/SchoolContext';
import { AdmissionApplication } from '@/types/school';

interface TrackedAdmission {
  trackingNo: string;
  studentNameBn: string;
  studentNameEn: string;
  desiredClass: string;
  submittedAt: string;
  status: 'Pending' | 'Approved' | 'Rejected';
}

export default function AdmissionModal() {
  const { modal, closeModal, submitAdmission, schoolInfo } = useSchool();
  const [activeTab, setActiveTab] = useState<'apply' | 'track'>('apply');
  const [submittedApp, setSubmittedApp] = useState<AdmissionApplication | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const slipRef = useRef<HTMLDivElement>(null);

  // Tracking lookup state
  const [trackInput, setTrackInput] = useState('');
  const [trackingLoading, setTrackingLoading] = useState(false);
  const [trackError, setTrackError] = useState('');
  const [trackedApp, setTrackedApp] = useState<TrackedAdmission | null>(null);

  useEffect(() => {
    if (modal.type === 'admission') {
      setActiveTab(modal.data?.tab === 'track' ? 'track' : 'apply');
      setTrackError('');
      setSubmitError('');
    }
  }, [modal.type, modal.data]);

  const [form, setForm] = useState({
    studentNameEn: '',
    studentNameBn: '',
    desiredClass: '৬ষ্ঠ শ্রেণি (Class 6)',
    dob: '',
    fatherName: '',
    fatherNameEn: '',
    motherName: '',
    motherNameEn: '',
    class5Result: '',
    mobile: '',
    prevSchool: '',
    address: '',
  });

  if (modal.type !== 'admission') return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    setSubmitting(true);
    try {
      const app = await submitAdmission(form);
      setSubmittedApp(app);
    } catch (err: any) {
      setSubmitError(err?.message || 'আবেদন জমা দিতে সমস্যা হয়েছে।');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDownloadPdf = async () => {
    if (!slipRef.current || !submittedApp) return;
    setDownloadingPdf(true);
    try {
      // Wait for Bangla webfont to finish loading so ligatures render sharply
      if (typeof document !== 'undefined' && document.fonts?.ready) {
        await document.fonts.ready;
      }

      const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
        import('html2canvas'),
        import('jspdf'),
      ]);

      const canvas = await html2canvas(slipRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff',
        logging: false,
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });

      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const margin = 12;
      const printableWidth = pageWidth - margin * 2;
      const imgHeight = (canvas.height * printableWidth) / canvas.width;

      // Scale down proportionally if taller than a single A4 page
      const maxHeight = pageHeight - margin * 2;
      const finalHeight = imgHeight > maxHeight ? maxHeight : imgHeight;
      const finalWidth = imgHeight > maxHeight ? (canvas.width * maxHeight) / canvas.height : printableWidth;
      const xOffset = (pageWidth - finalWidth) / 2;

      pdf.addImage(imgData, 'PNG', xOffset, margin, finalWidth, finalHeight);
      pdf.save(`${submittedApp.trackingNo}.pdf`);
    } catch (err) {
      console.error('PDF generation failed:', err);
      alert('PDF তৈরি করতে সমস্যা হয়েছে। অনুগ্রহ করে "প্রিন্ট করুন" → Save as PDF ব্যবহার করুন।');
    } finally {
      setDownloadingPdf(false);
    }
  };

  const handlePrintSlip = () => {
    window.print();
  };

  const handleTrackLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = trackInput.trim();
    if (!cleaned) return;

    setTrackError('');
    setTrackedApp(null);
    setTrackingLoading(true);
    try {
      const res = await fetch(
        `/api/admissions/track?trackingNo=${encodeURIComponent(cleaned)}`,
        { cache: 'no-store' }
      );
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success || !json.data) {
        setTrackError(json?.error || 'আবেদনটি খুঁজে পাওয়া যায়নি।');
        return;
      }
      setTrackedApp(json.data as TrackedAdmission);
    } catch {
      setTrackError('নেটওয়ার্ক সমস্যা হয়েছে। আবার চেষ্টা করুন।');
    } finally {
      setTrackingLoading(false);
    }
  };

  const getStatusMeta = (status: TrackedAdmission['status']) => {
    if (status === 'Approved') {
      return {
        bg: '#dcfce7',
        border: '#86efac',
        color: '#15803d',
        icon: 'fas fa-check-circle',
        label: 'অনুমোদিত (Approved)',
        note: 'অভিনন্দন! আপনার ভর্তি আবেদনটি অনুমোদিত হয়েছে। মূল সনদপত্র ও ২ কপি ছবিসহ বিদ্যালয় অফিসে যোগাযোগ করুন।',
      };
    }
    if (status === 'Rejected') {
      return {
        bg: '#fee2e2',
        border: '#fca5a5',
        color: '#b91c1c',
        icon: 'fas fa-times-circle',
        label: 'অমনোনীত / বাতিল (Rejected)',
        note: 'দুঃখিত, এই আবেদনটি অনুমোদিত হয়নি। বিস্তারিত জানতে বিদ্যালয় অফিসে যোগাযোগ করুন।',
      };
    }
    return {
      bg: '#fffbeb',
      border: '#fcd34d',
      color: '#b45309',
      icon: 'fas fa-hourglass-half',
      label: 'যাচাই প্রক্রিয়াধীন (Pending)',
      note: 'আপনার আবেদনটি বর্তমানে বিদ্যালয় কর্তৃপক্ষের যাচাইয়ের অপেক্ষায় আছে। পরে আবার এই নম্বর দিয়ে স্ট্যাটাস দেখুন।',
    };
  };

  return (
    <div className="modal-backdrop active admission-modal-backdrop" onClick={closeModal}>
      <style jsx global>{`
        @media print {
          body * {
            visibility: hidden !important;
          }
          #admissionSlipPreview,
          #admissionSlipPreview * {
            visibility: visible !important;
          }
          #admissionSlipPreview {
            position: fixed !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            background: #ffffff !important;
            padding: 16px !important;
            margin: 0 !important;
            z-index: 99999 !important;
          }
          .slip-no-print {
            display: none !important;
          }
        }
      `}</style>

      <div className="modal-dialog" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '680px' }}>
        <div className="modal-header slip-no-print">
          <div className="modal-title">
            <i className="fas fa-user-plus"></i> ২০২৬ শিক্ষাবর্ষে অনলাইনে ভর্তি আবেদন
          </div>
          <button className="modal-close-btn" onClick={closeModal} aria-label="Close Modal">
            &times;
          </button>
        </div>

        <div className="modal-body">
          {/* Switcher Tabs: New Application vs Track Status */}
          <div
            className="slip-no-print"
            style={{
              display: 'flex',
              gap: '8px',
              background: '#f1f5f9',
              padding: '5px',
              borderRadius: '10px',
              marginBottom: '18px',
            }}
          >
            <button
              type="button"
              onClick={() => setActiveTab('apply')}
              style={{
                flex: 1,
                border: 'none',
                padding: '9px 12px',
                borderRadius: '7px',
                fontWeight: 700,
                fontSize: '0.88rem',
                cursor: 'pointer',
                background: activeTab === 'apply' ? '#ea2027' : 'transparent',
                color: activeTab === 'apply' ? '#ffffff' : '#334155',
                transition: 'all 0.2s ease',
              }}
            >
              <i className="fas fa-file-signature" style={{ marginRight: '6px' }}></i>
              নতুন ভর্তি আবেদন
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('track')}
              style={{
                flex: 1,
                border: 'none',
                padding: '9px 12px',
                borderRadius: '7px',
                fontWeight: 700,
                fontSize: '0.88rem',
                cursor: 'pointer',
                background: activeTab === 'track' ? '#0284c7' : 'transparent',
                color: activeTab === 'track' ? '#ffffff' : '#334155',
                transition: 'all 0.2s ease',
              }}
            >
              <i className="fas fa-search" style={{ marginRight: '6px' }}></i>
              আবেদন ট্র্যাক করুন
            </button>
          </div>

          {activeTab === 'track' ? (
            <div>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginBottom: '14px' }}>
                আপনার আবেদন রসিদে থাকা ট্র্যাকিং নম্বর (যেমন: <strong>KBSS-2026-1</strong>) লিখে বর্তমান ভর্তির অবস্থা
                জানুন।
              </p>

              <form onSubmit={handleTrackLookup} style={{ display: 'flex', gap: '10px', marginBottom: '18px', flexWrap: 'wrap' }}>
                <input
                  type="text"
                  className="form-control"
                  placeholder="যেমন: KBSS-2026-1"
                  value={trackInput}
                  onChange={(e) => setTrackInput(e.target.value.toUpperCase())}
                  required
                  style={{ flex: 1, minWidth: '200px', fontWeight: 600, letterSpacing: '0.4px' }}
                />
                <button
                  type="submit"
                  disabled={trackingLoading}
                  className="btn-primary-red"
                  style={{ background: '#0284c7', borderColor: '#0284c7', opacity: trackingLoading ? 0.75 : 1 }}
                >
                  {trackingLoading ? (
                    <>
                      <i className="fas fa-spinner fa-spin"></i> খোঁজা হচ্ছে...
                    </>
                  ) : (
                    <>
                      <i className="fas fa-search"></i> স্ট্যাটাস দেখুন
                    </>
                  )}
                </button>
              </form>

              {trackError && (
                <div
                  style={{
                    background: '#fee2e2',
                    border: '1px solid #fca5a5',
                    color: '#b91c1c',
                    padding: '12px 16px',
                    borderRadius: '8px',
                    fontSize: '0.88rem',
                    fontWeight: 500,
                  }}
                >
                  <i className="fas fa-exclamation-circle" style={{ marginRight: '6px' }}></i>
                  {trackError}
                </div>
              )}

              {trackedApp && (() => {
                const statusMeta = getStatusMeta(trackedApp.status);
                return (
                  <div
                    style={{
                      border: `2px solid ${statusMeta.border}`,
                      borderRadius: '12px',
                      padding: '20px',
                      background: '#ffffff',
                      boxShadow: '0 6px 18px rgba(0,0,0,0.05)',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: '10px',
                        paddingBottom: '14px',
                        marginBottom: '14px',
                        borderBottom: '1px solid #e2e8f0',
                      }}
                    >
                      <div>
                        <div style={{ fontSize: '0.78rem', color: '#64748b' }}>ট্র্যাকিং নম্বর</div>
                        <div style={{ fontSize: '1.15rem', fontWeight: 700, color: '#0f172a' }}>
                          {trackedApp.trackingNo}
                        </div>
                      </div>
                      <span
                        style={{
                          background: statusMeta.bg,
                          color: statusMeta.color,
                          border: `1px solid ${statusMeta.border}`,
                          padding: '6px 14px',
                          borderRadius: '20px',
                          fontWeight: 700,
                          fontSize: '0.86rem',
                        }}
                      >
                        <i className={statusMeta.icon} style={{ marginRight: '6px' }}></i>
                        {statusMeta.label}
                      </span>
                    </div>

                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                        gap: '12px',
                        fontSize: '0.9rem',
                        marginBottom: '14px',
                      }}
                    >
                      <div>
                        <span style={{ color: '#64748b' }}>শিক্ষার্থীর নাম (বাংলা): </span>
                        <strong>{trackedApp.studentNameBn || '—'}</strong>
                      </div>
                      <div>
                        <span style={{ color: '#64748b' }}>শিক্ষার্থীর নাম (ইংরেজি): </span>
                        <strong>{trackedApp.studentNameEn}</strong>
                      </div>
                      <div>
                        <span style={{ color: '#64748b' }}>আবেদনকৃত শ্রেণি: </span>
                        <strong>{trackedApp.desiredClass}</strong>
                      </div>
                      <div>
                        <span style={{ color: '#64748b' }}>আবেদনের সময়: </span>
                        <strong>{trackedApp.submittedAt}</strong>
                      </div>
                    </div>

                    <div
                      style={{
                        background: statusMeta.bg,
                        color: statusMeta.color,
                        padding: '10px 14px',
                        borderRadius: '8px',
                        fontSize: '0.84rem',
                        lineHeight: 1.5,
                      }}
                    >
                      {statusMeta.note}
                    </div>
                  </div>
                );
              })()}
            </div>
          ) : !submittedApp ? (
            <>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginBottom: '16px' }}>
                সঠিক তথ্য দিয়ে নিচের আবেদন ফরমটি পূরণ করুন। আবেদন জমা দেওয়ার পর একটি ট্র্যাকিং রসিদ প্রদান করা হবে যা
                PDF হিসেবে ডাউনলোড করতে পারবেন।
              </p>
              <form onSubmit={handleSubmit}>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">
                      শিক্ষার্থীর নাম (ইংরেজিতে ক্যাপিটাল) <span style={{ color: 'red' }}>*</span>
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="e.g. MD. RAKIB HASAN"
                      value={form.studentNameEn}
                      onChange={(e) => setForm({ ...form, studentNameEn: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">
                      শিক্ষার্থীর নাম (বাংলায়) <span style={{ color: 'red' }}>*</span>
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="যেমন: মো: রাকিব হাসান"
                      value={form.studentNameBn}
                      onChange={(e) => setForm({ ...form, studentNameBn: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">
                      আবেদনকৃত শ্রেণি <span style={{ color: 'red' }}>*</span>
                    </label>
                    <select
                      className="form-control"
                      value={form.desiredClass}
                      onChange={(e) => setForm({ ...form, desiredClass: e.target.value })}
                      required
                    >
                      <option value="৬ষ্ঠ শ্রেণি (Class 6)">৬ষ্ঠ শ্রেণি (Class 6)</option>
                      <option value="৭ম শ্রেণি (Class 7)">৭ম শ্রেণি (Class 7)</option>
                      <option value="৮ম শ্রেণি (Class 8)">৮ম শ্রেণি (Class 8)</option>
                      <option value="৯ম শ্রেণি - বিজ্ঞান (Class 9 Science)">৯ম শ্রেণি - বিজ্ঞান (Science)</option>
                      <option value="৯ম শ্রেণি - ব্যবসায় শিক্ষা (Class 9 Business)">
                        ৯ম শ্রেণি - ব্যবসায় শিক্ষা (Business)
                      </option>
                      <option value="৯ম শ্রেণি - মানবিক (Class 9 Humanities)">৯ম শ্রেণি - মানবিক (Humanities)</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">
                      জন্ম তারিখ <span style={{ color: 'red' }}>*</span>
                    </label>
                    <input
                      type="date"
                      className="form-control"
                      value={form.dob}
                      onChange={(e) => setForm({ ...form, dob: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">
                      পিতার নাম (বাংলায়) <span style={{ color: 'red' }}>*</span>
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="পিতার পূর্ণ নাম (বাংলায়)"
                      value={form.fatherName}
                      onChange={(e) => setForm({ ...form, fatherName: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">
                      পিতার নাম (ইংরেজিতে ক্যাপিটাল) <span style={{ color: 'red' }}>*</span>
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="e.g. MD. DELOWAR HOSSAIN"
                      value={form.fatherNameEn}
                      onChange={(e) => setForm({ ...form, fatherNameEn: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">
                      মাতার নাম (বাংলায়) <span style={{ color: 'red' }}>*</span>
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="মাতার পূর্ণ নাম (বাংলায়)"
                      value={form.motherName}
                      onChange={(e) => setForm({ ...form, motherName: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">
                      মাতার নাম (ইংরেজিতে ক্যাপিটাল) <span style={{ color: 'red' }}>*</span>
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="e.g. MST. PARVIN AKTER"
                      value={form.motherNameEn}
                      onChange={(e) => setForm({ ...form, motherNameEn: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">
                      ৫ম শ্রেণির ফলাফল (Class 5 Result) <span style={{ color: 'red' }}>*</span>
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="যেমন: GPA 5.00 / উত্তীর্ণ"
                      value={form.class5Result}
                      onChange={(e) => setForm({ ...form, class5Result: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">
                      অভিভাবকের মোবাইল নম্বর <span style={{ color: 'red' }}>*</span>
                    </label>
                    <input
                      type="tel"
                      className="form-control"
                      placeholder="০১৭১xxxxxxx"
                      value={form.mobile}
                      onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">পূর্বে অধ্যয়নরত বিদ্যালয়</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="পূর্ববর্তী বিদ্যালয়ের নাম"
                    value={form.prevSchool}
                    onChange={(e) => setForm({ ...form, prevSchool: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">স্থায়ী ঠিকানা</label>
                  <textarea
                    className="form-control"
                    rows={2}
                    placeholder="গ্রাম, ডাকঘর, উপজেলা, জেলা..."
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                  ></textarea>
                </div>

                {submitError && (
                  <div
                    style={{
                      background: '#fee2e2',
                      color: '#dc2626',
                      padding: '10px 14px',
                      borderRadius: '8px',
                      fontSize: '0.85rem',
                      marginBottom: '14px',
                    }}
                  >
                    {submitError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-primary-red"
                  style={{ width: '100%', justifyContent: 'center', opacity: submitting ? 0.75 : 1 }}
                >
                  {submitting ? (
                    <>
                      <i className="fas fa-spinner fa-spin"></i> আবেদন জমা হচ্ছে...
                    </>
                  ) : (
                    <>
                      <i className="fas fa-check-circle"></i> আবেদন সম্পন্ন করুন ও রসিদ পান
                    </>
                  )}
                </button>
              </form>
            </>
          ) : (
            <div id="admissionSlipPreview">
              {/* Printable & PDF-capturable Official Admission Slip */}
              <div
                ref={slipRef}
                style={{
                  border: '2px solid #0f172a',
                  padding: '28px',
                  borderRadius: '10px',
                  background: '#ffffff',
                  color: '#0f172a',
                  fontFamily: "'Hind Siliguri', 'Poppins', sans-serif",
                }}
              >
                {/* School Header */}
                <div
                  style={{
                    textAlign: 'center',
                    borderBottom: '2px solid #ea2027',
                    paddingBottom: '14px',
                    marginBottom: '18px',
                  }}
                >
                  <img
                    src="/assets/images/kbss_logo.png"
                    alt="KBSS Logo"
                    crossOrigin="anonymous"
                    style={{ width: '62px', height: '62px', objectFit: 'contain', margin: '0 auto 8px', display: 'block' }}
                  />
                  <h2 style={{ margin: 0, color: '#0f172a', fontSize: '1.35rem', fontWeight: 700 }}>
                    {schoolInfo.schoolNameBn}
                  </h2>
                  <p style={{ margin: '2px 0', fontSize: '0.85rem', color: '#475569' }}>
                    {schoolInfo.schoolNameEn} | EIIN: {schoolInfo.eiin} | স্থাপিত: {schoolInfo.estYear}
                  </p>
                  <p style={{ margin: '2px 0 10px 0', fontSize: '0.8rem', color: '#64748b' }}>
                    {schoolInfo.village}, {schoolInfo.postOffice}, {schoolInfo.upazila}, {schoolInfo.district}
                  </p>
                  <div
                    style={{
                      display: 'inline-block',
                      background: '#0f172a',
                      color: '#ffc000',
                      padding: '5px 18px',
                      borderRadius: '20px',
                      fontSize: '0.88rem',
                      fontWeight: 700,
                      marginBottom: '8px',
                    }}
                  >
                    অনলাইন ভর্তি আবেদন স্বীকৃতিপত্র
                  </div>
                  <div style={{ marginTop: '6px' }}>
                    <span
                      style={{
                        display: 'inline-block',
                        background: '#ffc000',
                        color: '#0f172a',
                        padding: '4px 16px',
                        borderRadius: '6px',
                        fontSize: '0.96rem',
                        fontWeight: 700,
                        letterSpacing: '0.5px',
                      }}
                    >
                      ট্র্যাকিং নং: {submittedApp.trackingNo}
                    </span>
                  </div>
                </div>

                {/* Applicant Details Table */}
                <table
                  style={{
                    width: '100%',
                    borderCollapse: 'collapse',
                    fontSize: '0.9rem',
                    marginBottom: '18px',
                  }}
                >
                  <tbody>
                    {[
                      ['শিক্ষার্থীর নাম (বাংলা)', submittedApp.studentNameBn],
                      ['শিক্ষার্থীর নাম (ইংরেজি)', submittedApp.studentNameEn],
                      ['আবেদনকৃত শ্রেণি', submittedApp.desiredClass],
                      ['জন্ম তারিখ', submittedApp.dob],
                      ['পিতার নাম (বাংলা)', submittedApp.fatherName],
                      ['পিতার নাম (ইংরেজি)', submittedApp.fatherNameEn || '—'],
                      ['মাতার নাম (বাংলা)', submittedApp.motherName],
                      ['মাতার নাম (ইংরেজি)', submittedApp.motherNameEn || '—'],
                      ['৫ম শ্রেণির ফলাফল', submittedApp.class5Result || '—'],
                      ['অভিভাবকের মোবাইল', submittedApp.mobile],
                      ['পূর্ববর্তী বিদ্যালয়', submittedApp.prevSchool || '—'],
                      ['স্থায়ী ঠিকানা', submittedApp.address || '—'],
                      ['আবেদনের সময়', submittedApp.submittedAt],
                      ['আবেদনের অবস্থা', 'যাচাই প্রক্রিয়াধীন (Pending)'],
                    ].map(([label, value]) => (
                      <tr key={label}>
                        <td
                          style={{
                            border: '1px solid #cbd5e1',
                            padding: '8px 12px',
                            background: '#f8fafc',
                            fontWeight: 600,
                            width: '38%',
                            color: '#334155',
                          }}
                        >
                          {label}
                        </td>
                        <td
                          style={{
                            border: '1px solid #cbd5e1',
                            padding: '8px 12px',
                            color: '#0f172a',
                            fontWeight: label === 'শিক্ষার্থীর নাম (বাংলা)' ? 700 : 500,
                          }}
                        >
                          {value}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {/* Note */}
                <div
                  style={{
                    background: '#fffbeb',
                    border: '1px solid #fde68a',
                    borderRadius: '6px',
                    padding: '10px 14px',
                    fontSize: '0.78rem',
                    color: '#92400e',
                    textAlign: 'center',
                    marginBottom: '26px',
                  }}
                >
                  উক্ত ট্র্যাকিং নম্বরটি (<strong>{submittedApp.trackingNo}</strong>) সংরক্ষণ করুন। মূল সনদপত্র ও পাসপোর্ট
                  সাইজের ২ কপি ছবিসহ ভর্তি পরীক্ষার পূর্বে বিদ্যালয় অফিসে যোগাযোগ করুন।
                </div>

                {/* Signatures */}
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    marginTop: '32px',
                    paddingTop: '8px',
                    fontSize: '0.82rem',
                    color: '#334155',
                  }}
                >
                  <div style={{ textAlign: 'center', borderTop: '1px solid #64748b', paddingTop: '6px', minWidth: '150px' }}>
                    আবেদনকারী / অভিভাবকের স্বাক্ষর
                  </div>
                  <div style={{ textAlign: 'center', borderTop: '1px solid #64748b', paddingTop: '6px', minWidth: '150px' }}>
                    অফিস কর্তৃপক্ষ / প্রধান শিক্ষক
                  </div>
                </div>
              </div>

              {/* Action Buttons (excluded from PDF & Print) */}
              <div
                className="slip-no-print"
                data-html2canvas-ignore="true"
                style={{
                  display: 'flex',
                  gap: '10px',
                  justifyContent: 'center',
                  flexWrap: 'wrap',
                  marginTop: '18px',
                }}
              >
                <button
                  type="button"
                  className="btn-primary-red"
                  onClick={handleDownloadPdf}
                  disabled={downloadingPdf}
                  style={{ background: '#0284c7', borderColor: '#0284c7', opacity: downloadingPdf ? 0.75 : 1 }}
                >
                  {downloadingPdf ? (
                    <>
                      <i className="fas fa-spinner fa-spin"></i> PDF তৈরি হচ্ছে...
                    </>
                  ) : (
                    <>
                      <i className="fas fa-file-pdf"></i> PDF ডাউনলোড করুন ({submittedApp.trackingNo}.pdf)
                    </>
                  )}
                </button>
                <button type="button" className="btn-primary-red" onClick={handlePrintSlip}>
                  <i className="fas fa-print"></i> প্রিন্ট করুন
                </button>
                <button
                  type="button"
                  className="btn-outline-white"
                  style={{ background: '#f0f9ff', color: '#0369a1', border: '1px solid #7dd3fc' }}
                  onClick={() => {
                    setTrackInput(submittedApp.trackingNo);
                    setActiveTab('track');
                  }}
                >
                  <i className="fas fa-search"></i> স্ট্যাটাস ট্র্যাক করুন
                </button>
                <button
                  type="button"
                  className="btn-outline-white"
                  style={{ background: '#e2e8f0', color: 'var(--navy-slate)', border: 'none' }}
                  onClick={() => {
                    setSubmittedApp(null);
                    closeModal();
                  }}
                >
                  বন্ধ করুন
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
