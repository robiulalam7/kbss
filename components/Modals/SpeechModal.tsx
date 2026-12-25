'use client';

import React from 'react';
import { useSchool } from '@/context/SchoolContext';

export default function SpeechModal() {
  const { modal, closeModal, schoolInfo } = useSchool();

  if (modal.type !== 'speech_chairman' && modal.type !== 'speech_headmaster') {
    return null;
  }

  const isChairman = modal.type === 'speech_chairman';
  const person = isChairman ? schoolInfo.chairman : schoolInfo.headmaster;

  return (
    <div className="modal-backdrop active" onClick={closeModal}>
      <div className="modal-dialog" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '650px' }}>
        <div className="modal-header">
          <div className="modal-title">
            <i className={isChairman ? 'fas fa-award' : 'fas fa-graduation-cap'}></i>{' '}
            {isChairman ? 'সভাপতির পূর্ণাঙ্গ শুভেচ্ছা বক্তব্য' : 'প্রধান শিক্ষকের পূর্ণাঙ্গ বার্তা'}
          </div>
          <button className="modal-close-btn" onClick={closeModal} aria-label="Close Modal">
            &times;
          </button>
        </div>

        <div className="modal-body">
          <div
            style={{
              display: 'flex',
              gap: '20px',
              alignItems: 'flex-start',
              marginBottom: '18px',
              borderBottom: '1px solid var(--border-color)',
              paddingBottom: '16px',
            }}
          >
            <img
              src={person.photo || '/assets/images/kbss_logo.png'}
              alt={person.name || 'KBSS'}
              style={{
                width: '100px',
                height: '120px',
                objectFit: person.photo ? 'cover' : 'contain',
                background: person.photo ? undefined : '#f8fafc',
                padding: person.photo ? undefined : '10px',
                borderRadius: '8px',
                border: '2px solid var(--border-color)',
              }}
            />
            <div>
              <h3 style={{ margin: 0, color: 'var(--navy-slate)', fontSize: '1.2rem' }}>{person.name}</h3>
              <p style={{ color: 'var(--primary-red)', fontWeight: 600, fontSize: '0.88rem', margin: '3px 0' }}>
                {person.title}
              </p>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                {schoolInfo.schoolNameBn}, {schoolInfo.upazila}, {schoolInfo.district}
              </p>
            </div>
          </div>

          <div style={{ fontSize: '0.95rem', lineHeight: 1.8, color: 'var(--navy-slate)' }}>
            {person.speech.map((paragraph, index) => (
              <p key={index} style={{ marginBottom: '12px' }}>
                {paragraph}
              </p>
            ))}
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '20px' }}>
            <button
              type="button"
              className="btn-outline-white"
              style={{ background: '#e2e8f0', color: 'var(--navy-slate)', border: 'none', padding: '8px 20px' }}
              onClick={closeModal}
            >
              বন্ধ করুন
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
