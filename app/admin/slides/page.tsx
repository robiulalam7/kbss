'use client';

import React, { useState } from 'react';
import AdminLayout from '@/components/Admin/AdminLayout';
import { useSchool } from '@/context/SchoolContext';
import { HeroSlide, TickerItem } from '@/types/school';

export default function AdminSlidesPage() {
  const { slides, addSlide, updateSlide, deleteSlide, ticker, addTickerItem, updateTickerItem, deleteTickerItem } =
    useSchool();

  // Slide Modal State
  const [isSlideModalOpen, setIsSlideModalOpen] = useState(false);
  const [editingSlide, setEditingSlide] = useState<HeroSlide | null>(null);

  const [slideForm, setSlideForm] = useState({
    tag: '',
    titlePrefix: '',
    titleHighlight: '',
    desc: '',
    image: '/assets/images/building1.jpg',
    btn1Text: 'ভর্তি আবেদন ২০২৬',
    btn1Link: '#admission',
    btn2Text: 'বিস্তারিত জানুন',
    btn2Link: '#about',
  });

  // Ticker form
  const [newTickerText, setNewTickerText] = useState('');

  const openAddSlideModal = () => {
    setEditingSlide(null);
    setSlideForm({
      tag: 'স্থাপিত: ১৯৪৭ খ্রি. | কুমিল্লা সদর দক্ষিণ',
      titlePrefix: 'জ্ঞানের আলোয় আলোকিত হোক',
      titleHighlight: 'প্রতিটি প্রজন্ম',
      desc: '৭৮ বছরের গৌরবময় ঐতিহ্যে সমৃদ্ধ কালী বাজার মাধ্যমিক বিদ্যালয়।',
      image: '/assets/images/building1.jpg',
      btn1Text: 'ভর্তি আবেদন ২০২৬',
      btn1Link: '#admission',
      btn2Text: 'বিস্তারিত জানুন',
      btn2Link: '#about',
    });
    setIsSlideModalOpen(true);
  };

  const openEditSlideModal = (slide: HeroSlide) => {
    setEditingSlide(slide);
    setSlideForm({
      tag: slide.tag,
      titlePrefix: slide.titlePrefix,
      titleHighlight: slide.titleHighlight,
      desc: slide.desc,
      image: slide.image,
      btn1Text: slide.btn1Text,
      btn1Link: slide.btn1Link,
      btn2Text: slide.btn2Text,
      btn2Link: slide.btn2Link,
    });
    setIsSlideModalOpen(true);
  };

  const handleSlideSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!slideForm.titlePrefix) return;

    if (editingSlide) {
      updateSlide(editingSlide.id, slideForm);
    } else {
      addSlide(slideForm);
    }
    setIsSlideModalOpen(false);
  };

  const handleAddTicker = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTickerText.trim()) return;
    addTickerItem(newTickerText.trim());
    setNewTickerText('');
  };

  return (
    <AdminLayout
      title="স্লাইডার ও জরুরি নোটিশ টিকার"
      subtitle="হোমপেজের ব্যানার স্লাইডার এবং স্ক্রলিং জরুরি নোটিশ নিয়ন্ত্রণ করুন"
    >
      {/* 1. HERO SLIDER MANAGEMENT */}
      <div className="admin-card">
        <div className="admin-card-header">
          <div className="admin-card-title">
            <i className="fas fa-images" style={{ color: '#ea2027' }}></i> হোমপেজ হিরো ব্যানার স্লাইডার
          </div>
          <button type="button" className="btn-admin-primary" onClick={openAddSlideModal}>
            <i className="fas fa-plus"></i> নতুন স্লাইড যোগ করুন
          </button>
        </div>

        <div className="admin-card-body">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
            {slides.map((slide, idx) => (
              <div
                key={slide.id}
                style={{
                  border: '1px solid #e2e8f0',
                  borderRadius: '10px',
                  overflow: 'hidden',
                  background: '#ffffff',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                }}
              >
                <div style={{ position: 'relative', height: '160px' }}>
                  <img src={slide.image} alt={slide.titlePrefix} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  <span
                    style={{
                      position: 'absolute',
                      top: '10px',
                      left: '10px',
                      background: 'rgba(0,0,0,0.7)',
                      color: '#fff',
                      fontSize: '0.74rem',
                      padding: '2px 8px',
                      borderRadius: '4px',
                    }}
                  >
                    স্লাইড #{idx + 1}
                  </span>
                </div>
                <div style={{ padding: '16px' }}>
                  <span style={{ fontSize: '0.74rem', color: '#ea2027', fontWeight: 600 }}>{slide.tag}</span>
                  <h4 style={{ margin: '6px 0', fontSize: '1rem', color: '#0f172a' }}>
                    {slide.titlePrefix} <span style={{ color: '#ea2027' }}>{slide.titleHighlight}</span>
                  </h4>
                  <p style={{ fontSize: '0.8rem', color: '#64748b', margin: '4px 0 12px 0' }}>{slide.desc}</p>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                    <button
                      type="button"
                      className="btn-action-icon btn-action-edit"
                      onClick={() => openEditSlideModal(slide)}
                      title="সম্পাদনা"
                    >
                      <i className="fas fa-edit"></i>
                    </button>
                    <button
                      type="button"
                      className="btn-action-icon btn-action-delete"
                      onClick={() => {
                        if (confirm('আপনি কি এই স্লাইডটি মুছে ফেলতে চান?')) {
                          deleteSlide(slide.id);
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

      {/* 2. TICKER MANAGEMENT */}
      <div className="admin-card">
        <div className="admin-card-header">
          <div className="admin-card-title">
            <i className="fas fa-bullhorn" style={{ color: '#ffc000' }}></i> স্ক্রলিং জরুরি নোটিশ (Marquee Ticker)
          </div>
        </div>
        <div className="admin-card-body">
          {/* Add Ticker Form */}
          <form onSubmit={handleAddTicker} style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
            <input
              type="text"
              className="form-control"
              placeholder="নতুন জরুরি ঘোষণার টেক্সট লিখুন..."
              value={newTickerText}
              onChange={(e) => setNewTickerText(e.target.value)}
              required
            />
            <button type="submit" className="btn-admin-primary" style={{ flexShrink: 0 }}>
              <i className="fas fa-plus"></i> যোগ করুন
            </button>
          </form>

          {/* Ticker List Table */}
          <div className="admin-table-responsive">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>ঘোষণা টেক্সট</th>
                  <th>স্ট্যাটাস</th>
                  <th style={{ width: '100px', textAlign: 'center' }}>অ্যাকশন</th>
                </tr>
              </thead>
              <tbody>
                {ticker.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <i className="fas fa-star" style={{ color: '#ffc000', marginRight: '8px' }}></i>
                      <span style={{ fontWeight: 500 }}>{item.text}</span>
                    </td>
                    <td>
                      <button
                        type="button"
                        onClick={() => updateTickerItem(item.id, { active: !item.active })}
                        className={`admin-badge ${item.active ? 'admin-badge-success' : 'admin-badge-neutral'}`}
                        style={{ border: 'none', cursor: 'pointer' }}
                      >
                        {item.active ? 'সক্রিয় (Active)' : 'নিষ্ক্রিয়'}
                      </button>
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <button
                        type="button"
                        onClick={() => deleteTickerItem(item.id)}
                        className="btn-action-icon btn-action-delete"
                        title="মুছুন"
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
      </div>

      {/* Add / Edit Slide Modal */}
      {isSlideModalOpen && (
        <div className="admin-modal-backdrop" onClick={() => setIsSlideModalOpen(false)}>
          <div className="admin-modal-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '650px' }}>
            <div className="admin-card-header">
              <div className="admin-card-title">
                <i className="fas fa-images"></i> {editingSlide ? 'স্লাইড সম্পাদন' : 'নতুন স্লাইড তৈরি'}
              </div>
              <button
                type="button"
                className="btn-action-icon"
                onClick={() => setIsSlideModalOpen(false)}
                style={{ border: 'none' }}
              >
                &times;
              </button>
            </div>
            <div className="admin-card-body">
              <form onSubmit={handleSlideSubmit}>
                <div style={{ marginBottom: '14px' }}>
                  <label className="form-label">স্লাইড টপ ট্যাগ / ব্যাজ</label>
                  <input
                    type="text"
                    className="form-control"
                    value={slideForm.tag}
                    onChange={(e) => setSlideForm({ ...slideForm, tag: e.target.value })}
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">
                      শিরোনামের প্রথম অংশ <span style={{ color: 'red' }}>*</span>
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      value={slideForm.titlePrefix}
                      onChange={(e) => setSlideForm({ ...slideForm, titlePrefix: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">
                      হাইলাইটেড লাল টেক্সট <span style={{ color: 'red' }}>*</span>
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      value={slideForm.titleHighlight}
                      onChange={(e) => setSlideForm({ ...slideForm, titleHighlight: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div style={{ marginBottom: '14px' }}>
                  <label className="form-label">স্লাইড ছবির লিঙ্ক বা পাথ</label>
                  <input
                    type="text"
                    className="form-control"
                    value={slideForm.image}
                    onChange={(e) => setSlideForm({ ...slideForm, image: e.target.value })}
                    required
                  />
                  <div style={{ display: 'flex', gap: '6px', marginTop: '6px', flexWrap: 'wrap' }}>
                    <span style={{ fontSize: '0.74rem', color: '#64748b' }}>প্রিসেট ছবি:</span>
                    <button
                      type="button"
                      className="btn-admin-outline"
                      style={{ padding: '2px 8px', fontSize: '0.72rem' }}
                      onClick={() => setSlideForm({ ...slideForm, image: '/assets/images/building1.jpg' })}
                    >
                      প্রধান ভবন
                    </button>
                    <button
                      type="button"
                      className="btn-admin-outline"
                      style={{ padding: '2px 8px', fontSize: '0.72rem' }}
                      onClick={() => setSlideForm({ ...slideForm, image: '/assets/images/gate.jpg' })}
                    >
                      প্রবেশ তোরণ
                    </button>
                    <button
                      type="button"
                      className="btn-admin-outline"
                      style={{ padding: '2px 8px', fontSize: '0.72rem' }}
                      onClick={() => setSlideForm({ ...slideForm, image: '/assets/images/building2.jpg' })}
                    >
                      ২য় ভবন ও মাঠ
                    </button>
                    <button
                      type="button"
                      className="btn-admin-outline"
                      style={{ padding: '2px 8px', fontSize: '0.72rem' }}
                      onClick={() => setSlideForm({ ...slideForm, image: '/assets/images/hero-lab.jpg' })}
                    >
                      ডিজিটাল ল্যাব
                    </button>
                  </div>
                </div>

                <div style={{ marginBottom: '14px' }}>
                  <label className="form-label">সংক্ষিপ্ত বিবরণ</label>
                  <textarea
                    className="form-control"
                    rows={3}
                    value={slideForm.desc}
                    onChange={(e) => setSlideForm({ ...slideForm, desc: e.target.value })}
                  ></textarea>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">বাটন ১ টেক্সট</label>
                    <input
                      type="text"
                      className="form-control"
                      value={slideForm.btn1Text}
                      onChange={(e) => setSlideForm({ ...slideForm, btn1Text: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">বাটন ১ লিঙ্ক</label>
                    <input
                      type="text"
                      className="form-control"
                      value={slideForm.btn1Link}
                      onChange={(e) => setSlideForm({ ...slideForm, btn1Link: e.target.value })}
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                  <button type="button" className="btn-admin-outline" onClick={() => setIsSlideModalOpen(false)}>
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
