'use client';

import React from 'react';
import { useSchool } from '@/context/SchoolContext';

export default function Ticker() {
  const { ticker, openModal } = useSchool();
  const activeItems = ticker.filter((t) => t.active);

  if (activeItems.length === 0) return null;

  return (
    <div className="ticker-wrap">
      <div className="ticker-heading">
        <div className="pulse-badge"></div>
        <i className="fas fa-bullhorn"></i> জরুরি নোটিশ
      </div>
      <div className="ticker-content">
        <div className="ticker-marquee">
          {activeItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                if (item.noticeId) {
                  openModal('notice', item.noticeId);
                } else {
                  const el = document.getElementById('notices');
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                }
              }}
              className="ticker-item"
              style={{ background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left', font: 'inherit' }}
            >
              <i className="fas fa-star" style={{ color: '#ffc000', marginRight: '6px' }}></i>
              {item.text}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
