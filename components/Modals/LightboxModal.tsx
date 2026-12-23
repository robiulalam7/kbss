'use client';

import React from 'react';
import { useSchool } from '@/context/SchoolContext';
import { GalleryItem } from '@/types/school';
import { getYouTubeEmbedUrl, isVideoUrl } from '@/lib/mediaUtils';

export default function LightboxModal() {
  const { modal, closeModal } = useSchool();

  if (modal.type !== 'lightbox') return null;

  const item = modal.data as GalleryItem;
  if (!item) return null;

  const isVideo = item.mediaType === 'video' || isVideoUrl(item.image);
  const youtubeEmbed = isVideo ? getYouTubeEmbedUrl(item.image) : null;

  return (
    <div className="modal-backdrop lightbox-modal active" onClick={closeModal}>
      <div className="modal-dialog" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '880px' }}>
        <div style={{ textAlign: 'right', paddingBottom: '8px' }}>
          <button
            className="modal-close-btn"
            onClick={closeModal}
            aria-label="Close Lightbox"
            style={{ marginLeft: 'auto' }}
          >
            &times;
          </button>
        </div>
        <div
          className="lightbox-img-wrap"
          style={{ textAlign: 'center', background: '#000', borderRadius: '8px', overflow: 'hidden' }}
        >
          {isVideo ? (
            youtubeEmbed ? (
              <div style={{ position: 'relative', paddingTop: '56.25%', width: '100%' }}>
                <iframe
                  src={youtubeEmbed}
                  title={item.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  style={{
                    position: 'absolute',
                    inset: 0,
                    width: '100%',
                    height: '100%',
                    border: 'none',
                  }}
                />
              </div>
            ) : (
              <video
                src={item.image}
                controls
                autoPlay
                style={{
                  maxHeight: '75vh',
                  width: '100%',
                  display: 'block',
                  background: '#000',
                }}
              />
            )
          ) : (
            <img
              src={item.image}
              alt={item.title}
              style={{
                maxHeight: '75vh',
                width: 'auto',
                margin: '0 auto',
                borderRadius: '6px',
                objectFit: 'contain',
              }}
            />
          )}
        </div>
        <div
          className="lightbox-caption"
          style={{ padding: '14px', background: '#ffffff', borderRadius: '0 0 8px 8px', marginTop: '6px' }}
        >
          <h4 style={{ margin: '0 0 4px 0', color: 'var(--navy-slate)' }}>{item.title}</h4>
          <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.88rem' }}>{item.caption}</p>
        </div>
      </div>
    </div>
  );
}
