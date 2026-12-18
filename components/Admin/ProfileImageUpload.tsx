'use client';

import React, { useState, useRef } from 'react';
import { compressImage, formatKB, CompressionResult } from '@/lib/imageUtils';

export interface PresetImage {
  label: string;
  path: string;
}

interface ProfileImageUploadProps {
  label?: string;
  currentImage: string;
  onImageChange: (image: string) => void;
  defaultPresetImage?: string;
  presets?: PresetImage[];
  aspectRatio?: 'portrait' | 'square';
  helpText?: string;
}

const DEFAULT_PRESETS: PresetImage[] = [
  { label: 'প্রধান শিক্ষক', path: '/assets/images/headmaster.jpg' },
  { label: 'সহকারী প্র.', path: '/assets/images/asst_headmaster.jpg' },
  { label: 'শিক্ষিকা', path: '/assets/images/senior_teacher.jpg' },
  { label: 'সভাপতি', path: '/assets/images/chairman.jpg' },
  { label: 'সিনিয়র শিক্ষক', path: '/assets/images/fazlur-rahman.jpg' },
  { label: 'সহকারী শিক্ষক', path: '/assets/images/khair.jpg' },
  { label: 'কর্মকর্তা / স্টাফ', path: '/assets/images/salam.jpg' },
  { label: 'আইসিটি শিক্ষক', path: '/assets/images/robiul_alam.jpg' },
];

