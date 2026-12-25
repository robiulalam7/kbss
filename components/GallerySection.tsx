'use client';

import React, { useState } from 'react';
import { useSchool } from '@/context/SchoolContext';
import { getYouTubeThumbnail, isVideoUrl } from '@/lib/mediaUtils';

export default function GallerySection() {
  const { gallery, openModal } = useSchool();
  const [filter, setFilter] = useState<'all' | 'campus' | 'lab' | 'sports' | 'video'>('all');

  const filteredItems = gallery.filter((item) => {
    if (filter === 'all') return true;
    if (filter === 'video') return item.mediaType === 'video' || isVideoUrl(item.image);
    return item.category === filter;
  });

  return (
    <section className="section-padding gallery-section" id="gallery">
      <div className="container">
        <div className="section-header">
          <span className="section-tag">চিত্রশালা</span>
          <h2 className="section-title">ক্যাম্পাস ফটো ও ভিডিও গ্যালারি</h2>
          <p className="section-subtitle">
            বিদ্যালয়ের বর্ণাঢ্য আয়োজন, খেলাধুলা, বিজ্ঞান মেলা ও প্রিয় ক্যাম্পাসের রঙিন মুহূর্তসমূহ
          </p>
        </div>

        <div className="gallery-filters">
          <button
            className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
          >
            সকল মিডিয়া
          </button>
          <button
            className={`filter-btn ${filter === 'video' ? 'active' : ''}`}
            onClick={() => setFilter('video')}
          >
            <i className="fas fa-video" style={{ marginRight: '5px' }}></i> ভিডিও
          </button>
          <button
            className={`filter-btn ${filter === 'campus' ? 'active' : ''}`}
            onClick={() => setFilter('campus')}
          >
            ক্যাম্পাস ভবন
          </button>
          <button
            className={`filter-btn ${filter === 'lab' ? 'active' : ''}`}
            onClick={() => setFilter('lab')}
          >
            ল্যাব ও ক্লাসরুম
          </button>
          <button
            className={`filter-btn ${filter === 'sports' ? 'active' : ''}`}
            onClick={() => setFilter('sports')}
          >
            খেলাধুলা ও পুরস্কার
          </button>
        </div>

        <div className="gallery-grid">
          {filteredItems.map((item) => {
            const isVideo = item.mediaType === 'video' || isVideoUrl(item.image);
            const ytThumb = isVideo ? getYouTubeThumbnail(item.image) : null;

            return (
              <div
                key={item.id}
                className="gallery-item"
                data-category={item.category}
                onClick={() => openModal('lightbox', { ...item, mediaType: isVideo ? 'video' : 'image' })}
                style={{ cursor: 'pointer', position: 'relative' }}
              >
                {isVideo ? (
                  ytThumb ? (
                    <img src={ytThumb} alt={item.title} className="gallery-thumb" />
                  ) : (
                    <video
                      src={item.image}
                      muted
                      preload="metadata"
                      className="gallery-thumb"
                      style={{ objectFit: 'cover', background: '#0f172a' }}
                    />
                  )
                ) : (
                  <img
                    src={item.image}
                    alt={item.title}
                    className="gallery-thumb"
                    loading="lazy"
                    decoding="async"
                    style={item.image.includes('logo') ? { objectFit: 'contain', background: '#fff', padding: '14px' } : {}}
                    onError={(e) => {
                      const target = e.currentTarget;
                      if (!target.dataset.fallbackApplied) {
                        target.dataset.fallbackApplied = '1';
                        target.src = '/assets/images/kbss_logo.png';
                        target.style.objectFit = 'contain';
                        target.style.padding = '20px';
                        target.style.background = '#f8fafc';
                      }
                    }}
                  />
                )}

                {isVideo && (
                  <span
                    style={{
                      position: 'absolute',
                      top: '10px',
                      right: '10px',
                      background: '#ea2027',
                      color: '#ffffff',
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      padding: '3px 9px',
                      borderRadius: '4px',
                      zIndex: 2,
                      boxShadow: '0 2px 8px rgba(0,0,0,0.35)',
                    }}
                  >
                    <i className="fas fa-play" style={{ marginRight: '4px' }}></i> ভিডিও
                  </span>
                )}

                <div className="gallery-overlay">
                  <div className="gallery-overlay-icon">
                    <i className={isVideo ? 'fas fa-play' : 'fas fa-search-plus'}></i>
                  </div>
                  <h4>{item.title}</h4>
                  <p>{item.caption}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
