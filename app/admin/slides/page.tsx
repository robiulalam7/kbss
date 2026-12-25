'use client';

import React, { useState, useRef } from 'react';
import AdminLayout from '@/components/Admin/AdminLayout';
import { useSchool } from '@/context/SchoolContext';
import { HeroSlide } from '@/types/school';
import { compressImage, formatKB } from '@/lib/imageUtils';

export default function AdminSlidesPage() {
  const { slides, addSlide, updateSlide, deleteSlide, ticker, addTickerItem, updateTickerItem, deleteTickerItem } =
    useSchool();

  // Slide Modal State
  const [isSlideModalOpen, setIsSlideModalOpen] = useState(false);
  const [editingSlide, setEditingSlide] = useState<HeroSlide | null>(null);

  // Banner upload state
  const slideFileInputRef = useRef<HTMLInputElement>(null);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const [uploadStats, setUploadStats] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [showUrlInput, setShowUrlInput] = useState(false);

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
  const [editingTickerId, setEditingTickerId] = useState<string | number | null>(null);
  const [editingTickerText, setEditingTickerText] = useState('');

  const openAddSlideModal = () => {
    setEditingSlide(null);
    setUploadStats(null);
    setUploadError(null);
    setShowUrlInput(false);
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
    setUploadStats(null);
    setUploadError(null);
    setShowUrlInput(false);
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

  const handleBannerFile = async (file: File) => {
    setUploadError(null);
    setUploadStats(null);

    if (!file.type.startsWith('image/')) {
      setUploadError('অনুগ্রহ করে শুধুমাত্র ছবি ফাইল (JPG, PNG, WebP) নির্বাচন করুন।');
      return;
    }

    setIsUploadingImage(true);
    try {
      // Optimize for crisp widescreen hero banner while keeping size lightweight for Supabase/Vercel
      const compressed = await compressImage(file, {
        maxWidth: 1600,
        maxHeight: 900,
        quality: 0.85,
      });

      const blobRes = await fetch(compressed.dataUrl);
      const blob = await blobRes.blob();
      const baseName = file.name.replace(/\.[^/.]+$/, '') || 'slider';
      const uploadFile = new File([blob], `slider_${baseName}.jpg`, { type: 'image/jpeg' });

      const formData = new FormData();
      formData.append('file', uploadFile);

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });
      const json = await res.json().catch(() => null);

      if (!res.ok || !json?.success || !json?.url) {
        setUploadError(json?.error || 'Supabase Storage-এ ছবি আপলোড ব্যর্থ হয়েছে।');
        return;
      }

      setSlideForm((prev) => ({ ...prev, image: json.url }));
      setUploadStats(
        `আপলোড সফল! আসল: ${formatKB(compressed.originalSizeKB)} → অপ্টিমাইজড: ${formatKB(compressed.compressedSizeKB)}`
      );
    } catch (err: any) {
      setUploadError(err?.message || 'ছবি প্রসেস বা আপলোড করতে সমস্যা হয়েছে।');
    } finally {
      setIsUploadingImage(false);
    }
  };

  const handleSlideFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleBannerFile(file);
    }
    e.target.value = '';
  };

  const handleSlideDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      handleBannerFile(file);
    }
  };

  const handleSlideSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!slideForm.titlePrefix || isUploadingImage) return;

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

  const startEditTicker = (id: string | number, currentText: string) => {
    setEditingTickerId(id);
    setEditingTickerText(currentText);
  };

  const cancelEditTicker = () => {
    setEditingTickerId(null);
    setEditingTickerText('');
  };

  const saveEditTicker = (id: string | number) => {
    const trimmed = editingTickerText.trim();
    if (!trimmed) return;
    updateTickerItem(id, { text: trimmed });
    setEditingTickerId(null);
    setEditingTickerText('');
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
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))', gap: '20px' }}>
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
                  <th style={{ width: '140px' }}>স্ট্যাটাস</th>
                  <th style={{ width: '130px', textAlign: 'center' }}>অ্যাকশন</th>
                </tr>
              </thead>
              <tbody>
                {ticker.map((item) => {
                  const isEditing = editingTickerId === item.id;
                  return (
                    <tr key={item.id}>
                      <td>
                        {isEditing ? (
                          <input
                            type="text"
                            className="form-control"
                            value={editingTickerText}
                            onChange={(e) => setEditingTickerText(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                saveEditTicker(item.id);
                              } else if (e.key === 'Escape') {
                                cancelEditTicker();
                              }
                            }}
                            autoFocus
                            style={{ fontSize: '0.88rem', padding: '6px 10px' }}
                          />
                        ) : (
                          <>
                            <i className="fas fa-star" style={{ color: '#ffc000', marginRight: '8px' }}></i>
                            <span style={{ fontWeight: 500 }}>{item.text}</span>
                          </>
                        )}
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
                        <div style={{ display: 'flex', gap: '6px', justifyContent: 'center' }}>
                          {isEditing ? (
                            <>
                              <button
                                type="button"
                                onClick={() => saveEditTicker(item.id)}
                                className="btn-action-icon btn-action-edit"
                                style={{ background: '#dcfce7', color: '#15803d', borderColor: '#86efac' }}
                                title="সংরক্ষণ করুন"
                              >
                                <i className="fas fa-check"></i>
                              </button>
                              <button
                                type="button"
                                onClick={cancelEditTicker}
                                className="btn-action-icon"
                                title="বাতিল করুন"
                              >
                                <i className="fas fa-times"></i>
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                type="button"
                                onClick={() => startEditTicker(item.id, item.text)}
                                className="btn-action-icon btn-action-edit"
                                title="সম্পাদনা করুন"
                              >
                                <i className="fas fa-edit"></i>
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  if (confirm('আপনি কি এই জরুরি নোটিশটি মুছে ফেলতে চান?')) {
                                    deleteTickerItem(item.id);
                                  }
                                }}
                                className="btn-action-icon btn-action-delete"
                                title="মুছুন"
                              >
                                <i className="fas fa-trash-alt"></i>
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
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

                {/* Slider Banner Upload from Device (drag & drop + Supabase Storage) */}
                <div style={{ marginBottom: '16px' }}>
                  <label className="form-label" style={{ fontWeight: 600 }}>
                    <i className="fas fa-image" style={{ color: '#ea2027', marginRight: '6px' }}></i>
                    স্লাইডার ব্যানার ছবি (ডিভাইস থেকে আপলোড করুন) <span style={{ color: 'red' }}>*</span>
                  </label>

                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDragOver(true);
                    }}
                    onDragLeave={() => setIsDragOver(false)}
                    onDrop={handleSlideDrop}
                    style={{
                      border: isDragOver ? '2px dashed #ea2027' : '1px solid #cbd5e1',
                      background: isDragOver ? '#fef2f2' : '#f8fafc',
                      borderRadius: '10px',
                      padding: '12px',
                      transition: 'all 0.2s ease',
                    }}
                  >
                    {/* Live wide banner preview */}
                    <div
                      style={{
                        position: 'relative',
                        width: '100%',
                        height: '150px',
                        borderRadius: '8px',
                        overflow: 'hidden',
                        marginBottom: '12px',
                        background: '#e2e8f0',
                        border: '1px solid #e2e8f0',
                      }}
                    >
                      <img
                        src={slideForm.image || '/assets/images/building1.jpg'}
                        alt="Slider preview"
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).src = '/assets/images/building1.jpg';
                        }}
                        style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                      />
                      {isUploadingImage && (
                        <div
                          style={{
                            position: 'absolute',
                            inset: 0,
                            background: 'rgba(15, 23, 42, 0.65)',
                            color: '#ffffff',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '0.85rem',
                            fontWeight: 600,
                          }}
                        >
                          <i className="fas fa-spinner fa-spin" style={{ fontSize: '1.6rem', marginBottom: '6px' }}></i>
                          ছবি অপ্টিমাইজ ও Supabase-এ আপলোড হচ্ছে...
                        </div>
                      )}
                    </div>

                    <input
                      ref={slideFileInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/jpg,image/webp"
                      onChange={handleSlideFileChange}
                      style={{ display: 'none' }}
                    />

                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                      <button
                        type="button"
                        className="btn-admin-primary"
                        disabled={isUploadingImage}
                        onClick={() => slideFileInputRef.current?.click()}
                        style={{ padding: '7px 14px', fontSize: '0.84rem' }}
                      >
                        <i className="fas fa-cloud-upload-alt"></i> ডিভাইস থেকে ছবি আপলোড করুন
                      </button>

                      <button
                        type="button"
                        className="btn-admin-outline"
                        onClick={() => setShowUrlInput(!showUrlInput)}
                        style={{ padding: '7px 12px', fontSize: '0.8rem' }}
                      >
                        <i className="fas fa-link"></i> {showUrlInput ? 'লিঙ্ক লুকান' : 'ছবির URL দিন'}
                      </button>
                    </div>

                    {uploadStats && (
                      <div
                        style={{
                          marginTop: '10px',
                          background: '#dcfce7',
                          color: '#15803d',
                          padding: '6px 10px',
                          borderRadius: '6px',
                          fontSize: '0.78rem',
                          fontWeight: 600,
                        }}
                      >
                        <i className="fas fa-check-circle" style={{ marginRight: '5px' }}></i>
                        {uploadStats}
                      </div>
                    )}

                    {uploadError && (
                      <div
                        style={{
                          marginTop: '10px',
                          background: '#fee2e2',
                          color: '#b91c1c',
                          padding: '6px 10px',
                          borderRadius: '6px',
                          fontSize: '0.78rem',
                          fontWeight: 600,
                        }}
                      >
                        <i className="fas fa-exclamation-circle" style={{ marginRight: '5px' }}></i>
                        {uploadError}
                      </div>
                    )}

                    {showUrlInput && (
                      <input
                        type="text"
                        className="form-control"
                        placeholder="https://... বা /assets/images/..."
                        value={slideForm.image}
                        onChange={(e) => setSlideForm({ ...slideForm, image: e.target.value })}
                        style={{ marginTop: '10px', fontSize: '0.84rem' }}
                        required
                      />
                    )}

                    <div style={{ display: 'flex', gap: '6px', marginTop: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
                      <span style={{ fontSize: '0.74rem', color: '#64748b', fontWeight: 600 }}>প্রিসেট ছবি:</span>
                      {[
                        { label: 'প্রধান ভবন', path: '/assets/images/building1.jpg' },
                        { label: 'প্রবেশ তোরণ', path: '/assets/images/gate.jpg' },
                        { label: '২য় ভবন ও মাঠ', path: '/assets/images/building2.jpg' },
                        { label: 'ডিজিটাল ল্যাব', path: '/assets/images/hero-lab.jpg' },
                      ].map((preset) => (
                        <button
                          key={preset.path}
                          type="button"
                          className="btn-admin-outline"
                          style={{
                            padding: '2px 8px',
                            fontSize: '0.72rem',
                            background: slideForm.image === preset.path ? '#fee2e2' : '#ffffff',
                            borderColor: slideForm.image === preset.path ? '#ea2027' : '#cbd5e1',
                            color: slideForm.image === preset.path ? '#ea2027' : '#334155',
                          }}
                          onClick={() => {
                            setSlideForm({ ...slideForm, image: preset.path });
                            setUploadStats(null);
                            setUploadError(null);
                          }}
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>

                    <div style={{ fontSize: '0.72rem', color: '#64748b', marginTop: '6px' }}>
                      <i className="fas fa-info-circle"></i> ছবিটি এখানে ড্র্যাগ করেও ছাড়তে পারেন। ওয়াইডস্ক্রিন (১৬:৯) ছবি সবচেয়ে ভালো দেখাবে।
                    </div>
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
                  <button
                    type="submit"
                    className="btn-admin-primary"
                    disabled={isUploadingImage}
                    style={{ opacity: isUploadingImage ? 0.65 : 1 }}
                  >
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
