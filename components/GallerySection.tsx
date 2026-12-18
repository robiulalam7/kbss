'use client';

import React, { useState } from 'react';
import { useSchool } from '@/context/SchoolContext';

export default function GallerySection() {
  const { gallery, openModal } = useSchool();
  const [filter, setFilter] = useState<'all' | 'campus' | 'lab' | 'sports'>('all');

  const filteredItems = gallery.filter((item) => filter === 'all' || item.category === filter);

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
            সকল ছবি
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
          {filteredItems.map((item) => (
            <div
              key={item.id}
              className="gallery-item"
              data-category={item.category}
              onClick={() => openModal('lightbox', item)}
              style={{ cursor: 'pointer' }}
            >
              <img
                src={item.image}
                alt={item.title}
                className="gallery-thumb"
                style={item.image.includes('logo') ? { objectFit: 'contain', background: '#fff', padding: '14px' } : {}}
              />
              <div className="gallery-overlay">
                <div className="gallery-overlay-icon">
                  <i className="fas fa-search-plus"></i>
                </div>
                <h4>{item.title}</h4>
                <p>{item.caption}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
