'use client';

import React, { useState, useRef } from 'react';
import AdminLayout from '@/components/Admin/AdminLayout';
import { useSchool } from '@/context/SchoolContext';
import { GalleryItem } from '@/types/school';
import { compressImage, formatKB } from '@/lib/imageUtils';
import { createClient } from '@/lib/supabase/client';
import { extractYouTubeId, getYouTubeThumbnail } from '@/lib/mediaUtils';

const STORAGE_BUCKET = 'kbss-media';
const MAX_VIDEO_BYTES = 50 * 1024 * 1024; // 50 MB

export default function AdminGalleryPage() {
  const { gallery, addGalleryItem, updateGalleryItem, deleteGalleryItem } = useSchool();
  const [filter, setFilter] = useState<'all' | 'campus' | 'lab' | 'sports' | 'video'>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<GalleryItem | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const [uploadStats, setUploadStats] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [showUrlInput, setShowUrlInput] = useState(false);

  const [form, setForm] = useState({
    title: '',
    caption: '',
    category: 'campus' as GalleryItem['category'],
    mediaType: 'image' as 'image' | 'video',
    image: '',
  });

  const openModal = (initialType: 'image' | 'video' = 'image') => {
    setEditingItem(null);
    setUploadStats(null);
    setUploadError(null);
    setShowUrlInput(false);
    setForm({
      title: '',
      caption: '',
      category: 'campus',
      mediaType: initialType,
      image: initialType === 'image' ? '/assets/images/building1.jpg' : '',
    });
    setIsModalOpen(true);
  };

  const openEditModal = (item: GalleryItem) => {
    setEditingItem(item);
    setUploadStats(null);
    setUploadError(null);
    setShowUrlInput(false);
    setForm({
      title: item.title,
      caption: item.caption || '',
      category: item.category,
      mediaType: item.mediaType === 'video' ? 'video' : 'image',
      image: item.image,
    });
    setIsModalOpen(true);
  };

  const handleUploadToSupabase = async (file: File) => {
    setUploadError(null);
    setUploadStats(null);

    const supabase = createClient();

    if (form.mediaType === 'image') {
      if (!file.type.startsWith('image/')) {
        setUploadError('অনুগ্রহ করে শুধুমাত্র ছবি ফাইল (JPG, PNG, WebP, GIF) নির্বাচন করুন।');
        return;
      }

      setIsUploading(true);
      try {
        const compressed = await compressImage(file, {
          maxWidth: 1280,
          maxHeight: 960,
          quality: 0.85,
        });

        const blobRes = await fetch(compressed.dataUrl);
        const blob = await blobRes.blob();
        const baseName = file.name.replace(/\.[^/.]+$/, '').replace(/[^a-zA-Z0-9_-]/g, '_') || 'photo';
        const fileName = `gallery_${Date.now()}_${baseName}.jpg`;

        // Direct upload to Supabase Storage (bypasses Vercel 4.5 MB limit)
        const { error: uploadErr } = await supabase.storage
          .from(STORAGE_BUCKET)
          .upload(fileName, blob, { contentType: 'image/jpeg', upsert: false });

        if (uploadErr) {
          setUploadError(`ছবি আপলোড ব্যর্থ হয়েছে: ${uploadErr.message}`);
          return;
        }

        const { data: urlData } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(fileName);
        setForm((prev) => ({ ...prev, image: urlData.publicUrl, mediaType: 'image' }));
        setUploadStats(
          `ছবি আপলোড সফল! আসল: ${formatKB(compressed.originalSizeKB)} → অপ্টিমাইজড: ${formatKB(compressed.compressedSizeKB)}`
        );
      } catch (err: any) {
        setUploadError(err?.message || 'ছবি প্রসেস বা আপলোড করতে সমস্যা হয়েছে।');
      } finally {
        setIsUploading(false);
      }
      return;
    }

    // Video upload mode (MP4, WebM, MOV, OGG up to 50 MB directly to Supabase Storage)
    if (!file.type.startsWith('video/')) {
      setUploadError('অনুগ্রহ করে শুধুমাত্র ভিডিও ফাইল (MP4, WebM, MOV, OGG) নির্বাচন করুন।');
      return;
    }

    if (file.size > MAX_VIDEO_BYTES) {
      setUploadError('ভিডিও ফাইলের আকার সর্বোচ্চ ৫০ MB হতে পারবে। বড় ভিডিওর জন্য YouTube লিঙ্ক ব্যবহার করুন।');
      return;
    }

    setIsUploading(true);
    try {
      const extMatch = file.name.match(/\.(mp4|webm|mov|ogg)$/i);
      const ext = extMatch ? extMatch[0].toLowerCase() : '.mp4';
      const baseName = file.name.replace(/\.[^/.]+$/, '').replace(/[^a-zA-Z0-9_-]/g, '_') || 'video';
      const fileName = `video_${Date.now()}_${baseName}${ext}`;

      const { error: uploadErr } = await supabase.storage
        .from(STORAGE_BUCKET)
        .upload(fileName, file, {
          contentType: file.type || 'video/mp4',
          upsert: false,
        });

      if (uploadErr) {
        setUploadError(`ভিডিও আপলোড ব্যর্থ হয়েছে: ${uploadErr.message}`);
        return;
      }

      const { data: urlData } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(fileName);
      setForm((prev) => ({ ...prev, image: urlData.publicUrl, mediaType: 'video' }));
      setUploadStats(`ভিডিও সফলভাবে Supabase-এ আপলোড হয়েছে! (${formatKB(file.size / 1024)})`);
    } catch (err: any) {
      setUploadError(err?.message || 'ভিডিও আপলোড করতে সমস্যা হয়েছে।');
    } finally {
      setIsUploading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleUploadToSupabase(file);
    }
    e.target.value = '';
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      handleUploadToSupabase(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.image.trim() || isUploading) return;
    const payload = {
      title: form.title.trim(),
      caption: form.caption.trim(),
      category: form.category,
      mediaType: form.mediaType,
      image: form.image.trim(),
    };
    if (editingItem) {
      updateGalleryItem(editingItem.id, payload);
    } else {
      addGalleryItem(payload);
    }
    setEditingItem(null);
    setIsModalOpen(false);
  };

  const filtered = gallery.filter((item) => {
    if (filter === 'all') return true;
    if (filter === 'video') return item.mediaType === 'video';
    return item.category === filter;
  });

  const renderThumbnail = (item: GalleryItem) => {
    if (item.mediaType === 'video') {
      const ytThumb = getYouTubeThumbnail(item.image);
      if (ytThumb) {
        return (
          <img
            src={ytThumb}
            alt={item.title}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        );
      }
      return (
        <video
          src={item.image}
          muted
          preload="metadata"
          style={{ width: '100%', height: '100%', objectFit: 'cover', background: '#0f172a' }}
        />
      );
    }
    return (
      <img
        src={item.image}
        alt={item.title}
        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
      />
    );
  };

  return (
    <AdminLayout
      title="ক্যাম্পাস ফটো ও ভিডিও গ্যালারি"
      subtitle="ডিভাইস থেকে সরাসরি ছবি ও ভিডিও আপলোড করে ওয়েবসাইটের চিত্রশালা পরিচালনা করুন"
    >
      <div className="admin-card">
        <div className="admin-card-header">
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
            <button type="button" className="btn-admin-primary" onClick={() => openModal('image')}>
              <i className="fas fa-camera"></i> ছবি যুক্ত করুন
            </button>
            <button
              type="button"
              className="btn-admin-primary"
              onClick={() => openModal('video')}
              style={{ background: '#0284c7', borderColor: '#0284c7' }}
            >
              <i className="fas fa-video"></i> ভিডিও যুক্ত করুন
            </button>
            <select
              className="form-control"
              value={filter}
              onChange={(e) => setFilter(e.target.value as any)}
              style={{ width: '170px', fontSize: '0.84rem' }}
            >
              <option value="all">সকল মিডিয়া</option>
              <option value="video">শুধু ভিডিও</option>
              <option value="campus">ক্যাম্পাস ভবন</option>
              <option value="lab">ডিজিটাল ল্যাব</option>
              <option value="sports">খেলাধুলা ও সংস্কৃতি</option>
            </select>
          </div>
          <span style={{ fontSize: '0.85rem', color: '#64748b' }}>
            মোট আইটেম: <strong>{filtered.length}</strong>টি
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
                <div style={{ height: '170px', position: 'relative', background: '#0f172a' }}>
                  {renderThumbnail(item)}
                  <span
                    style={{
                      position: 'absolute',
                      top: '10px',
                      left: '10px',
                      background: 'rgba(0,0,0,0.68)',
                      color: '#fff',
                      fontSize: '0.72rem',
                      padding: '2px 8px',
                      borderRadius: '4px',
                    }}
                  >
                    {item.category === 'campus' ? 'ক্যাম্পাস' : item.category === 'lab' ? 'ল্যাব' : 'খেলাধুলা'}
                  </span>
                  {item.mediaType === 'video' && (
                    <span
                      style={{
                        position: 'absolute',
                        top: '10px',
                        right: '10px',
                        background: '#ea2027',
                        color: '#fff',
                        fontSize: '0.7rem',
                        fontWeight: 700,
                        padding: '2px 8px',
                        borderRadius: '4px',
                      }}
                    >
                      <i className="fas fa-play" style={{ marginRight: '4px' }}></i>
                      VIDEO
                    </span>
                  )}
                </div>
                <div style={{ padding: '14px' }}>
                  <h4 style={{ margin: '0 0 4px 0', fontSize: '0.95rem', color: '#0f172a' }}>{item.title}</h4>
                  <p style={{ margin: '0 0 12px 0', fontSize: '0.8rem', color: '#64748b' }}>{item.caption}</p>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                    <button
                      type="button"
                      className="btn-action-icon btn-action-edit"
                      onClick={() => openEditModal(item)}
                      title="শিরোনাম ও ক্যাপশন সম্পাদনা করুন"
                    >
                      <i className="fas fa-edit"></i>
                    </button>
                    <button
                      type="button"
                      className="btn-action-icon btn-action-delete"
                      onClick={() => {
                        if (confirm(`আপনি কি এই ${item.mediaType === 'video' ? 'ভিডিওটি' : 'ছবিটি'} মুছে ফেলতে চান?`)) {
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

      {/* Add Photo / Video Modal */}
      {isModalOpen && (
        <div className="admin-modal-backdrop" onClick={() => setIsModalOpen(false)}>
          <div className="admin-modal-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '600px' }}>
            <div className="admin-card-header">
              <div className="admin-card-title">
                <i className={editingItem ? 'fas fa-edit' : form.mediaType === 'video' ? 'fas fa-video' : 'fas fa-camera'} style={{ color: '#ea2027' }}></i>{' '}
                {editingItem
                  ? `${form.mediaType === 'video' ? 'ভিডিও' : 'ছবি'}র তথ্য সম্পাদনা করুন`
                  : form.mediaType === 'video'
                    ? 'গ্যালারিতে ভিডিও যোগ করুন'
                    : 'গ্যালারিতে ছবি যোগ করুন'}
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
              {/* Photo / Video Switcher Tabs */}
              <div style={{ display: 'flex', gap: '8px', marginBottom: '16px', background: '#f1f5f9', padding: '5px', borderRadius: '8px' }}>
                <button
                  type="button"
                  onClick={() => {
                    setForm((prev) => ({
                      ...prev,
                      mediaType: 'image',
                      image: prev.mediaType === 'video' ? '/assets/images/building1.jpg' : prev.image,
                    }));
                    setUploadStats(null);
                    setUploadError(null);
                  }}
                  style={{
                    flex: 1,
                    border: 'none',
                    padding: '8px',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontWeight: 600,
                    fontSize: '0.88rem',
                    background: form.mediaType === 'image' ? '#ea2027' : 'transparent',
                    color: form.mediaType === 'image' ? '#ffffff' : '#475569',
                  }}
                >
                  <i className="fas fa-camera" style={{ marginRight: '6px' }}></i> ছবি (Photo)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setForm((prev) => ({
                      ...prev,
                      mediaType: 'video',
                      image: prev.mediaType === 'image' ? '' : prev.image,
                    }));
                    setUploadStats(null);
                    setUploadError(null);
                  }}
                  style={{
                    flex: 1,
                    border: 'none',
                    padding: '8px',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontWeight: 600,
                    fontSize: '0.88rem',
                    background: form.mediaType === 'video' ? '#0284c7' : 'transparent',
                    color: form.mediaType === 'video' ? '#ffffff' : '#475569',
                  }}
                >
                  <i className="fas fa-video" style={{ marginRight: '6px' }}></i> ভিডিও (Video)
                </button>
              </div>

              <form onSubmit={handleSubmit}>
                {/* Media Upload Dropzone */}
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragOver(true);
                  }}
                  onDragLeave={() => setIsDragOver(false)}
                  onDrop={handleDrop}
                  style={{
                    border: isDragOver ? '2px dashed #ea2027' : '1px solid #cbd5e1',
                    background: isDragOver ? '#fef2f2' : '#f8fafc',
                    borderRadius: '10px',
                    padding: '14px',
                    marginBottom: '16px',
                  }}
                >
                  {/* Preview */}
                  <div
                    style={{
                      position: 'relative',
                      width: '100%',
                      height: '180px',
                      borderRadius: '8px',
                      overflow: 'hidden',
                      background: '#0f172a',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginBottom: '12px',
                    }}
                  >
                    {form.mediaType === 'video' ? (
                      form.image ? (
                        extractYouTubeId(form.image) ? (
                          <img
                            src={getYouTubeThumbnail(form.image) || ''}
                            alt="YouTube preview"
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                          />
                        ) : (
                          <video
                            src={form.image}
                            controls
                            style={{ width: '100%', height: '100%', objectFit: 'contain', background: '#000' }}
                          />
                        )
                      ) : (
                        <div style={{ textAlign: 'center', color: '#94a3b8', fontSize: '0.86rem' }}>
                          <i className="fas fa-film" style={{ fontSize: '2.2rem', marginBottom: '6px' }}></i>
                          <div>ডিভাইস থেকে ভিডিও নির্বাচন করুন বা YouTube লিঙ্ক দিন</div>
                        </div>
                      )
                    ) : (
                      <img
                        src={form.image || '/assets/images/building1.jpg'}
                        alt="Preview"
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    )}

                    {isUploading && (
                      <div
                        style={{
                          position: 'absolute',
                          inset: 0,
                          background: 'rgba(15, 23, 42, 0.72)',
                          color: '#ffffff',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '0.88rem',
                          fontWeight: 600,
                        }}
                      >
                        <i className="fas fa-spinner fa-spin" style={{ fontSize: '1.8rem', marginBottom: '8px' }}></i>
                        {form.mediaType === 'video'
                          ? 'ভিডিও Supabase-এ আপলোড হচ্ছে... (অপেক্ষা করুন)'
                          : 'ছবি অপ্টিমাইজ ও Supabase-এ আপলোড হচ্ছে...'}
                      </div>
                    )}
                  </div>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept={
                      form.mediaType === 'video'
                        ? 'video/mp4,video/webm,video/quicktime,video/ogg'
                        : 'image/png,image/jpeg,image/jpg,image/webp,image/gif'
                    }
                    onChange={handleFileChange}
                    style={{ display: 'none' }}
                  />

                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                    <button
                      type="button"
                      className="btn-admin-primary"
                      disabled={isUploading}
                      onClick={() => fileInputRef.current?.click()}
                      style={{
                        padding: '8px 14px',
                        fontSize: '0.84rem',
                        background: form.mediaType === 'video' ? '#0284c7' : '#ea2027',
                        borderColor: form.mediaType === 'video' ? '#0284c7' : '#ea2027',
                      }}
                    >
                      <i className="fas fa-cloud-upload-alt"></i>{' '}
                      {form.mediaType === 'video'
                        ? 'ডিভাইস থেকে ভিডিও আপলোড করুন (Max 50MB)'
                        : 'ডিভাইস থেকে ছবি আপলোড করুন'}
                    </button>

                    <button
                      type="button"
                      className="btn-admin-outline"
                      onClick={() => setShowUrlInput(!showUrlInput)}
                      style={{ padding: '8px 12px', fontSize: '0.8rem' }}
                    >
                      <i className="fas fa-link"></i>{' '}
                      {showUrlInput
                        ? 'লিঙ্ক লুকান'
                        : form.mediaType === 'video'
                          ? 'YouTube / ভিডিও লিঙ্ক'
                          : 'ছবির URL'}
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

                  {(showUrlInput || (form.mediaType === 'video' && !form.image)) && (
                    <input
                      type="text"
                      className="form-control"
                      placeholder={
                        form.mediaType === 'video'
                          ? 'https://www.youtube.com/watch?v=... বা সরাসরি MP4 লিঙ্ক'
                          : 'https://... বা /assets/images/...'
                      }
                      value={form.image}
                      onChange={(e) => setForm({ ...form, image: e.target.value })}
                      style={{ marginTop: '10px', fontSize: '0.84rem' }}
                      required
                    />
                  )}

                  {form.mediaType === 'image' && (
                    <div style={{ display: 'flex', gap: '6px', marginTop: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
                      <span style={{ fontSize: '0.74rem', color: '#64748b', fontWeight: 600 }}>প্রিসেট:</span>
                      {[
                        { label: 'প্রধান ভবন', path: '/assets/images/building1.jpg' },
                        { label: 'খেলাধুলা', path: '/assets/images/hero-sports.jpg' },
                        { label: 'ল্যাব', path: '/assets/images/hero-lab.jpg' },
                      ].map((p) => (
                        <button
                          key={p.path}
                          type="button"
                          className="btn-admin-outline"
                          style={{ padding: '2px 8px', fontSize: '0.72rem' }}
                          onClick={() => {
                            setForm({ ...form, image: p.path });
                            setUploadStats(null);
                            setUploadError(null);
                          }}
                        >
                          {p.label}
                        </button>
                      ))}
                    </div>
                  )}

                  <div style={{ fontSize: '0.72rem', color: '#64748b', marginTop: '8px' }}>
                    <i className="fas fa-info-circle"></i>{' '}
                    {form.mediaType === 'video'
                      ? 'MP4, WebM, MOV, OGG ফরম্যাটে সরাসরি Supabase-এ আপলোড হবে (Vercel লিমিট সমস্যা হবে না)।'
                      : 'ফাইলটি সরাসরি ড্র্যাগ করেও ছাড়তে পারেন।'}
                  </div>
                </div>

                <div style={{ marginBottom: '14px' }}>
                  <label className="form-label">
                    শিরোনাম <span style={{ color: 'red' }}>*</span>
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder={form.mediaType === 'video' ? 'যেমন: বার্ষিক ক্রীড়া প্রতিযোগিতার ভিডিও' : 'যেমন: বার্ষিক বিজ্ঞান মেলা ২০২৬'}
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

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
                  <button type="button" className="btn-admin-outline" onClick={() => setIsModalOpen(false)}>
                    বাতিল
                  </button>
                  <button
                    type="submit"
                    className="btn-admin-primary"
                    disabled={isUploading || !form.image.trim()}
                    style={{ opacity: isUploading || !form.image.trim() ? 0.6 : 1 }}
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
