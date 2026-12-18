'use client';

import React, { useState } from 'react';
import AdminLayout from '@/components/Admin/AdminLayout';
import { useSchool } from '@/context/SchoolContext';
import { GalleryItem } from '@/types/school';

export default function AdminGalleryPage() {
  const { gallery, addGalleryItem, deleteGalleryItem } = useSchool();
  const [filter, setFilter] = useState<'all' | 'campus' | 'lab' | 'sports'>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [form, setForm] = useState({
    title: '',
    caption: '',
    category: 'campus' as GalleryItem['category'],
    image: '/assets/images/building1.jpg',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title || !form.image) return;
    addGalleryItem(form);
    setIsModalOpen(false);
    setForm({
      title: '',
      caption: '',
      category: 'campus',
      image: '/assets/images/building1.jpg',
    });
  };

  const filtered = gallery.filter((item) => filter === 'all' || item.category === filter);

  return (
    <AdminLayout
      title="ক্যাম্পাস ফটো ও ভিডিও গ্যালারি"
      subtitle="ওয়েবসাইটের চিত্রশালায় ছবি সংযোজন, সম্পাদনা এবং বিভাগ অনুসারে নিয়ন্ত্রণ করুন"
    >
      <div className="admin-card">
        <div className="admin-card-header">
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
            <button type="button" className="btn-admin-primary" onClick={() => setIsModalOpen(true)}>
              <i className="fas fa-plus"></i> নতুন ছবি যুক্ত করুন
            </button>
            <select
              className="form-control"
              value={filter}
              onChange={(e) => setFilter(e.target.value as any)}
              style={{ width: '160px', fontSize: '0.84rem' }}
            >
              <option value="all">সকল বিভাগ</option>
              <option value="campus">ক্যাম্পাস ভবন</option>
              <option value="lab">ডিজিটাল ল্যাব</option>
              <option value="sports">খেলাধুলা ও সংস্কৃতি</option>
            </select>
          </div>
          <span style={{ fontSize: '0.85rem', color: '#64748b' }}>
            মোট ছবি: <strong>{filtered.length}</strong>টি
          </span>
        </div>

        <div className="admin-card-body">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '20px' }}>
            {filtered.map((item) => (
              <div
                key={item.id}
                style={{
                  border: '1px solid #e2e8f0',
                  borderRadius: '10px',
                  overflow: 'hidden',
                  background: '#ffffff',
                }}
              >
                <div style={{ height: '170px', position: 'relative' }}>
                  <img
                    src={item.image}
                    alt={item.title}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                  <span
                    style={{
                      position: 'absolute',
                      top: '10px',
                      left: '10px',
                      background: 'rgba(0,0,0,0.65)',
                      color: '#fff',
                      fontSize: '0.72rem',
                      padding: '2px 8px',
                      borderRadius: '4px',
                    }}
                  >
                    {item.category === 'campus' ? 'ক্যাম্পাস' : item.category === 'lab' ? 'ল্যাব' : 'খেলাধুলা'}
                  </span>
                </div>
                <div style={{ padding: '14px' }}>
                  <h4 style={{ margin: '0 0 4px 0', fontSize: '0.95rem', color: '#0f172a' }}>{item.title}</h4>
                  <p style={{ margin: '0 0 12px 0', fontSize: '0.8rem', color: '#64748b' }}>{item.caption}</p>
                  <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <button
                      type="button"
                      className="btn-action-icon btn-action-delete"
                      onClick={() => {
                        if (confirm('আপনি কি এই ছবিটি মুছে ফেলতে চান?')) {
                          deleteGalleryItem(item.id);
                        }
                      }}
                      title="মুছে ফেলুন"
                    >
                      <i className="fas fa-trash-alt"></i>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Add Photo Modal */}
      {isModalOpen && (
        <div className="admin-modal-backdrop" onClick={() => setIsModalOpen(false)}>
          <div className="admin-modal-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '550px' }}>
            <div className="admin-card-header">
              <div className="admin-card-title">
                <i className="fas fa-camera"></i> গ্যালারিতে ছবি যোগ করুন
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
                    ছবির শিরোনাম <span style={{ color: 'red' }}>*</span>
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="যেমন: বার্ষিক বিজ্ঞান মেলা ২০২৬"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    required
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">বিভাগ / ক্যাটাগরি</label>
                    <select
                      className="form-control"
                      value={form.category}
                      onChange={(e) => setForm({ ...form, category: e.target.value as any })}
                    >
                      <option value="campus">ক্যাম্পাস ভবন (Campus)</option>
                      <option value="lab">ল্যাব ও ক্লাসরুম (Lab)</option>
                      <option value="sports">খেলাধুলা ও পুরস্কার (Sports)</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">ক্যাপশন</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="সংক্ষিপ্ত বর্ণনা"
                      value={form.caption}
                      onChange={(e) => setForm({ ...form, caption: e.target.value })}
                    />
                  </div>
                </div>

                <div style={{ marginBottom: '16px' }}>
                  <label className="form-label">
                    ছবির লিঙ্ক বা পাথ <span style={{ color: 'red' }}>*</span>
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="/assets/images/..."
                    value={form.image}
                    onChange={(e) => setForm({ ...form, image: e.target.value })}
                    required
                  />
                  <div style={{ display: 'flex', gap: '6px', marginTop: '6px', flexWrap: 'wrap' }}>
                    <span style={{ fontSize: '0.74rem', color: '#64748b' }}>প্রিসেট:</span>
                    <button
                      type="button"
                      className="btn-admin-outline"
                      style={{ padding: '2px 8px', fontSize: '0.72rem' }}
                      onClick={() => setForm({ ...form, image: '/assets/images/building1.jpg' })}
                    >
                      প্রধান ভবন
                    </button>
                    <button
                      type="button"
                      className="btn-admin-outline"
                      style={{ padding: '2px 8px', fontSize: '0.72rem' }}
                      onClick={() => setForm({ ...form, image: '/assets/images/hero-sports.jpg' })}
                    >
                      খেলাধুলা
                    </button>
                    <button
                      type="button"
                      className="btn-admin-outline"
                      style={{ padding: '2px 8px', fontSize: '0.72rem' }}
                      onClick={() => setForm({ ...form, image: '/assets/images/hero-lab.jpg' })}
                    >
                      ল্যাব
                    </button>
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                  <button type="button" className="btn-admin-outline" onClick={() => setIsModalOpen(false)}>
                    বাতিল
                  </button>
                  <button type="submit" className="btn-admin-primary">
                    <i className="fas fa-save"></i> সংরক্ষণ করুন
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
