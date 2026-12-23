'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import AdminLayout from '@/components/Admin/AdminLayout';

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

export default function AdminFeesPage() {
  const [data, setData] = useState<FeeStructureData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    fetch('/api/fees', { cache: 'no-store' })
      .then((res) => res.json())
      .then((json) => {
        if (json?.success && json.data) {
          setData(json.data);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    if (!data) return;
    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch('/api/fees', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!res.ok || !json?.success) {
        setMessage({ type: 'error', text: json?.error || 'সংরক্ষণ ব্যর্থ হয়েছে।' });
      } else {
        setMessage({ type: 'success', text: 'ফি তালিকা সফলভাবে Supabase-এ সংরক্ষিত হয়েছে!' });
      }
    } catch {
      setMessage({ type: 'error', text: 'নেটওয়ার্ক সমস্যা হয়েছে।' });
    } finally {
      setSaving(false);
    }
  };

  if (loading || !data) {
    return (
      <AdminLayout title="ফি ও ভর্তি যোগ্যতা ব্যবস্থাপনা" subtitle="শ্রেণিভিত্তিক মাসিক ফি, পরীক্ষার ফি ও নতুন ভর্তি ফি সম্পাদনা করুন">
        <div style={{ padding: '40px', textAlign: 'center', color: '#64748b' }}>
          <i className="fas fa-spinner fa-spin" style={{ marginRight: '8px' }}></i> লোড হচ্ছে...
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout
      title="ফি ও ভর্তি যোগ্যতা ব্যবস্থাপনা"
      subtitle="শ্রেণিভিত্তিক মাসিক বেতন, পরীক্ষার ফি, নতুন ভর্তি ফি এবং ভর্তি যোগ্যতা পরিবর্তন করুন"
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '18px' }}>
        <Link href="/fees" target="_blank" className="btn-admin-outline">
          <i className="fas fa-external-link-alt"></i> লাইভ ফি পেজ দেখুন (/fees)
        </Link>
        <button type="button" className="btn-admin-primary" onClick={handleSave} disabled={saving}>
          {saving ? (
            <>
              <i className="fas fa-spinner fa-spin"></i> সংরক্ষণ হচ্ছে...
            </>
          ) : (
            <>
              <i className="fas fa-save"></i> সকল পরিবর্তন সংরক্ষণ করুন
            </>
          )}
        </button>
      </div>

      {message && (
        <div
          style={{
            background: message.type === 'success' ? '#dcfce7' : '#fee2e2',
            color: message.type === 'success' ? '#15803d' : '#b91c1c',
            border: `1px solid ${message.type === 'success' ? '#86efac' : '#fca5a5'}`,
            padding: '12px 16px',
            borderRadius: '10px',
            marginBottom: '18px',
            fontWeight: 600,
          }}
        >
          {message.text}
        </div>
      )}

      {/* Session & General Note */}
      <div className="admin-card" style={{ marginBottom: '20px' }}>
        <div className="admin-card-header">
          <div className="admin-card-title">শিক্ষাবর্ষ ও বিশেষ দ্রষ্টব্য</div>
        </div>
        <div className="admin-card-body">
          <div className="form-group" style={{ maxWidth: '200px', marginBottom: '12px' }}>
            <label className="form-label">শিক্ষাবর্ষ (Session)</label>
            <input
              type="text"
              className="form-control"
              value={data.session}
              onChange={(e) => setData({ ...data, session: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">বিশেষ দ্রষ্টব্য</label>
            <textarea
              className="form-control"
              rows={2}
              value={data.note}
              onChange={(e) => setData({ ...data, note: e.target.value })}
            />
          </div>
        </div>
      </div>

      {/* 1. Monthly Fees */}
      <div className="admin-card" style={{ marginBottom: '20px' }}>
        <div className="admin-card-header">
          <div className="admin-card-title">১. শ্রেণিভিত্তিক মাসিক বেতন</div>
          <button
            type="button"
            className="btn-admin-outline"
            onClick={() =>
              setData({
                ...data,
                monthlyFees: [
                  ...data.monthlyFees,
                  { id: 'm_' + Date.now(), className: '', tuition: '0', ictLab: '0', total: '0' },
                ],
              })
            }
          >
            <i className="fas fa-plus"></i> সারি যোগ করুন
          </button>
        </div>
        <div className="admin-table-responsive">
          <table className="admin-table">
            <thead>
              <tr>
                <th>শ্রেণি ও বিভাগ</th>
                <th>মাসিক বেতন (৳)</th>
                <th>ল্যাব/আইসিটি (৳)</th>
                <th>মোট (৳)</th>
                <th style={{ width: '60px' }}></th>
              </tr>
            </thead>
            <tbody>
              {data.monthlyFees.map((row, idx) => (
                <tr key={row.id}>
                  <td>
                    <input
                      className="form-control"
                      value={row.className}
                      onChange={(e) => {
                        const updated = [...data.monthlyFees];
                        updated[idx] = { ...row, className: e.target.value };
                        setData({ ...data, monthlyFees: updated });
                      }}
                    />
                  </td>
                  <td>
                    <input
                      className="form-control"
                      value={row.tuition}
                      onChange={(e) => {
                        const updated = [...data.monthlyFees];
                        updated[idx] = { ...row, tuition: e.target.value };
                        setData({ ...data, monthlyFees: updated });
                      }}
                    />
                  </td>
                  <td>
                    <input
                      className="form-control"
                      value={row.ictLab}
                      onChange={(e) => {
                        const updated = [...data.monthlyFees];
                        updated[idx] = { ...row, ictLab: e.target.value };
                        setData({ ...data, monthlyFees: updated });
                      }}
                    />
                  </td>
                  <td>
                    <input
                      className="form-control"
                      value={row.total}
                      onChange={(e) => {
                        const updated = [...data.monthlyFees];
                        updated[idx] = { ...row, total: e.target.value };
                        setData({ ...data, monthlyFees: updated });
                      }}
                    />
                  </td>
                  <td>
                    <button
                      type="button"
                      className="btn-action-icon btn-action-delete"
                      onClick={() =>
                        setData({ ...data, monthlyFees: data.monthlyFees.filter((r) => r.id !== row.id) })
                      }
                    >
                      <i className="fas fa-trash-alt"></i>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. Exam Fees */}
      <div className="admin-card" style={{ marginBottom: '20px' }}>
        <div className="admin-card-header">
          <div className="admin-card-title">২. পরীক্ষার ফি তালিকা</div>
          <button
            type="button"
            className="btn-admin-outline"
            onClick={() =>
              setData({
                ...data,
                examFees: [...data.examFees, { id: 'e_' + Date.now(), examName: '', amount: '0', note: '' }],
              })
            }
          >
            <i className="fas fa-plus"></i> সারি যোগ করুন
          </button>
        </div>
        <div className="admin-table-responsive">
          <table className="admin-table">
            <thead>
              <tr>
                <th>পরীক্ষার নাম</th>
                <th>ফি (৳)</th>
                <th>মন্তব্য</th>
                <th style={{ width: '60px' }}></th>
              </tr>
            </thead>
            <tbody>
              {data.examFees.map((row, idx) => (
                <tr key={row.id}>
                  <td>
                    <input
                      className="form-control"
                      value={row.examName}
                      onChange={(e) => {
                        const updated = [...data.examFees];
                        updated[idx] = { ...row, examName: e.target.value };
                        setData({ ...data, examFees: updated });
                      }}
                    />
                  </td>
                  <td>
                    <input
                      className="form-control"
                      value={row.amount}
                      onChange={(e) => {
                        const updated = [...data.examFees];
                        updated[idx] = { ...row, amount: e.target.value };
                        setData({ ...data, examFees: updated });
                      }}
                    />
                  </td>
                  <td>
                    <input
                      className="form-control"
                      value={row.note}
                      onChange={(e) => {
                        const updated = [...data.examFees];
                        updated[idx] = { ...row, note: e.target.value };
                        setData({ ...data, examFees: updated });
                      }}
                    />
                  </td>
                  <td>
                    <button
                      type="button"
                      className="btn-action-icon btn-action-delete"
                      onClick={() =>
                        setData({ ...data, examFees: data.examFees.filter((r) => r.id !== row.id) })
                      }
                    >
                      <i className="fas fa-trash-alt"></i>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. New Admission Fees */}
      <div className="admin-card" style={{ marginBottom: '20px' }}>
        <div className="admin-card-header">
          <div className="admin-card-title">৩. নতুন ভর্তি ফি তালিকা</div>
          <button
            type="button"
            className="btn-admin-outline"
            onClick={() =>
              setData({
                ...data,
                admissionFees: [
                  ...data.admissionFees,
                  { id: 'a_' + Date.now(), className: '', formFee: '0', sessionFee: '0', total: '0' },
                ],
              })
            }
          >
            <i className="fas fa-plus"></i> সারি যোগ করুন
          </button>
        </div>
        <div className="admin-table-responsive">
          <table className="admin-table">
            <thead>
              <tr>
                <th>শ্রেণি ও বিভাগ</th>
                <th>ফরম ফি (৳)</th>
                <th>সেশন ও ভর্তি ফি (৳)</th>
                <th>সর্বমোট (৳)</th>
                <th style={{ width: '60px' }}></th>
              </tr>
            </thead>
            <tbody>
              {data.admissionFees.map((row, idx) => (
                <tr key={row.id}>
                  <td>
                    <input
                      className="form-control"
                      value={row.className}
                      onChange={(e) => {
                        const updated = [...data.admissionFees];
                        updated[idx] = { ...row, className: e.target.value };
                        setData({ ...data, admissionFees: updated });
                      }}
                    />
                  </td>
                  <td>
                    <input
                      className="form-control"
                      value={row.formFee}
                      onChange={(e) => {
                        const updated = [...data.admissionFees];
                        updated[idx] = { ...row, formFee: e.target.value };
                        setData({ ...data, admissionFees: updated });
                      }}
                    />
                  </td>
                  <td>
                    <input
                      className="form-control"
                      value={row.sessionFee}
                      onChange={(e) => {
                        const updated = [...data.admissionFees];
                        updated[idx] = { ...row, sessionFee: e.target.value };
                        setData({ ...data, admissionFees: updated });
                      }}
                    />
                  </td>
                  <td>
                    <input
                      className="form-control"
                      value={row.total}
                      onChange={(e) => {
                        const updated = [...data.admissionFees];
                        updated[idx] = { ...row, total: e.target.value };
                        setData({ ...data, admissionFees: updated });
                      }}
                    />
                  </td>
                  <td>
                    <button
                      type="button"
                      className="btn-action-icon btn-action-delete"
                      onClick={() =>
                        setData({ ...data, admissionFees: data.admissionFees.filter((r) => r.id !== row.id) })
                      }
                    >
                      <i className="fas fa-trash-alt"></i>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 4. Admission Qualifications */}
      <div className="admin-card">
        <div className="admin-card-header">
          <div className="admin-card-title">৪. ভর্তি যোগ্যতা ও প্রয়োজনীয় কাগজপত্র</div>
          <button
            type="button"
            className="btn-admin-outline"
            onClick={() => setData({ ...data, qualifications: [...data.qualifications, ''] })}
          >
            <i className="fas fa-plus"></i> নতুন শর্ত যোগ করুন
          </button>
        </div>
        <div className="admin-card-body" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {data.qualifications.map((q, idx) => (
            <div key={idx} style={{ display: 'flex', gap: '8px' }}>
              <input
                className="form-control"
                value={q}
                onChange={(e) => {
                  const updated = [...data.qualifications];
                  updated[idx] = e.target.value;
                  setData({ ...data, qualifications: updated });
                }}
              />
              <button
                type="button"
                className="btn-action-icon btn-action-delete"
                onClick={() =>
                  setData({ ...data, qualifications: data.qualifications.filter((_, i) => i !== idx) })
                }
              >
                <i className="fas fa-trash-alt"></i>
              </button>
            </div>
          ))}
        </div>
      </div>
    </AdminLayout>
  );
}

