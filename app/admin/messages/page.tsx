'use client';

import React, { useState } from 'react';
import AdminLayout from '@/components/Admin/AdminLayout';
import { useSchool } from '@/context/SchoolContext';

export default function AdminMessagesPage() {
  const { messages, markMessageRead, deleteMessage } = useSchool();
  const [filter, setFilter] = useState<'all' | 'unread' | 'read'>('all');

  const filtered = messages.filter((m) => {
    if (filter === 'unread') return !m.isRead;
    if (filter === 'read') return m.isRead;
    return true;
  });

  return (
    <AdminLayout
      title="ইনবক্স ও যোগাযোগের বার্তা"
      subtitle="ওয়েবসাইটের যোগাযোগ ফরম থেকে অভিভাবক ও সাধারণ দর্শনার্থীদের জমাকৃত বার্তা পর্যালোচনা করুন"
    >
      <div className="admin-card">
        <div className="admin-card-header">
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            <select
              className="form-control"
              value={filter}
              onChange={(e) => setFilter(e.target.value as any)}
              style={{ width: '160px', fontSize: '0.84rem' }}
            >
              <option value="all">সকল বার্তা ({messages.length})</option>
              <option value="unread">নতুন বার্তা ({messages.filter((m) => !m.isRead).length})</option>
              <option value="read">পঠিত বার্তা</option>
            </select>
          </div>
        </div>

        <div className="admin-table-responsive">
          <table className="admin-table">
            <thead>
              <tr>
                <th>তারিখ</th>
                <th>প্রেরক ও যোগাযোগ</th>
                <th>বিষয়</th>
                <th>বার্তার বিষয়বস্তু</th>
                <th>স্ট্যাটাস</th>
                <th style={{ width: '120px', textAlign: 'center' }}>অ্যাকশন</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: '30px', color: '#64748b' }}>
                    কোনো বার্তা নেই।
                  </td>
                </tr>
              ) : (
                filtered.map((msg) => (
                  <tr key={msg.id} style={!msg.isRead ? { background: '#f8fafc', fontWeight: 500 } : {}}>
                    <td style={{ fontSize: '0.82rem', color: '#64748b' }}>{msg.date}</td>
                    <td>
                      <div style={{ fontWeight: 600, color: '#0f172a' }}>{msg.name}</div>
                      <div style={{ fontSize: '0.78rem', color: '#0284c7' }}>
                        <a href={`tel:${msg.mobile}`} style={{ color: 'inherit' }}>
                          <i className="fas fa-phone-alt"></i> {msg.mobile}
                        </a>
                      </div>
                      {msg.email && (
                        <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                          <a href={`mailto:${msg.email}`} style={{ color: 'inherit' }}>
                            <i className="fas fa-envelope"></i> {msg.email}
                          </a>
                        </div>
                      )}
                    </td>
                    <td>
                      <span className="admin-badge admin-badge-info">{msg.subject}</span>
                    </td>
                    <td style={{ maxWidth: '350px' }}>
                      <p style={{ margin: 0, fontSize: '0.88rem', color: '#334155', lineHeight: 1.5 }}>
                        {msg.message}
                      </p>
                    </td>
                    <td>
                      <span
                        className={`admin-badge ${msg.isRead ? 'admin-badge-neutral' : 'admin-badge-danger'}`}
                      >
                        {msg.isRead ? 'পঠিত' : 'নতুন বার্তা'}
                      </span>
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <div style={{ display: 'flex', gap: '6px', justifyContent: 'center' }}>
                        {!msg.isRead && (
                          <button
                            type="button"
                            onClick={() => markMessageRead(msg.id)}
                            className="btn-action-icon"
                            style={{ color: '#15803d', borderColor: '#86efac' }}
                            title="পঠিত হিসেবে চিহ্নিত করুন"
                          >
                            <i className="fas fa-check"></i>
                          </button>
                        )}
                        <a
                          href={`tel:${msg.mobile}`}
                          className="btn-action-icon"
                          style={{ color: '#0284c7', borderColor: '#7dd3fc' }}
                          title="কল দিন"
                        >
                          <i className="fas fa-phone-alt"></i>
                        </a>
                        <button
                          type="button"
                          onClick={() => {
                            if (confirm('আপনি কি এই বার্তাটি মুছে ফেলতে চান?')) {
                              deleteMessage(msg.id);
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
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
}
