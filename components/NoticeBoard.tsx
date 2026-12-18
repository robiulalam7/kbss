'use client';

import React, { useState } from 'react';
import { useSchool } from '@/context/SchoolContext';
import { Notice } from '@/types/school';

export default function NoticeBoard() {
  const { notices, openModal } = useSchool();
  const [activeCategory, setActiveCategory] = useState<'all' | 'admission' | 'exam' | 'academic' | 'admin'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredNotices = notices.filter((notice) => {
    const matchCategory = activeCategory === 'all' || notice.category === activeCategory;
    const matchSearch =
      notice.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      notice.desc.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCategory && matchSearch;
  });

  return (
    <div className="notice-box">
      <div className="notice-box-header">
        <div className="notice-box-title">
          <i className="fas fa-clipboard-list"></i> সাম্প্রতিক নোটিশসমূহ
        </div>
        <span
          style={{
            fontSize: '0.8rem',
            background: 'rgba(255, 255, 255, 0.15)',
            padding: '3px 8px',
            borderRadius: '4px',
          }}
        >
          সেশন: ২০২৫-২০২৬
        </span>
      </div>

      {/* Notice Tabs */}
      <div className="notice-tabs">
        <button
          className={`notice-tab-btn ${activeCategory === 'all' ? 'active' : ''}`}
          onClick={() => setActiveCategory('all')}
        >
          সকল নোটিশ
        </button>
        <button
          className={`notice-tab-btn ${activeCategory === 'admission' ? 'active' : ''}`}
          onClick={() => setActiveCategory('admission')}
        >
          ভর্তি সংক্রান্ত
        </button>
        <button
          className={`notice-tab-btn ${activeCategory === 'exam' ? 'active' : ''}`}
          onClick={() => setActiveCategory('exam')}
        >
          পরীক্ষা
        </button>
        <button
          className={`notice-tab-btn ${activeCategory === 'academic' ? 'active' : ''}`}
          onClick={() => setActiveCategory('academic')}
        >
          একাডেমিক
        </button>
        <button
          className={`notice-tab-btn ${activeCategory === 'admin' ? 'active' : ''}`}
          onClick={() => setActiveCategory('admin')}
        >
          প্রশাসনিক
        </button>
      </div>

      {/* Notice Search Bar */}
      <div className="notice-search-bar">
        <i className="fas fa-search"></i>
        <input
          type="text"
          id="noticeSearchInput"
          className="notice-search-input"
          placeholder="নোটিশের শিরোনাম বা বিষয় দিয়ে দ্রুত খুঁজুন..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      {/* Notice List */}
      <div className="notice-list">
        {filteredNotices.length === 0 ? (
          <div style={{ padding: '30px', textAlign: 'center', color: 'var(--text-muted)' }}>
            <i className="fas fa-folder-open" style={{ fontSize: '2rem', marginBottom: '10px', color: '#cbd5e1' }}></i>
            <p>কোনো নোটিশ পাওয়া যায়নি।</p>
          </div>
        ) : (
          filteredNotices.map((notice) => (
            <div
              key={notice.id}
              className="notice-item"
              onClick={() => openModal('notice', notice.id)}
              style={{ cursor: 'pointer' }}
            >
              <div className="notice-date-badge">
                <span className="notice-day">{notice.day}</span>
                <span className="notice-month">{notice.month}</span>
              </div>
              <div className="notice-content">
                <div className="notice-badges-row">
                  <span className={`notice-badge ${notice.badgeClass || 'badge-admission'}`}>
                    {notice.badgeText}
                  </span>
                  {notice.isNew && <span className="notice-badge badge-new">নতুন</span>}
                </div>
                <h4 className="notice-title">{notice.title}</h4>
                <p className="notice-desc">{notice.desc}</p>
              </div>
              <button
                className="btn-notice-download"
                title="বিস্তারিত নোটিশ দেখুন"
                onClick={(e) => {
                  e.stopPropagation();
                  openModal('notice', notice.id);
                }}
              >
                <i className="fas fa-file-pdf"></i>
              </button>
            </div>
          ))
        )}
      </div>

      <div className="notice-footer">
        <button
          type="button"
          className="btn-all-notices"
          onClick={() => {
            setActiveCategory('all');
            setSearchQuery('');
          }}
          style={{ background: 'none', border: 'none', cursor: 'pointer' }}
        >
          <i className="fas fa-archive"></i> সকল নোটিশ প্রদর্শন করুন ({notices.length}টি)
        </button>
      </div>
    </div>
  );
}
