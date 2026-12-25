'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useSchool } from '@/context/SchoolContext';

interface MonthlyFeeRow {
  id: string;
  className: string;
  tuition: string;
  ictLab: string;
  total: string;
}

interface ExamFeeRow {
  id: string;
  examName: string;
  amount: string;
  note: string;
}

interface AdmissionFeeRow {
  id: string;
  className: string;
  formFee: string;
  sessionFee: string;
  total: string;
}

interface FeeStructureData {
  session: string;
  note: string;
  monthlyFees: MonthlyFeeRow[];
  examFees: ExamFeeRow[];
  admissionFees: AdmissionFeeRow[];
  qualifications: string[];
}

export default function FeesAndQualificationPage() {
  const { schoolInfo } = useSchool();
  const [data, setData] = useState<FeeStructureData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/fees', { cache: 'no-store' })
      .then((res) => res.json())
      .then((json) => {
        if (json?.success && json.data) {
          setData(json.data);
        } else {
          setError('ফি তালিকা লোড করতে সমস্যা হয়েছে।');
        }
      })
      .catch(() => setError('ডেটাবেস সংযোগ ব্যর্থ হয়েছে।'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc', fontFamily: "'Hind Siliguri', 'Poppins', sans-serif" }}>
      <style jsx global>{`
        @media (max-width: 640px) {
          .fees-header-inner h1 {
            font-size: 1.1rem !important;
          }
          .fees-header-inner p {
            font-size: 0.78rem !important;
          }
          .fees-main {
            padding: 18px 12px 44px !important;
          }
        }
        @media print {
          .fees-no-print {
            display: none !important;
          }
          body {
            background: #ffffff !important;
          }
        }
      `}</style>

      {/* Top Page Header */}
      <header
        style={{
          background: 'linear-gradient(135deg, #0f172a 0%, #1e3a5f 100%)',
          color: '#ffffff',
          padding: '20px 14px',
          boxShadow: '0 4px 14px rgba(0,0,0,0.14)',
        }}
      >
        <div
          className="fees-header-inner"
          style={{
            maxWidth: '1100px',
            margin: '0 auto',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '14px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <img
              src="/assets/images/kbss_logo.png"
              alt="KBSS Logo"
              style={{ width: '54px', height: '54px', objectFit: 'contain' }}
            />
            <div>
              <h1 style={{ margin: 0, fontSize: '1.35rem', fontWeight: 700 }}>{schoolInfo.schoolNameBn}</h1>
              <p style={{ margin: '2px 0 0 0', fontSize: '0.86rem', color: '#ffc000', fontWeight: 600 }}>
                ফি কাঠামো ও ভর্তি যোগ্যতা {data?.session ? `(${data.session} শিক্ষাবর্ষ)` : ''}
              </p>
            </div>
          </div>

          <div className="fees-no-print" style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => window.print()}
              style={{
                background: '#ffc000',
                color: '#0f172a',
                border: 'none',
                padding: '8px 14px',
                borderRadius: '8px',
                fontSize: '0.85rem',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              <i className="fas fa-print" style={{ marginRight: '6px' }}></i> প্রিন্ট করুন
            </button>
            <Link
              href="/"
              style={{
                background: 'rgba(255,255,255,0.14)',
                color: '#ffffff',
                padding: '8px 14px',
                borderRadius: '8px',
                fontSize: '0.85rem',
                fontWeight: 600,
                textDecoration: 'none',
              }}
            >
              <i className="fas fa-arrow-left" style={{ marginRight: '6px' }}></i> হোম পেজে ফিরুন
            </Link>
          </div>
        </div>
      </header>

      <main className="fees-main" style={{ maxWidth: '1100px', margin: '0 auto', padding: '28px 16px 60px' }}>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '60px 20px', color: '#475569' }}>
            <i className="fas fa-spinner fa-spin" style={{ fontSize: '2rem', color: '#ea2027', marginBottom: '12px' }}></i>
            <div>ফি তালিকা লোড হচ্ছে...</div>
          </div>
        ) : error || !data ? (
          <div
            style={{
              background: '#fee2e2',
              color: '#b91c1c',
              padding: '18px 22px',
              borderRadius: '10px',
              textAlign: 'center',
              fontWeight: 600,
            }}
          >
            {error || 'কোনো তথ্য পাওয়া যায়নি।'}
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '26px' }}>
            {/* 1. Class-wise Monthly Fee */}
            <section
              style={{
                background: '#ffffff',
                borderRadius: '14px',
                border: '1px solid #e2e8f0',
                overflow: 'hidden',
                boxShadow: '0 6px 18px rgba(0,0,0,0.04)',
              }}
            >
              <div
                style={{
                  background: '#0f172a',
                  color: '#ffffff',
                  padding: '14px 22px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                }}
              >
                <i className="fas fa-calendar-check" style={{ color: '#ffc000' }}></i>
                <h2 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700 }}>
                  ১. শ্রেণিভিত্তিক মাসিক বেতন (Class-wise Monthly Fee)
                </h2>
              </div>
              <div className="admin-table-responsive">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>শ্রেণি ও বিভাগ</th>
                      <th style={{ textAlign: 'center' }}>মাসিক বেতন (৳)</th>
                      <th style={{ textAlign: 'center' }}>ল্যাব / আইসিটি ফি (৳)</th>
                      <th style={{ textAlign: 'center' }}>মোট মাসিক (৳)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.monthlyFees.map((row) => (
                      <tr key={row.id}>
                        <td style={{ fontWeight: 600, color: '#0f172a' }}>{row.className}</td>
                        <td style={{ textAlign: 'center' }}>{row.tuition} ৳</td>
                        <td style={{ textAlign: 'center' }}>{row.ictLab} ৳</td>
                        <td style={{ textAlign: 'center', fontWeight: 700, color: '#ea2027' }}>{row.total} ৳</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* 2. Examination Fees */}
            <section
              style={{
                background: '#ffffff',
                borderRadius: '14px',
                border: '1px solid #e2e8f0',
                overflow: 'hidden',
                boxShadow: '0 6px 18px rgba(0,0,0,0.04)',
              }}
            >
              <div
                style={{
                  background: '#0284c7',
                  color: '#ffffff',
                  padding: '14px 22px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                }}
              >
                <i className="fas fa-file-invoice-dollar" style={{ color: '#fef08a' }}></i>
                <h2 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700 }}>
                  ২. পরীক্ষার ফি তালিকা (Examination Fees)
                </h2>
              </div>
              <div className="admin-table-responsive">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>পরীক্ষার নাম</th>
                      <th style={{ textAlign: 'center' }}>নির্ধারিত ফি (৳)</th>
                      <th>মন্তব্য</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.examFees.map((row) => (
                      <tr key={row.id}>
                        <td style={{ fontWeight: 600, color: '#0f172a' }}>{row.examName}</td>
                        <td style={{ textAlign: 'center', fontWeight: 700, color: '#0284c7' }}>{row.amount} ৳</td>
                        <td style={{ color: '#475569' }}>{row.note || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* 3. New Admission Fees */}
            <section
              style={{
                background: '#ffffff',
                borderRadius: '14px',
                border: '1px solid #e2e8f0',
                overflow: 'hidden',
                boxShadow: '0 6px 18px rgba(0,0,0,0.04)',
              }}
            >
              <div
                style={{
                  background: '#ea2027',
                  color: '#ffffff',
                  padding: '14px 22px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                }}
              >
                <i className="fas fa-user-plus" style={{ color: '#ffc000' }}></i>
                <h2 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700 }}>
                  ৩. নতুন ভর্তি ফি তালিকা (New Admission Fees)
                </h2>
              </div>
              <div className="admin-table-responsive">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>শ্রেণি ও বিভাগ</th>
                      <th style={{ textAlign: 'center' }}>ফরম ফি (৳)</th>
                      <th style={{ textAlign: 'center' }}>সেশন ও ভর্তি ফি (৳)</th>
                      <th style={{ textAlign: 'center' }}>সর্বমোট (৳)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.admissionFees.map((row) => (
                      <tr key={row.id}>
                        <td style={{ fontWeight: 600, color: '#0f172a' }}>{row.className}</td>
                        <td style={{ textAlign: 'center' }}>{row.formFee} ৳</td>
                        <td style={{ textAlign: 'center' }}>{row.sessionFee} ৳</td>
                        <td style={{ textAlign: 'center', fontWeight: 700, color: '#15803d' }}>{row.total} ৳</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* 4. Admission Qualifications & Required Documents */}
            <section
              style={{
                background: '#ffffff',
                borderRadius: '14px',
                border: '1px solid #e2e8f0',
                padding: '24px',
                boxShadow: '0 6px 18px rgba(0,0,0,0.04)',
              }}
            >
              <h2 style={{ margin: '0 0 16px 0', fontSize: '1.15rem', color: '#0f172a', fontWeight: 700 }}>
                <i className="fas fa-check-double" style={{ color: '#15803d', marginRight: '8px' }}></i>
                ৪. ভর্তি যোগ্যতা ও প্রয়োজনীয় কাগজপত্র
              </h2>
              <ul style={{ margin: 0, paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '10px', color: '#334155', lineHeight: 1.6 }}>
                {data.qualifications.map((item, idx) => (
                  <li key={idx} style={{ fontSize: '0.94rem' }}>
                    {item}
                  </li>
                ))}
              </ul>
            </section>

            {/* Note Box */}
            {data.note && (
              <div
                style={{
                  background: '#fffbeb',
                  border: '1px solid #fcd34d',
                  borderRadius: '10px',
                  padding: '16px 20px',
                  color: '#92400e',
                  fontSize: '0.9rem',
                  lineHeight: 1.6,
                }}
              >
                <i className="fas fa-info-circle" style={{ marginRight: '8px' }}></i>
                <strong>বিশেষ দ্রষ্টব্য:</strong> {data.note}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

