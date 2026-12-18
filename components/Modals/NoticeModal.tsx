'use client';

import React from 'react';
import { useSchool } from '@/context/SchoolContext';

export default function NoticeModal() {
  const { modal, closeModal, notices, schoolInfo } = useSchool();

  if (modal.type !== 'notice') return null;

  const notice = notices.find((n) => n.id === modal.data) || notices[0];
  if (!notice) return null;

  return (
    <div className="modal-backdrop active" onClick={closeModal}>
      <div className="modal-dialog" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '650px' }}>
        <div className="modal-header">
          <div className="modal-title">
            <i className="fas fa-file-alt"></i> অফিশিয়াল নোটিশ ও আদেশপত্র
          </div>
          <button className="modal-close-btn" onClick={closeModal} aria-label="Close Modal">
            &times;
          </button>
        </div>

        <div className="modal-body">
          <div
            style={{
              border: '1px solid #cbd5e1',
              borderRadius: '8px',
              padding: '24px',
              background: '#ffffff',
            }}
          >
            {/* School Official Memo Header */}
            <div
              style={{
                textAlign: 'center',
                borderBottom: '2px solid var(--primary-red)',
                paddingBottom: '16px',
                marginBottom: '16px',
              }}
            >
              <h3 style={{ margin: 0, color: 'var(--primary-red)', fontSize: '1.25rem' }}>
                {schoolInfo.schoolNameBn}
              </h3>
              <p style={{ margin: '3px 0', fontSize: '0.82rem', color: 'var(--navy-slate)', fontWeight: 600 }}>
                {schoolInfo.schoolNameEn} | EIIN: {schoolInfo.eiin} | কোড: {schoolInfo.schoolCode}
              </p>
              <p style={{ margin: 0, fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                {schoolInfo.upazila}, {schoolInfo.district}
              </p>
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: '0.82rem',
                color: 'var(--text-muted)',
                marginBottom: '18px',
              }}
            >
              <span>স্মারক নং: কা.বা.মা.বি/নোটিশ/{notice.year}/{notice.id}</span>
              <span>
                তারিখ: {notice.day} {notice.month}, {notice.year}
              </span>
            </div>

            <div style={{ margin: '20px 0' }}>
              <span
                className={`notice-badge ${notice.badgeClass || 'badge-admission'}`}
                style={{ marginBottom: '10px', display: 'inline-block' }}
              >
                {notice.badgeText}
              </span>
              <h3 style={{ fontSize: '1.15rem', color: 'var(--navy-slate)', marginBottom: '14px', lineHeight: 1.5 }}>
                বিষয়: {notice.title}
              </h3>
              <p style={{ fontSize: '0.95rem', lineHeight: 1.8, color: '#334155' }}>
                {notice.desc}
              </p>
              <p style={{ fontSize: '0.92rem', lineHeight: 1.8, color: '#334155', marginTop: '12px' }}>
                এতদ্বারা সংশ্লিষ্ট সকল শিক্ষক, শিক্ষার্থী ও অভিভাবকদের অবগতির জন্য জানানো যাচ্ছে যে, উপরোক্ত বিষয়ে
                বিদ্যালয় কর্তৃপক্ষের গৃহীত সিদ্ধান্ত কঠোরভাবে অনুসরণ করতে হবে। জরুরি প্রয়োজনে অফিস চলাকালীন প্রধান
                শিক্ষকের কার্যালয়ে যোগাযোগ করা যেতে পারে।
              </p>
            </div>

            {/* Signature Block */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'flex-end',
                marginTop: '36px',
                textAlign: 'center',
              }}
            >
              <div>
                <div style={{ height: '30px', color: '#15803d', fontStyle: 'italic', fontWeight: 'bold' }}>
                  [স্বাক্ষরিত ও সিলমোহরকৃত]
                </div>
                <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--navy-slate)' }}>
                  {schoolInfo.headmaster.name}
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>প্রধান শিক্ষক</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{schoolInfo.schoolNameBn}</div>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '18px' }}>
            <button
              type="button"
              className="btn-primary-red"
              onClick={() => window.print()}
              style={{ padding: '8px 18px', fontSize: '0.85rem' }}
            >
              <i className="fas fa-print"></i> নোটিশ প্রিন্ট করুন
            </button>
            <button
              type="button"
              className="btn-outline-white"
              style={{ background: '#e2e8f0', color: 'var(--navy-slate)', border: 'none', padding: '8px 18px' }}
              onClick={closeModal}
            >
              বন্ধ করুন
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
