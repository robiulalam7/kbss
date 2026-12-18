'use client';

import React, { useState } from 'react';
import { useSchool } from '@/context/SchoolContext';
import { SscYearResult } from '@/types/school';

export default function ResultsSection() {
  const { schoolInfo, sscResults } = useSchool();

  // SSC Yearly Search State
  const defaultYear = sscResults.length > 0 ? sscResults[0].year : '2026';
  const [selectedYear, setSelectedYear] = useState<string>(defaultYear);
  const [activePdfModal, setActivePdfModal] = useState<SscYearResult | null>(null);
  const [showInlinePdf, setShowInlinePdf] = useState(false);

  const selectedSscResult: SscYearResult | undefined =
    sscResults.find((r) => r.year === selectedYear) || sscResults[0];

  return (
    <section className="section-padding results-section" id="results" style={{ background: '#f8fafc' }}>
      <div className="container">
        {/* Section Header */}
        <div className="section-header">
          <span className="section-tag">বোর্ড ফলাফল আর্কাইভ</span>
          <h2 className="section-title">অনলাইন ফলাফল ও মার্কশিট অনুসন্ধান</h2>
          <p className="section-subtitle">
            বিদ্যালয়ের বিগত ৫ বছরের অফিশিয়াল এসএসসি বোর্ড পরীক্ষার ফলাফল, বিস্তারিত পরিসংখ্যান ও রেজাল্ট শিট (PDF)
          </p>
        </div>

        {/* Main SSC Results Card */}
        <div
          style={{
            maxWidth: '960px',
            margin: '0 auto',
            background: '#ffffff',
            borderRadius: '16px',
            padding: '32px',
            boxShadow: '0 10px 30px rgba(0, 0, 0, 0.06)',
            border: '1px solid #e2e8f0',
          }}
        >
          {/* Year Selector Bar */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '16px',
              borderBottom: '2px solid #f1f5f9',
              paddingBottom: '22px',
              marginBottom: '28px',
            }}
          >
            <div>
              <span
                style={{
                  fontSize: '0.82rem',
                  textTransform: 'uppercase',
                  letterSpacing: '1px',
                  fontWeight: 700,
                  color: '#ea2027',
                  display: 'block',
                  marginBottom: '4px',
                }}
              >
                <i className="fas fa-calendar-alt"></i> পরীক্ষার বছর নির্বাচন করুন (Select Exam Year)
              </span>
              <h3 style={{ margin: 0, fontSize: '1.25rem', color: '#0f172a', fontWeight: 700 }}>
                বিগত ৫ বছরের এসএসসি পরীক্ষার ফলাফল ও রেজাল্ট শিট
              </h3>
            </div>

            {/* Year Selection Buttons */}
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {sscResults.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setSelectedYear(item.year);
                    setShowInlinePdf(false);
                  }}
                  style={{
                    padding: '9px 20px',
                    borderRadius: '8px',
                    fontSize: '0.94rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    border: selectedYear === item.year ? '2px solid #ea2027' : '1px solid #cbd5e1',
                    background: selectedYear === item.year ? '#ea2027' : '#ffffff',
                    color: selectedYear === item.year ? '#ffffff' : '#334155',
                    boxShadow: selectedYear === item.year ? '0 4px 12px rgba(234,32,39,0.25)' : 'none',
                    transition: 'all 0.2s ease',
                  }}
                >
                  {item.year}
                </button>
              ))}
            </div>
          </div>

          {/* Selected Year Display Content */}
          {selectedSscResult ? (
            <div>
              {/* Header Banner */}
              <div
                style={{
                  background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
                  color: '#ffffff',
                  borderRadius: '14px',
                  padding: '24px 28px',
                  marginBottom: '26px',
                  position: 'relative',
                  overflow: 'hidden',
                  boxShadow: '0 8px 20px rgba(15, 23, 42, 0.12)',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    flexWrap: 'wrap',
                    gap: '14px',
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '8px' }}>
                      <span
                        style={{
                          background: '#ea2027',
                          color: '#fff',
                          fontSize: '0.75rem',
                          fontWeight: 700,
                          padding: '3px 10px',
                          borderRadius: '4px',
                          letterSpacing: '0.5px',
                        }}
                      >
                        অফিসিয়াল বোর্ড রেজাল্ট
                      </span>
                      <span style={{ fontSize: '0.85rem', color: '#ffc000', fontWeight: 600 }}>
                        {schoolInfo.board}
                      </span>
                    </div>
                    <h2 style={{ margin: '0 0 6px 0', fontSize: '1.45rem', fontWeight: 700, color: '#ffffff' }}>
                      {selectedSscResult.examName}
                    </h2>
                    <p style={{ margin: 0, fontSize: '0.88rem', color: '#cbd5e1' }}>
                      {schoolInfo.schoolNameBn} (EIIN: {schoolInfo.eiin}) | প্রকাশের তারিখ:{' '}
                      <strong>{selectedSscResult.publishDate}</strong>
                    </p>
                  </div>

                  <div
                    style={{
                      background: 'rgba(255, 255, 255, 0.1)',
                      padding: '10px 20px',
                      borderRadius: '10px',
                      textAlign: 'center',
                      backdropFilter: 'blur(5px)',
                      border: '1px solid rgba(255, 255, 255, 0.15)',
                    }}
                  >
                    <span style={{ fontSize: '0.76rem', color: '#94a3b8', display: 'block', textTransform: 'uppercase' }}>
                      পাসের হার (Pass Rate)
                    </span>
                    <strong style={{ fontSize: '1.65rem', color: '#4ade80', fontWeight: 800 }}>
                      {selectedSscResult.passRate}
                    </strong>
                  </div>
                </div>

                {selectedSscResult.description && (
                  <p
                    style={{
                      margin: '16px 0 0 0',
                      fontSize: '0.88rem',
                      color: '#e2e8f0',
                      borderTop: '1px solid rgba(255, 255, 255, 0.12)',
                      paddingTop: '12px',
                      lineHeight: 1.6,
                    }}
                  >
                    <i className="fas fa-info-circle" style={{ color: '#ffc000', marginRight: '6px' }}></i>
                    {selectedSscResult.description}
                  </p>
                )}
              </div>

              {/* 4 Metric Statistics Cards */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
                  gap: '16px',
                  marginBottom: '28px',
                }}
              >
                <div
                  style={{
                    background: '#f8fafc',
                    border: '1px solid #e2e8f0',
                    borderRadius: '12px',
                    padding: '20px',
                    textAlign: 'center',
                  }}
                >
                  <div style={{ color: '#0284c7', fontSize: '1.5rem', marginBottom: '6px' }}>
                    <i className="fas fa-users"></i>
                  </div>
                  <div style={{ fontSize: '1.65rem', fontWeight: 800, color: '#0f172a' }}>
                    {selectedSscResult.totalExaminees} জন
                  </div>
                  <div style={{ fontSize: '0.82rem', color: '#64748b', fontWeight: 500, marginTop: '2px' }}>
                    মোট পরীক্ষার্থী
                  </div>
                </div>

                <div
                  style={{
                    background: '#f0fdf4',
                    border: '1px solid #bbf7d0',
                    borderRadius: '12px',
                    padding: '20px',
                    textAlign: 'center',
                  }}
                >
                  <div style={{ color: '#16a34a', fontSize: '1.5rem', marginBottom: '6px' }}>
                    <i className="fas fa-user-check"></i>
                  </div>
                  <div style={{ fontSize: '1.65rem', fontWeight: 800, color: '#15803d' }}>
                    {selectedSscResult.passed} জন
                  </div>
                  <div style={{ fontSize: '0.82rem', color: '#166534', fontWeight: 500, marginTop: '2px' }}>
                    উত্তীর্ণ শিক্ষার্থী
                  </div>
                </div>

                <div
                  style={{
                    background: '#fefce8',
                    border: '1px solid #fef08a',
                    borderRadius: '12px',
                    padding: '20px',
                    textAlign: 'center',
                  }}
                >
                  <div style={{ color: '#ca8a04', fontSize: '1.5rem', marginBottom: '6px' }}>
                    <i className="fas fa-star"></i>
                  </div>
                  <div style={{ fontSize: '1.65rem', fontWeight: 800, color: '#a16207' }}>
                    {selectedSscResult.gpa5Count} জন
                  </div>
                  <div style={{ fontSize: '0.82rem', color: '#854d0e', fontWeight: 600, marginTop: '2px' }}>
                    জিপিএ-৫ (A+ গোল্ডেন)
                  </div>
                </div>

                <div
                  style={{
                    background: '#faf5ff',
                    border: '1px solid #e9d5ff',
                    borderRadius: '12px',
                    padding: '20px',
                    textAlign: 'center',
                  }}
                >
                  <div style={{ color: '#9333ea', fontSize: '1.5rem', marginBottom: '6px' }}>
                    <i className="fas fa-chart-line"></i>
                  </div>
                  <div style={{ fontSize: '1.65rem', fontWeight: 800, color: '#7e22ce' }}>
                    {selectedSscResult.passRate}
                  </div>
                  <div style={{ fontSize: '0.82rem', color: '#6b21a8', fontWeight: 500, marginTop: '2px' }}>
                    সার্বিক পাসের হার
                  </div>
                </div>
              </div>

              {/* PDF Action Center */}
              <div
                style={{
                  background: '#f8fafc',
                  border: '1px solid #cbd5e1',
                  borderRadius: '14px',
                  padding: '22px 28px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '16px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <div
                    style={{
                      width: '54px',
                      height: '54px',
                      borderRadius: '12px',
                      background: '#fee2e2',
                      color: '#dc2626',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '1.8rem',
                      flexShrink: 0,
                    }}
                  >
                    <i className="fas fa-file-pdf"></i>
                  </div>
                  <div>
                    <h4 style={{ margin: '0 0 4px 0', fontSize: '1.05rem', color: '#0f172a', fontWeight: 700 }}>
                      {selectedSscResult.year} সালের অফিশিয়াল এসএসসি রেজাল্ট শিট (PDF)
                    </h4>
                    <p style={{ margin: 0, fontSize: '0.82rem', color: '#64748b' }}>
                      সুপার অ্যাডমিন কর্তৃক আপলোডকৃত মূল রেজাল্ট বিবরণী ও পরীক্ষার্থী তালিকা
                    </p>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                  {/* View PDF Modal Button */}
                  <button
                    type="button"
                    className="btn-primary-red"
                    onClick={() => setActivePdfModal(selectedSscResult)}
                    style={{
                      padding: '10px 22px',
                      fontSize: '0.9rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      borderRadius: '8px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '8px',
                      border: 'none',
                    }}
                  >
                    <i className="fas fa-eye"></i> রেজাল্ট শিট PDF দেখুন
                  </button>

                  {/* Inline Preview Toggle */}
                  <button
                    type="button"
                    className="btn-outline-white"
                    onClick={() => setShowInlinePdf(!showInlinePdf)}
                    style={{
                      padding: '9px 16px',
                      fontSize: '0.88rem',
                      fontWeight: 600,
                      background: showInlinePdf ? '#e2e8f0' : '#ffffff',
                      border: '1px solid #cbd5e1',
                      color: '#1e293b',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                    }}
                  >
                    <i className={`fas fa-${showInlinePdf ? 'compress-arrows-alt' : 'expand-arrows-alt'}`}></i>
                    {showInlinePdf ? 'পিডিএফ লুকান' : 'সরাসরি ভিউ'}
                  </button>

                  {/* Download PDF Button */}
                  <a
                    href={selectedSscResult.pdfUrl}
                    download={`SSC_Result_${selectedSscResult.year}_KBSS.pdf`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-outline-white"
                    style={{
                      padding: '9px 18px',
                      fontSize: '0.88rem',
                      fontWeight: 600,
                      background: '#ffffff',
                      border: '1px solid #cbd5e1',
                      color: '#15803d',
                      borderRadius: '8px',
                      textDecoration: 'none',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      cursor: 'pointer',
                    }}
                  >
                    <i className="fas fa-download"></i> ডাউনলোড (PDF)
                  </a>
                </div>
              </div>

              {/* Inline PDF Viewer (when toggled on page) */}
              {showInlinePdf && (
                <div
                  style={{
                    marginTop: '20px',
                    borderRadius: '12px',
                    overflow: 'hidden',
                    border: '2px solid #cbd5e1',
                    background: '#1e293b',
                  }}
                >
                  <div
                    style={{
                      background: '#0f172a',
                      color: '#fff',
                      padding: '10px 18px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      fontSize: '0.86rem',
                    }}
                  >
                    <span>
                      <i className="fas fa-file-pdf" style={{ color: '#ea2027', marginRight: '6px' }}></i>
                      {selectedSscResult.examName} - মূল রেজাল্ট শিট প্রিভিউ
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowInlinePdf(false)}
                      style={{ background: 'transparent', border: 'none', color: '#fff', cursor: 'pointer' }}
                    >
                      <i className="fas fa-times"></i> বন্ধ করুন
                    </button>
                  </div>
                  <iframe
                    src={selectedSscResult.pdfUrl}
                    title={`SSC Result ${selectedSscResult.year}`}
                    width="100%"
                    height="650px"
                    style={{ border: 'none', display: 'block' }}
                  />
                </div>
              )}
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
              <i className="fas fa-calendar-times" style={{ fontSize: '2.5rem', color: '#cbd5e1', marginBottom: '12px' }}></i>
              <div>নির্বাচিত বছরের কোনো ফলাফল রেকর্ড খুঁজে পাওয়া যায়নি।</div>
            </div>
          )}
        </div>

        {/* =========================================================================
            FULL-SCREEN PDF VIEWER MODAL
           ========================================================================= */}
        {activePdfModal && (
          <div
            className="modal-backdrop active"
            onClick={() => setActivePdfModal(null)}
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(15, 23, 42, 0.85)',
              backdropFilter: 'blur(5px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 9999,
              padding: '20px',
            }}
          >
            <div
              className="modal-dialog"
              onClick={(e) => e.stopPropagation()}
              style={{
                width: '100%',
                maxWidth: '920px',
                height: '90vh',
                background: '#ffffff',
                borderRadius: '14px',
                display: 'flex',
                flexDirection: 'column',
                overflow: 'hidden',
                boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
              }}
            >
              {/* Modal Header */}
              <div
                style={{
                  padding: '16px 22px',
                  background: '#0f172a',
                  color: '#ffffff',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <i className="fas fa-file-pdf" style={{ color: '#ea2027', fontSize: '1.3rem' }}></i>
                  <div>
                    <h4 style={{ margin: 0, fontSize: '1rem', color: '#ffffff', fontWeight: 600 }}>
                      {activePdfModal.examName} - অফিশিয়াল রেজাল্ট শিট
                    </h4>
                    <span style={{ fontSize: '0.74rem', color: '#94a3b8' }}>
                      {schoolInfo.schoolNameBn} | প্রকাশের তারিখ: {activePdfModal.publishDate}
                    </span>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <a
                    href={activePdfModal.pdfUrl}
                    download={`SSC_Result_${activePdfModal.year}_KBSS.pdf`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-admin-outline"
                    style={{
                      background: '#1e293b',
                      color: '#ffffff',
                      border: '1px solid #475569',
                      padding: '6px 14px',
                      fontSize: '0.8rem',
                      borderRadius: '6px',
                      textDecoration: 'none',
                    }}
                  >
                    <i className="fas fa-download"></i> ডাউনলোড
                  </a>
                  <button
                    type="button"
                    onClick={() => setActivePdfModal(null)}
                    style={{
                      background: 'transparent',
                      border: 'none',
                      color: '#94a3b8',
                      fontSize: '1.5rem',
                      cursor: 'pointer',
                      padding: '4px 8px',
                    }}
                  >
                    &times;
                  </button>
                </div>
              </div>

              {/* Modal Body: Embedded PDF View */}
              <div style={{ flex: 1, background: '#334155' }}>
                <iframe
                  src={activePdfModal.pdfUrl}
                  title={`Result Sheet ${activePdfModal.year}`}
                  width="100%"
                  height="100%"
                  style={{ border: 'none', display: 'block' }}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