export default function ProfileImageUpload({
  label = 'প্রোফাইল ছবি',
  currentImage,
  onImageChange,
  defaultPresetImage = '/assets/images/headmaster.jpg',
  presets = DEFAULT_PRESETS,
  aspectRatio = 'portrait',
  helpText,
}: ProfileImageUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isCompressing, setIsCompressing] = useState(false);
  const [compressionStats, setCompressionStats] = useState<CompressionResult | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);

  const processFile = async (file: File) => {
    setErrorMessage(null);
    setIsCompressing(true);
    setCompressionStats(null);

    try {
      // Compress device image to lightweight, web-optimized format (<35KB)
      const result = await compressImage(file, {
        maxWidth: 480,
        maxHeight: 580,
        quality: 0.82,
      });

      // Upload the compressed image to Supabase Storage via /api/upload
      let finalUrl = result.dataUrl;
      let uploadedToSupabase = false;
      try {
        const blobRes = await fetch(result.dataUrl);
        const compressedBlob = await blobRes.blob();
        const baseName = file.name.replace(/\.[^/.]+$/, '') || 'profile';
        const uploadFile = new File([compressedBlob], `${baseName}.jpg`, {
          type: 'image/jpeg',
        });

        const formData = new FormData();
        formData.append('file', uploadFile);
        const res = await fetch('/api/upload', {
          method: 'POST',
          body: formData,
        });
        if (res.ok) {
          const data = await res.json();
          if (data.success && data.url) {
            finalUrl = data.url;
            uploadedToSupabase = data.storage === 'supabase';
          }
        }
      } catch (err) {
        // Fallback to compressed data URL
      }

      onImageChange(finalUrl);
      setCompressionStats(result);
      if (!uploadedToSupabase) {
        setErrorMessage(
          'Supabase Storage-এ আপলোড হয়নি। অনুগ্রহ করে /admin/login থেকে অ্যাডমিন অ্যাকাউন্টে লগইন করুন।'
        );
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'ছবি প্রসেস করতে ব্যর্থ হয়েছে।');
    } finally {
      setIsCompressing(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
    // Reset input value so same file can be selected again
    e.target.value = '';
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      processFile(file);
    }
  };

  const isPortrait = aspectRatio === 'portrait';
  const imgWidth = isPortrait ? '96px' : '96px';
  const imgHeight = isPortrait ? '118px' : '96px';

  return (
    <div className="profile-upload-container" style={{ marginBottom: '20px' }}>
      {label && (
        <label className="form-label" style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px' }}>
          <i className="fas fa-camera" style={{ color: '#ea2027' }}></i> {label}
        </label>
      )}

      <div
        className={`profile-upload-box ${isDragOver ? 'drag-over' : ''}`}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragOver(true);
        }}
        onDragLeave={() => setIsDragOver(false)}
        onDrop={handleDrop}
        style={{
          display: 'flex',
          gap: '20px',
          alignItems: 'center',
          background: isDragOver ? '#fef2f2' : '#f8fafc',
          border: isDragOver ? '2px dashed #ea2027' : '1px solid #e2e8f0',
          borderRadius: '12px',
          padding: '16px 20px',
          transition: 'all 0.2s ease',
        }}
      >
        {/* Profile Image Preview */}
        <div style={{ position: 'relative', flexShrink: 0 }}>
          <img
            src={currentImage || defaultPresetImage}
            alt="Profile Preview"
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).src = defaultPresetImage;
            }}
            style={{
              width: imgWidth,
              height: imgHeight,
              objectFit: 'cover',
              borderRadius: '10px',
              border: '3px solid #ffc000',
              boxShadow: '0 4px 10px rgba(0, 0, 0, 0.08)',
              background: '#ffffff',
              display: 'block',
            }}
          />
          {isCompressing && (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background: 'rgba(0, 0, 0, 0.55)',
                borderRadius: '10px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#fff',
                fontSize: '0.75rem',
              }}
            >
              <i className="fas fa-spinner fa-spin" style={{ fontSize: '1.4rem', marginBottom: '4px' }}></i>
              <span>প্রসেসিং...</span>
            </div>
          )}
        </div>

        {/* Action Controls & Info */}
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center', marginBottom: '10px' }}>
            {/* Hidden File Input */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png, image/jpeg, image/jpg, image/webp"
              onChange={handleFileChange}
              style={{ display: 'none' }}
            />

            {/* Upload Button */}
            <button
              type="button"
              className="btn-admin-primary"
              onClick={() => fileInputRef.current?.click()}
              disabled={isCompressing}
              style={{ padding: '8px 16px', fontSize: '0.86rem' }}
            >
              <i className="fas fa-cloud-upload-alt"></i> ডিভাইস থেকে ছবি আপলোড করুন
            </button>

            {/* Reset to Default */}
            <button
              type="button"
              className="btn-admin-outline"
              onClick={() => {
                onImageChange(defaultPresetImage);
                setCompressionStats(null);
                setErrorMessage(null);
              }}
              style={{ padding: '8px 14px', fontSize: '0.82rem' }}
            >
              <i className="fas fa-undo"></i> ডিফল্ট ছবি
            </button>

            {/* Toggle URL Input */}
            <button
              type="button"
              className="btn-admin-outline"
              onClick={() => setShowUrlInput(!showUrlInput)}
              style={{ padding: '8px 12px', fontSize: '0.82rem', color: '#64748b' }}
              title="ছবির লিঙ্ক (URL) দিতে ক্লিক করুন"
            >
              <i className="fas fa-link"></i> {showUrlInput ? 'লিঙ্ক লুকান' : 'ওয়েব লিঙ্ক'}
            </button>
          </div>

          {/* Compression success badge */}
          {compressionStats && (
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                background: '#dcfce7',
                color: '#15803d',
                padding: '4px 12px',
                borderRadius: '6px',
                fontSize: '0.78rem',
                fontWeight: 600,
                marginBottom: '10px',
              }}
            >
              <i className="fas fa-check-circle"></i>
              <span>
                ডিভাইস থেকে সফলভাবে সংরক্ষিত! আসল: {formatKB(compressionStats.originalSizeKB)} ➔ অপ্টিমাইজড:{' '}
                {formatKB(compressionStats.compressedSizeKB)}
              </span>
            </div>
          )}

          {/* Error notice */}
          {errorMessage && (
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                background: '#fee2e2',
                color: '#b91c1c',
                padding: '4px 12px',
                borderRadius: '6px',
                fontSize: '0.78rem',
                marginBottom: '10px',
              }}
            >
              <i className="fas fa-exclamation-circle"></i> {errorMessage}
            </div>
          )}

          {/* Collapsible URL Input */}
          {showUrlInput && (
            <div style={{ marginBottom: '10px' }}>
              <input
                type="text"
                className="form-control"
                placeholder="https://... বা /assets/images/..."
                value={currentImage}
                onChange={(e) => onImageChange(e.target.value)}
                style={{ fontSize: '0.85rem', padding: '6px 12px' }}
              />
            </div>
          )}

          {/* Quick Presets */}
          {presets && presets.length > 0 && (
            <div style={{ marginTop: '8px' }}>
              <div style={{ fontSize: '0.74rem', color: '#64748b', fontWeight: 600, marginBottom: '6px' }}>
                প্রিসেট ছবি থেকে বেছে নিন:
              </div>
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                {presets.map((preset, idx) => (
                  <button
                    key={idx}
                    type="button"
                    className="btn-admin-outline"
                    onClick={() => {
                      onImageChange(preset.path);
                      setCompressionStats(null);
                      setErrorMessage(null);
                    }}
                    style={{
                      padding: '3px 9px',
                      fontSize: '0.72rem',
                      background: currentImage === preset.path ? '#fee2e2' : '#ffffff',
                      borderColor: currentImage === preset.path ? '#ea2027' : '#cbd5e1',
                      color: currentImage === preset.path ? '#ea2027' : '#334155',
                      fontWeight: currentImage === preset.path ? 600 : 400,
                    }}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {helpText && (
            <div style={{ fontSize: '0.72rem', color: '#94a3b8', marginTop: '6px' }}>
              <i className="fas fa-info-circle"></i> {helpText}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
