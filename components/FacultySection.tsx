'use client';

import React from 'react';
import { useSchool } from '@/context/SchoolContext';

export default function FacultySection() {
  const { teachers } = useSchool();
  const sortedTeachers = [...teachers].sort(
    (a, b) => (a.order ?? Number.MAX_SAFE_INTEGER) - (b.order ?? Number.MAX_SAFE_INTEGER)
  );

  return (
    <section className="section-padding faculty-section" id="faculty">
      <div className="container">
        <div className="section-header">
          <span className="section-tag">শিক্ষক পরিচিতি</span>
          <h2 className="section-title">সম্মানিত শিক্ষকমণ্ডলী ও কর্মকর্তাবৃন্দ</h2>
          <p className="section-subtitle">
            আমাদের অভিজ্ঞ, দূরদর্শী ও নিবেদিতপ্রাণ শিক্ষকবৃন্দ যারা শিক্ষার্থীদের সার্বক্ষণিক পথপ্রদর্শক
          </p>
        </div>

        <div className="faculty-grid" id="facultyGridContainer">
          {sortedTeachers.map((teacher) => (
            <div key={teacher.id} className="teacher-card">
              <div className="teacher-thumb-wrap">
                <img
                  src={teacher.photo || '/assets/images/kbss_logo.png'}
                  alt={teacher.name}
                  className="teacher-thumb"
                  loading="lazy"
                  decoding="async"
                  onError={(e) => {
                    const target = e.currentTarget;
                    if (!target.dataset.fallbackApplied) {
                      target.dataset.fallbackApplied = '1';
                      target.src = '/assets/images/kbss_logo.png';
                      target.style.objectFit = 'contain';
                      target.style.padding = '24px';
                      target.style.background = '#f8fafc';
                    }
                  }}
                />
              </div>
              <div className="teacher-info">
                <h4 className="teacher-name">{teacher.name}</h4>
                <div className="teacher-role">{teacher.role}</div>
                <div className="teacher-edu">
                  {teacher.subject && <span>বিভাগ: {teacher.subject} • </span>}
                  {teacher.edu}
                </div>
                {teacher.phone && (
                  <div style={{ marginTop: '8px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    <i className="fas fa-phone-alt" style={{ marginRight: '5px', color: 'var(--primary-red)' }}></i>
                    {teacher.phone}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
