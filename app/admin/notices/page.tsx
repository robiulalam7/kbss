'use client';

import React, { useState } from 'react';
import AdminLayout from '@/components/Admin/AdminLayout';
import { useSchool } from '@/context/SchoolContext';
import { Notice } from '@/types/school';

export default function AdminNoticesPage() {
  const { notices, addNotice, updateNotice, deleteNotice } = useSchool();
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingNotice, setEditingNotice] = useState<Notice | null>(null);

  const [form, setForm] = useState({
    title: '',
    category: 'admission' as Notice['category'],
    badgeText: 'ভর্তি তথ্য',
    day: '21',
    month: 'অক্টোবর',
    year: '২০২৬',
    isNew: true,
    desc: '',
  });

  const openAddModal = () => {
    setEditingNotice(null);
    setForm({
      title: '',
      category: 'admission',
      badgeText: 'ভর্তি তথ্য',
      day: new Date().getDate().toString(),
      month: 'অক্টোবর',
      year: '২০২৬',
      isNew: true,
      desc: '',
    });
    setIsModalOpen(true);
  };

  const openEditModal = (notice: Notice) => {
    setEditingNotice(notice);
    setForm({
      title: notice.title,
      category: notice.category,
      badgeText: notice.badgeText,
      day: notice.day,
      month: notice.month,
      year: notice.year,
      isNew: notice.isNew,
      desc: notice.desc,
    });
    setIsModalOpen(true);
  };

  const handleCategorySelect = (cat: Notice['category']) => {
    const badgeMap: Record<Notice['category'], string> = {
      admission: 'ভর্তি তথ্য',
      exam: 'পরীক্ষা',
      academic: 'একাডেমিক',
      admin: 'প্রশাসনিক',
    };
    setForm({
      ...form,
      category: cat,
      badgeText: badgeMap[cat],
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title || !form.desc) return;

    if (editingNotice) {
      updateNotice(editingNotice.id, form);
    } else {
      addNotice(form);
    }
    setIsModalOpen(false);
  };

  const filteredNotices = notices.filter((n) => {
    const matchCat = categoryFilter === 'all' || n.category === categoryFilter;
    const matchSearch =
      n.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      n.desc.toLowerCase().includes(searchTerm.toLowerCase());
    return matchCat && matchSearch;
  });

  return (
    <AdminLayout
      title="নোটিশ বোর্ড ব্যবস্থাপনা"
      subtitle="বিদ্যালয়ের ডিজিটাল নোটিশ, বিজ্ঞপ্তি এবং পরিপত্র তৈরি ও প্রকাশ করুন"
    >
      <div className="admin-card">
        <div className="admin-card-header">
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
            <button type="button" className="btn-admin-primary" onClick={openAddModal}>
              <i className="fas fa-plus-circle"></i> নতুন নোটিশ প্রকাশ করুন
            </button>
            <div style={{ position: 'relative', flex: '1 1 180px', maxWidth: '240px' }}>
              <input
                type="text"
                placeholder="নোটিশ খুঁজুন..."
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
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              style={{ width: '100%', maxWidth: '160px', fontSize: '0.84rem' }}
            >
              <option value="all">সকল ক্যাটাগরি</option>
              <option value="admission">ভর্তি সংক্রান্ত</option>
              <option value="exam">পরীক্ষা</option>
              <option value="academic">একাডেমিক</option>
              <option value="admin">প্রশাসনিক</option>
            </select>
          </div>
          <span style={{ fontSize: '0.85rem', color: '#64748b' }}>
            মোট নোটিশ: <strong>{filteredNotices.length}</strong>টি
          </span>
        </div>

        <div className="admin-table-responsive">
          <table className="admin-table">
            <thead>
              <tr>
                <th style={{ width: '60px' }}>তারিখ</th>
                <th>নোটিশ শিরোনাম ও বিবরণ</th>
                <th>বিভাগ</th>
                <th>ব্যাজ</th>
                <th style={{ width: '110px', textAlign: 'center' }}>অ্যাকশন</th>
              </tr>
            </thead>
            <tbody>
              {filteredNotices.map((notice) => (
                <tr key={notice.id}>
                  <td>
                    <div style={{ fontWeight: 700, fontSize: '1.1rem', color: '#0f172a' }}>{notice.day}</div>
                    <div style={{ fontSize: '0.74rem', color: '#64748b' }}>{notice.month} {notice.year}</div>
                  </td>
                  <td>
                    <div style={{ fontWeight: 600, color: '#0f172a', fontSize: '0.92rem' }}>{notice.title}</div>
                    <div
                      style={{
                        fontSize: '0.8rem',
                        color: '#64748b',
                        marginTop: '3px',
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                      }}
                    >
                      {notice.desc}
                    </div>
                  </td>
                  <td>
                    <span className="admin-badge admin-badge-info">{notice.badgeText}</span>
                  </td>
                  <td>
                    {notice.isNew ? (
                      <span className="admin-badge admin-badge-danger">নতুন (New)</span>
                    ) : (
                      <span className="admin-badge admin-badge-neutral">আর্কাইভ</span>
                    )}
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <div style={{ display: 'flex', gap: '6px', justifyContent: 'center' }}>
                      <button
                        type="button"
                        onClick={() => openEditModal(notice)}
                        className="btn-action-icon btn-action-edit"
                        title="সম্পাদনা করুন"
                      >
                        <i className="fas fa-edit"></i>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (confirm('আপনি কি নিশ্চিত যে এই নোটিশটি মুছে ফেলতে চান?')) {
                            deleteNotice(notice.id);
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

      {/* Add / Edit Notice Modal */}
      {isModalOpen && (
        <div className="admin-modal-backdrop" onClick={() => setIsModalOpen(false)}>
          <div className="admin-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="admin-card-header">
              <div className="admin-card-title">
                <i className="fas fa-file-invoice"></i>{' '}
                {editingNotice ? 'নোটিশ সম্পাদনা করুন' : 'নতুন নোটিশ তৈরি করুন'}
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
                <div style={{ marginBottom: '14px' }}>
                  <label className="form-label">
                    নোটিশ শিরোনাম <span style={{ color: 'red' }}>*</span>
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="যেমন: ২০২৬ শিক্ষাবর্ষে ৬ষ্ঠ থেকে ৯ম শ্রেণিতে ভর্তি বিজ্ঞপ্তি"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    required
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">ক্যাটাগরি</label>
                    <select
                      className="form-control"
                      value={form.category}
                      onChange={(e) => handleCategorySelect(e.target.value as Notice['category'])}
                    >
                      <option value="admission">ভর্তি সংক্রান্ত (Admission)</option>
                      <option value="exam">পরীক্ষা (Exam)</option>
                      <option value="academic">একাডেমিক (Academic)</option>
                      <option value="admin">প্রশাসনিক (Administrative)</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">ব্যাজ টেক্সট</label>
                    <input
                      type="text"
                      className="form-control"
                      value={form.badgeText}
                      onChange={(e) => setForm({ ...form, badgeText: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">দিন (Day)</label>
                    <input
                      type="text"
                      className="form-control"
                      value={form.day}
                      onChange={(e) => setForm({ ...form, day: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">মাস (Month)</label>
                    <input
                      type="text"
                      className="form-control"
                      value={form.month}
                      onChange={(e) => setForm({ ...form, month: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">বছর (Year)</label>
                    <input
                      type="text"
                      className="form-control"
                      value={form.year}
                      onChange={(e) => setForm({ ...form, year: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div style={{ marginBottom: '14px' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={form.isNew}
                      onChange={(e) => setForm({ ...form, isNew: e.target.checked })}
                    />
                    <span style={{ fontSize: '0.88rem', fontWeight: 600 }}>নতুন নোটিশ ব্যাজ (New Badge) প্রদর্শন করুন</span>
                  </label>
                </div>

                <div style={{ marginBottom: '18px' }}>
                  <label className="form-label">
                    নোটিশের পূর্ণাঙ্গ বিবরণ ও আদেশপত্র <span style={{ color: 'red' }}>*</span>
                  </label>
                  <textarea
                    className="form-control"
                    rows={5}
                    placeholder="নোটিশের বিস্তারিত বক্তব্য লিখুন..."
                    value={form.desc}
                    onChange={(e) => setForm({ ...form, desc: e.target.value })}
                    required
                  ></textarea>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                  <button
                    type="button"
                    className="btn-admin-outline"
                    onClick={() => setIsModalOpen(false)}
                  >
                    বাতিল
                  </button>
                  <button type="submit" className="btn-admin-primary">
                    <i className="fas fa-save"></i> সংরক্ষণ ও প্রকাশ করুন
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
