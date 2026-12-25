'use client';

import React, { useState } from 'react';
import AdminLayout from '@/components/Admin/AdminLayout';
import { useSchool } from '@/context/SchoolContext';
import { AdmissionApplication } from '@/types/school';

export default function AdminAdmissionsPage() {
  const { admissions, updateAdmissionStatus, deleteAdmission, schoolInfo } = useSchool();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'Pending' | 'Approved' | 'Rejected'>('all');
  const [viewingApp, setViewingApp] = useState<AdmissionApplication | null>(null);

  const pendingCount = admissions.filter((a) => a.status === 'Pending').length;
  const approvedCount = admissions.filter((a) => a.status === 'Approved').length;
  const rejectedCount = admissions.filter((a) => a.status === 'Rejected').length;

  const filtered = admissions.filter((app) => {
    const matchStatus = statusFilter === 'all' || app.status === statusFilter;
    const matchSearch =
      app.studentNameBn.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.studentNameEn.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.trackingNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.mobile.includes(searchTerm) ||
      app.desiredClass.toLowerCase().includes(searchTerm.toLowerCase());
    return matchStatus && matchSearch;
  });

  return (
    <AdminLayout
      title="অনলাইন ভর্তি আবেদন ব্যবস্থাপনা"
      subtitle="শিক্ষার্থীদের অনলাইনে জমাকৃত ভর্তি আবেদন পর্যালোচনা, অনুমোদন এবং প্রবেশপত্র প্রিন্ট করুন"
    >
      {/* KPI Row */}
      <div className="admin-kpi-grid" style={{ marginBottom: '20px' }}>
        <div className="admin-kpi-card">
          <div className="admin-kpi-icon" style={{ background: '#e0f2fe', color: '#0284c7' }}>
            <i className="fas fa-file-signature"></i>
          </div>
          <div className="admin-kpi-info">
            <h3>{admissions.length}</h3>
            <p>মোট জমাকৃত আবেদন</p>
          </div>
        </div>
        <div className="admin-kpi-card">
          <div className="admin-kpi-icon" style={{ background: '#fef3c7', color: '#b45309' }}>
            <i className="fas fa-clock"></i>
          </div>
          <div className="admin-kpi-info">
            <h3>{pendingCount}</h3>
            <p>যাচাই বিচারাধীন (Pending)</p>
          </div>
        </div>
        <div className="admin-kpi-card">
          <div className="admin-kpi-icon" style={{ background: '#dcfce7', color: '#15803d' }}>
            <i className="fas fa-check-circle"></i>
          </div>
          <div className="admin-kpi-info">
            <h3>{approvedCount}</h3>
            <p>অনুমোদিত আবেদন (Approved)</p>
          </div>
        </div>
        <div className="admin-kpi-card">
          <div className="admin-kpi-icon" style={{ background: '#fee2e2', color: '#dc2626' }}>
            <i className="fas fa-times-circle"></i>
          </div>
          <div className="admin-kpi-info">
            <h3>{rejectedCount}</h3>
            <p>বাতিলকৃত আবেদন (Rejected)</p>
          </div>
        </div>
      </div>

      <div className="admin-card">
        <div className="admin-card-header">
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap', flex: '1 1 240px', minWidth: 0 }}>
            <div style={{ position: 'relative', flex: '1 1 200px', maxWidth: '280px' }}>
              <input
                type="text"
                placeholder="শিক্ষার্থীর নাম, ট্র্যাকিং নং বা মোবাইল..."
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

            <select
              className="form-control"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              style={{ width: '100%', maxWidth: '170px', fontSize: '0.84rem' }}
            >
              <option value="all">সকল আবেদন</option>
              <option value="Pending">বিচারাধীন (Pending)</option>
              <option value="Approved">অনুমোদিত (Approved)</option>
              <option value="Rejected">বাতিল (Rejected)</option>
            </select>
          </div>

          <span style={{ fontSize: '0.85rem', color: '#64748b' }}>
            প্রদর্শিত হচ্ছে: <strong>{filtered.length}</strong>টি
          </span>
        </div>

        <div className="admin-table-responsive">
          <table className="admin-table">
            <thead>
              <tr>
                <th>ট্র্যাকিং নং</th>
                <th>শিক্ষার্থীর নাম (বাংলা ও ইংরেজি)</th>
                <th>শ্রেণি</th>
                <th>অভিভাবক ও মোবাইল</th>
                <th>আবেদনের তারিখ</th>
                <th>স্ট্যাটাস</th>
                <th style={{ width: '130px', textAlign: 'center' }}>অ্যাকশন</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((app) => (
                <tr key={app.id}>
                  <td>
                    <span
                      style={{
                        background: '#f1f5f9',
                        padding: '3px 8px',
                        borderRadius: '4px',
                        fontFamily: 'monospace',
                        fontWeight: 700,
                        color: '#0f172a',
                      }}
                    >
                      {app.trackingNo}
                    </span>
                  </td>
                  <td>
                    <div style={{ fontWeight: 600, color: '#0f172a' }}>{app.studentNameBn}</div>
                    <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{app.studentNameEn}</div>
                  </td>
                  <td>
                    <span className="admin-badge admin-badge-info">{app.desiredClass}</span>
                  </td>
                  <td>
                    <div>{app.fatherName}</div>
                    <div style={{ fontSize: '0.78rem', color: '#0284c7' }}>
                      <i className="fas fa-phone-alt"></i> {app.mobile}
                    </div>
                  </td>
                  <td>
                    <span style={{ fontSize: '0.82rem', color: '#64748b' }}>{app.submittedAt}</span>
                  </td>
                  <td>
                    <span
                      className={`admin-badge ${
                        app.status === 'Approved'
                          ? 'admin-badge-success'
                          : app.status === 'Rejected'
                          ? 'admin-badge-danger'
                          : 'admin-badge-warning'
                      }`}
                    >
                      {app.status === 'Approved' ? 'অনুমোদিত' : app.status === 'Rejected' ? 'বাতিল' : 'বিচারাধীন'}
                    </span>
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <div style={{ display: 'flex', gap: '6px', justifyContent: 'center' }}>
                      <button
                        type="button"
                        onClick={() => setViewingApp(app)}
                        className="btn-action-icon"
                        title="পূর্ণ তথ্য দেখুন"
                      >
                        <i className="fas fa-eye"></i>
                      </button>

                      {app.status === 'Pending' && (
                        <>
                          <button
                            type="button"
                            onClick={() => updateAdmissionStatus(app.id, 'Approved')}
                            className="btn-action-icon"
                            style={{ color: '#15803d', borderColor: '#86efac' }}
                            title="অনুমোদন করুন"
                          >
                            <i className="fas fa-check"></i>
                          </button>
                          <button
                            type="button"
                            onClick={() => updateAdmissionStatus(app.id, 'Rejected')}
                            className="btn-action-icon btn-action-delete"
                            title="বাতিল করুন"
                          >
                            <i className="fas fa-times"></i>
                          </button>
                        </>
                      )}

                      <button
                        type="button"
                        onClick={() => {
                          if (confirm('আপনি কি নিশ্চিত যে এই আবেদনটি মুছে ফেলতে চান?')) {
                            deleteAdmission(app.id);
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

      {/* View Application Details Modal */}
      {viewingApp && (
        <div className="admin-modal-backdrop" onClick={() => setViewingApp(null)}>
          <div className="admin-modal-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '650px' }}>
            <div className="admin-card-header">
              <div className="admin-card-title">
                <i className="fas fa-id-card"></i> ভর্তি আবেদন বিবরণপত্র ({viewingApp.trackingNo})
              </div>
              <button
                type="button"
                className="btn-action-icon"
                onClick={() => setViewingApp(null)}
                style={{ border: 'none' }}
              >
                &times;
              </button>
            </div>
            <div className="admin-card-body">
              <div
                style={{
                  border: '1px solid #e2e8f0',
                  borderRadius: '10px',
                  padding: '20px',
                  background: '#f8fafc',
                  marginBottom: '20px',
                }}
              >
                <div style={{ textAlign: 'center', borderBottom: '1px solid #e2e8f0', paddingBottom: '12px' }}>
                  <h3 style={{ margin: 0, color: 'var(--primary-red)' }}>{schoolInfo.schoolNameBn}</h3>
                  <p style={{ margin: '3px 0', fontSize: '0.85rem' }}>ভর্তি আবেদনপত্র (২০২৬ শিক্ষাবর্ষ)</p>
                  <span className="admin-badge admin-badge-warning">ট্র্যাকিং নং: {viewingApp.trackingNo}</span>
                </div>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))',
                    gap: '12px',
                    margin: '18px 0',
                    fontSize: '0.88rem',
                  }}
                >
                  <div>
                    <strong>শিক্ষার্থীর নাম (বাংলা):</strong> {viewingApp.studentNameBn}
                  </div>
                  <div>
                    <strong>শিক্ষার্থীর নাম (ইংরেজি):</strong> {viewingApp.studentNameEn}
                  </div>
                  <div>
                    <strong>আবেদনকৃত শ্রেণি:</strong> {viewingApp.desiredClass}
                  </div>
                  <div>
                    <strong>জন্ম তারিখ:</strong> {viewingApp.dob}
                  </div>
                  <div>
                    <strong>পিতার নাম (বাংলা):</strong> {viewingApp.fatherName}
                  </div>
                  <div>
                    <strong>পিতার নাম (ইংরেজি):</strong> {viewingApp.fatherNameEn || '—'}
                  </div>
                  <div>
                    <strong>মাতার নাম (বাংলা):</strong> {viewingApp.motherName}
                  </div>
                  <div>
                    <strong>মাতার নাম (ইংরেজি):</strong> {viewingApp.motherNameEn || '—'}
                  </div>
                  <div>
                    <strong>৫ম শ্রেণির ফলাফল:</strong> {viewingApp.class5Result || '—'}
                  </div>
                  <div>
                    <strong>অভিভাবকের মোবাইল:</strong> {viewingApp.mobile}
                  </div>
                  <div>
                    <strong>পূর্বে অধ্যয়নরত প্রতিষ্ঠান:</strong> {viewingApp.prevSchool || 'প্রযোজ্য নয়'}
                  </div>
                  <div style={{ gridColumn: '1 / -1' }}>
                    <strong>স্থায়ী ঠিকানা:</strong> {viewingApp.address || 'তথ্য প্রদান করা হয়নি'}
                  </div>
                  <div>
                    <strong>আবেদনের সময়:</strong> {viewingApp.submittedAt}
                  </div>
                  <div>
                    <strong>বর্তমান স্ট্যাটাস:</strong>{' '}
                    <span
                      className={`admin-badge ${
                        viewingApp.status === 'Approved'
                          ? 'admin-badge-success'
                          : viewingApp.status === 'Rejected'
                          ? 'admin-badge-danger'
                          : 'admin-badge-warning'
                      }`}
                    >
                      {viewingApp.status === 'Approved' ? 'অনুমোদিত' : viewingApp.status === 'Rejected' ? 'বাতিল' : 'বিচারাধীন'}
                    </span>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn-admin-primary"
                    style={{ background: '#15803d' }}
                    onClick={() => {
                      updateAdmissionStatus(viewingApp.id, 'Approved');
                      setViewingApp({ ...viewingApp, status: 'Approved' });
                    }}
                  >
                    <i className="fas fa-check"></i> অনুমোদন করুন
                  </button>
                  <button
                    type="button"
                    className="btn-admin-outline"
                    style={{ color: '#dc2626', borderColor: '#fca5a5' }}
                    onClick={() => {
                      updateAdmissionStatus(viewingApp.id, 'Rejected');
                      setViewingApp({ ...viewingApp, status: 'Rejected' });
                    }}
                  >
                    <i className="fas fa-times"></i> বাতিল করুন
                  </button>
                </div>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <button type="button" className="btn-admin-outline" onClick={() => window.print()}>
                    <i className="fas fa-print"></i> প্রবেশপত্র প্রিন্ট
                  </button>
                  <button type="button" className="btn-admin-outline" onClick={() => setViewingApp(null)}>
                    বন্ধ করুন
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
