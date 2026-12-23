'use client';

import React, { useState } from 'react';
import { useSchool } from '@/context/SchoolContext';
import { AdmissionApplication } from '@/types/school';

export default function AdmissionModal() {
  const { modal, closeModal, submitAdmission, schoolInfo } = useSchool();
  const [submittedApp, setSubmittedApp] = useState<AdmissionApplication | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const [form, setForm] = useState({
    studentNameEn: '',
    studentNameBn: '',
    desiredClass: '৬ষ্ঠ শ্রেণি (Class 6)',
    dob: '',
    fatherName: '',
    motherName: '',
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

  const handlePrintSlip = () => {
    window.print();
  };

  return (
    <div className="modal-backdrop active" onClick={closeModal}>
      <div className="modal-dialog" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '650px' }}>
        <div className="modal-header">
          <div className="modal-title">
            <i className="fas fa-user-plus"></i> ২০২৬ শিক্ষাবর্ষে অনলাইনে ভর্তি আবেদন
          </div>
          <button className="modal-close-btn" onClick={closeModal} aria-label="Close Modal">
            &times;
          </button>
        </div>

        <div className="modal-body">
          {!submittedApp ? (
            <>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginBottom: '16px' }}>
                সঠিক তথ্য দিয়ে নিচের আবেদন ফরমটি পূরণ করুন। আবেদন জমা দেওয়ার পর একটি ট্র্যাকিং রসিদ প্রদান করা হবে।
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
                      পিতার নাম <span style={{ color: 'red' }}>*</span>
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="পিতার পূর্ণ নাম"
                      value={form.fatherName}
                      onChange={(e) => setForm({ ...form, fatherName: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">
                      মাতার নাম <span style={{ color: 'red' }}>*</span>
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="মাতার পূর্ণ নাম"
                      value={form.motherName}
                      onChange={(e) => setForm({ ...form, motherName: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="form-row">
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
                      <i className="fas fa-check-circle"></i> আবেদন সম্পন্ন করুন ও রসিদ ডাউনলোড করুন
                    </>
                  )}
                </button>
              </form>
            </>
          ) : (
            <div id="admissionSlipPreview">
              <div
                style={{
                  border: '2px dashed var(--primary-red)',
                  padding: '24px',
                  borderRadius: '10px',
                  background: '#f8fafc',
                  marginTop: '10px',
                }}
              >
                <div style={{ textAlign: 'center', borderBottom: '1px solid #e2e8f0', paddingBottom: '14px' }}>
                  <h3 style={{ margin: 0, color: 'var(--primary-red)' }}>{schoolInfo.schoolNameBn}</h3>
                  <p style={{ margin: '3px 0', fontSize: '0.85rem', fontWeight: 600 }}>
                    অনলাইন ভর্তি আবেদন স্বীকৃতিপত্র (২০২৬ সেশন)
                  </p>
                  <span
                    style={{
                      background: 'var(--accent-gold)',
                      color: '#000',
                      padding: '3px 12px',
                      borderRadius: '4px',
                      fontSize: '0.82rem',
                      fontWeight: 700,
                    }}
                  >
                    ট্র্যাকিং নং: {submittedApp.trackingNo}
                  </span>
                </div>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: '12px',
                    margin: '18px 0',
                    fontSize: '0.88rem',
                  }}
                >
                  <div>
                    <strong>শিক্ষার্থীর নাম:</strong> {submittedApp.studentNameBn}
                  </div>
                  <div>
                    <strong>আবেদনকৃত শ্রেণি:</strong> {submittedApp.desiredClass}
                  </div>
                  <div>
                    <strong>পিতার নাম:</strong> {submittedApp.fatherName}
                  </div>
                  <div>
                    <strong>মোবাইল:</strong> {submittedApp.mobile}
                  </div>
                  <div>
                    <strong>আবেদনের সময়:</strong> {submittedApp.submittedAt}
                  </div>
                  <div>
                    <strong>স্ট্যাটাস:</strong>{' '}
                    <span style={{ color: 'var(--warning-amber)', fontWeight: 600 }}>যাচাই প্রক্রিয়াধীন (Pending)</span>
                  </div>
                </div>

                <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', textAlign: 'center' }}>
                  উক্ত ট্র্যাকিং নম্বরটি সংরক্ষণ করুন। মূল সনদপত্র ও পাসপোর্ট সাইজের ২ কপি ছবিসহ ভর্তি পরীক্ষার পূর্বে
                  বিদ্যালয় অফিসে যোগাযোগ করুন।
                </p>

                <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', marginTop: '16px' }}>
                  <button type="button" className="btn-primary-red" onClick={handlePrintSlip}>
                    <i className="fas fa-print"></i> স্বীকৃতিপত্র প্রিন্ট করুন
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
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
