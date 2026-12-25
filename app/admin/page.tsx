'use client';

import React from 'react';
import Link from 'next/link';
import AdminLayout from '@/components/Admin/AdminLayout';
import { useSchool } from '@/context/SchoolContext';

export default function AdminDashboardPage() {
  const {
    schoolInfo,
    notices,
    teachers,
    admissions,
    results,
    messages,
    updateAdmissionStatus,
    markMessageRead,
  } = useSchool();

  const pendingAdmissions = admissions.filter((a) => a.status === 'Pending').length;
  const unreadMessages = messages.filter((m) => !m.isRead).length;
  const totalResults = Object.keys(results).length;

  return (
    <AdminLayout
      title="সুপার অ্যাডমিন ড্যাশবোর্ড"
      subtitle={`${schoolInfo.schoolNameBn} (EIIN: ${schoolInfo.eiin}) - কেন্দ্রীয় নিয়ন্ত্রণ ব্যবস্থা`}
    >
      {/* 1. KPI SUMMARY CARDS */}
      <div className="admin-kpi-grid">
        {/* Card 1 */}
        <div className="admin-kpi-card">
          <div className="admin-kpi-icon" style={{ background: '#e0f2fe', color: '#0284c7' }}>
            <i className="fas fa-user-graduate"></i>
          </div>
          <div className="admin-kpi-info">
            <h3>{schoolInfo.stats.students}</h3>
            <p>বর্তমান শিক্ষার্থী</p>
          </div>
        </div>

        {/* Card 2 */}
        <div className="admin-kpi-card">
          <div className="admin-kpi-icon" style={{ background: '#fef3c7', color: '#b45309' }}>
            <i className="fas fa-chalkboard-teacher"></i>
          </div>
          <div className="admin-kpi-info">
            <h3>{teachers.length}</h3>
            <p>শিক্ষক ও স্টাফ তালিকাভুক্ত</p>
          </div>
        </div>

        {/* Card 3 */}
        <div className="admin-kpi-card">
          <div className="admin-kpi-icon" style={{ background: '#fee2e2', color: '#dc2626' }}>
            <i className="fas fa-bullhorn"></i>
          </div>
          <div className="admin-kpi-info">
            <h3>{notices.length}</h3>
            <p>প্রকাশিত অফিশিয়াল নোটিশ</p>
          </div>
        </div>

        {/* Card 4 */}
        <div className="admin-kpi-card">
          <div className="admin-kpi-icon" style={{ background: '#dcfce7', color: '#15803d' }}>
            <i className="fas fa-file-signature"></i>
          </div>
          <div className="admin-kpi-info">
            <h3>{admissions.length}</h3>
            <p>ভর্তি আবেদন ({pendingAdmissions}টি পেন্ডিং)</p>
          </div>
        </div>

        {/* Card 5 */}
        <div className="admin-kpi-card">
          <div className="admin-kpi-icon" style={{ background: '#f3e8ff', color: '#7e22ce' }}>
            <i className="fas fa-poll-h"></i>
          </div>
          <div className="admin-kpi-info">
            <h3>{totalResults}</h3>
            <p>ফলাফল ডাটা রেকর্ড</p>
          </div>
        </div>

        {/* Card 6 */}
        <div className="admin-kpi-card">
          <div className="admin-kpi-icon" style={{ background: '#e2e8f0', color: '#334155' }}>
            <i className="fas fa-envelope"></i>
          </div>
          <div className="admin-kpi-info">
            <h3>{messages.length}</h3>
            <p>ইনবক্স বার্তা ({unreadMessages}টি নতুন)</p>
          </div>
        </div>
      </div>

      {/* 2. QUICK ACTIONS ROW */}
      <div className="admin-card" style={{ marginBottom: '28px' }}>
        <div className="admin-card-header">
          <div className="admin-card-title">
            <i className="fas fa-bolt" style={{ color: '#ffc000' }}></i> দ্রুত অ্যাকশন শর্টকাট
          </div>
        </div>
        <div className="admin-card-body">
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <Link href="/admin/notices" className="btn-admin-primary">
              <i className="fas fa-plus-circle"></i> নতুন নোটিশ পোস্ট করুন
            </Link>
            <Link href="/admin/teachers" className="btn-admin-outline">
              <i className="fas fa-user-plus"></i> নতুন শিক্ষক যুক্ত করুন
            </Link>
            <Link href="/admin/admissions" className="btn-admin-outline">
              <i className="fas fa-user-check"></i> ভর্তি আবেদন যাচাই ({pendingAdmissions})
            </Link>
            <Link href="/admin/results" className="btn-admin-outline">
              <i className="fas fa-award"></i> পরীক্ষার ফলাফল যুক্ত করুন
            </Link>
            <Link href="/admin/slides" className="btn-admin-outline">
              <i className="fas fa-images"></i> হোমপেজ স্লাইডার ও টিকার
            </Link>
            <Link href="/admin/settings" className="btn-admin-outline">
              <i className="fas fa-cogs"></i> স্কুল তথ্য সম্পাদনা
            </Link>
          </div>
        </div>
      </div>

      {/* 3. RECENT ADMISSIONS & RECENT NOTICES GRID */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 420px), 1fr))', gap: '24px' }}>
        {/* Recent Admissions */}
        <div className="admin-card">
          <div className="admin-card-header">
            <div className="admin-card-title">
              <i className="fas fa-user-graduate" style={{ color: '#0284c7' }}></i> সাম্প্রতিক অনলাইন ভর্তি আবেদন
            </div>
            <Link href="/admin/admissions" className="btn-admin-outline" style={{ padding: '4px 10px', fontSize: '0.78rem' }}>
              সব দেখুন
            </Link>
          </div>
          <div className="admin-table-responsive">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>শিক্ষার্থী</th>
                  <th>শ্রেণি</th>
                  <th>মোবাইল</th>
                  <th>স্ট্যাটাস</th>
                  <th>অ্যাকশন</th>
                </tr>
              </thead>
              <tbody>
                {admissions.slice(0, 5).map((app) => (
                  <tr key={app.id}>
                    <td>
                      <strong>{app.studentNameBn}</strong>
                      <div style={{ fontSize: '0.74rem', color: '#64748b' }}>{app.trackingNo}</div>
                    </td>
                    <td>{app.desiredClass.split(' ')[0]}</td>
                    <td>{app.mobile}</td>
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
                    <td>
                      {app.status === 'Pending' ? (
                        <div style={{ display: 'flex', gap: '6px' }}>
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
                        </div>
                      ) : (
                        <span style={{ fontSize: '0.78rem', color: '#94a3b8' }}>নিষ্পন্ন</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Notices */}
        <div className="admin-card">
          <div className="admin-card-header">
            <div className="admin-card-title">
              <i className="fas fa-bullhorn" style={{ color: '#ea2027' }}></i> সাম্প্রতিক নোটিশ তালিকা
            </div>
            <Link href="/admin/notices" className="btn-admin-outline" style={{ padding: '4px 10px', fontSize: '0.78rem' }}>
              সব নোটিশ
            </Link>
          </div>
          <div className="admin-table-responsive">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>তারিখ</th>
                  <th>শিরোনাম</th>
                  <th>ক্যাটাগরি</th>
                </tr>
              </thead>
              <tbody>
                {notices.slice(0, 5).map((notice) => (
                  <tr key={notice.id}>
                    <td>
                      <div style={{ fontWeight: 600, color: '#0f172a' }}>
                        {notice.day} {notice.month}
                      </div>
                      <div style={{ fontSize: '0.72rem', color: '#64748b' }}>{notice.year}</div>
                    </td>
                    <td>
                      <span style={{ fontWeight: 500, color: '#1e293b' }}>{notice.title}</span>
                    </td>
                    <td>
                      <span className="admin-badge admin-badge-info">{notice.badgeText}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
