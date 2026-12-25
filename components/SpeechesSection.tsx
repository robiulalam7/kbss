'use client';

import React from 'react';
import { useSchool } from '@/context/SchoolContext';

export default function SpeechesSection() {
  const { schoolInfo, openModal } = useSchool();
  const { chairman, headmaster } = schoolInfo;

  return (
    <section className="section-padding messages-section" id="messages">
      <div className="container">
        <div className="section-header">
          <span className="section-tag">নেতৃত্বের বার্তা</span>
          <h2 className="section-title">সম্মানিত সভাপতি ও প্রধান শিক্ষকের বাণী</h2>
          <p className="section-subtitle">
            বিদ্যালয়ের সামগ্রিক উন্নয়ন, শিক্ষার পরিবেশ ও ভবিষ্যৎ পরিকল্পনা নিয়ে আমাদের দিকনির্দেশনা
          </p>
        </div>

        <div className="messages-grid">
          {/* Chairman Message Card */}
          <div className="message-card">
            <div className="message-header">
              <div className="message-role">
                সভাপতির <span>বাণী</span>
              </div>
              <i className="fas fa-award" style={{ color: 'var(--accent-gold)', fontSize: '1.3rem' }}></i>
            </div>
            {chairman.name ? (
              <div className="message-card-body">
                <img
                  src={chairman.photo || '/assets/images/kbss_logo.png'}
                  alt={chairman.name}
                  className="message-author-thumb"
                  loading="lazy"
                  decoding="async"
                  style={!chairman.photo ? { objectFit: 'contain', padding: '10px', background: '#f8fafc' } : undefined}
                  onError={(e) => {
                    const target = e.currentTarget;
                    if (!target.dataset.fallbackApplied) {
                      target.dataset.fallbackApplied = '1';
                      target.src = '/assets/images/kbss_logo.png';
                      target.style.objectFit = 'contain';
                      target.style.padding = '10px';
                      target.style.background = '#f8fafc';
                    }
                  }}
                />
                <div className="message-content-wrap">
                  <div className="quote-icon">
                    <i className="fas fa-quote-left"></i>
                  </div>
                  <p className="message-text">&ldquo;{chairman.summary}&rdquo;</p>
                  <div className="message-author-info">
                    <div className="message-author-name">{chairman.name}</div>
                    <div className="message-author-title">{chairman.title}</div>
                    {chairman.speech && chairman.speech.length > 0 && (
                      <button className="btn-read-speech" onClick={() => openModal('speech_chairman')}>
                        সম্পূর্ণ বাণী পড়ুন <i className="fas fa-chevron-right"></i>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div
                className="message-card-body"
                style={{
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  textAlign: 'center',
                  padding: '38px 22px',
                  color: '#64748b',
                }}
              >
                <img
                  src="/assets/images/kbss_logo.png"
                  alt="KBSS Logo"
                  style={{ width: '64px', height: '64px', objectFit: 'contain', opacity: 0.7, marginBottom: '12px' }}
                />
                <div style={{ fontWeight: 600, color: '#334155', fontSize: '0.95rem' }}>
                  সভাপতির তথ্য ও বাণী শীঘ্রই যুক্ত করা হবে
                </div>
                <div style={{ fontSize: '0.82rem', marginTop: '4px' }}>
                  সুপার অ্যাডমিন প্যানেল থেকে নতুন SMC সভাপতি যোগ করতে পারবেন।
                </div>
              </div>
            )}
          </div>

          {/* Headmaster Message Card */}
          <div className="message-card">
            <div className="message-header">
              <div className="message-role">
                প্রধান শিক্ষকের <span>বক্তব্য</span>
              </div>
              <i className="fas fa-graduation-cap" style={{ color: 'var(--accent-gold)', fontSize: '1.3rem' }}></i>
            </div>
            <div className="message-card-body">
              <img
                src={headmaster.photo || '/assets/images/kbss_logo.png'}
                alt={headmaster.name}
                className="message-author-thumb"
                loading="lazy"
                decoding="async"
                onError={(e) => {
                  const target = e.currentTarget;
                  if (!target.dataset.fallbackApplied) {
                    target.dataset.fallbackApplied = '1';
                    target.src = '/assets/images/kbss_logo.png';
                  }
                }}
              />
              <div className="message-content-wrap">
                <div className="quote-icon">
                  <i className="fas fa-quote-left"></i>
                </div>
                <p className="message-text">"{headmaster.summary}"</p>
                <div className="message-author-info">
                  <div className="message-author-name">{headmaster.name}</div>
                  <div className="message-author-title">{headmaster.title}</div>
                  <button className="btn-read-speech" onClick={() => openModal('speech_headmaster')}>
                    সম্পূর্ণ বক্তব্য পড়ুন <i className="fas fa-chevron-right"></i>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
