'use client';

import React, { useState } from 'react';
import { useSchool } from '@/context/SchoolContext';
import { Teacher, TeacherCategory } from '@/types/school';
import { getTeacherCategory, TEACHER_CATEGORY_META } from '@/lib/teacherCategory';

const INITIAL_TEACHER_LIMIT = 8; // 2 rows of 4 cards on desktop

function TeacherCard({ teacher }: { teacher: Teacher }) {
  const category = getTeacherCategory(teacher);
  return (
    <div className="teacher-card">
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
        <div className={`teacher-role ${category === 'smc' ? 'role-smc' : category === 'staff' ? 'role-staff' : ''}`}>
          {teacher.role}
        </div>
        {(teacher.subject || teacher.edu) && (
          <div className="teacher-edu">
            {teacher.subject && <span>{category === 'teacher' ? 'বিভাগ: ' : ''}{teacher.subject}{teacher.edu ? ' • ' : ''}</span>}
            {teacher.edu}
          </div>
        )}
        {teacher.phone && (
          <div style={{ marginTop: '8px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            <i className="fas fa-phone-alt" style={{ marginRight: '5px', color: 'var(--primary-red)' }}></i>
            {teacher.phone}
          </div>
        )}
      </div>
    </div>
  );
}

export default function FacultySection() {
  const { teachers } = useSchool();
  const [expanded, setExpanded] = useState(false);

  const sortedAll = [...teachers].sort(
    (a, b) => (a.order ?? Number.MAX_SAFE_INTEGER) - (b.order ?? Number.MAX_SAFE_INTEGER)
  );

  const teachersList = sortedAll.filter((t) => getTeacherCategory(t) === 'teacher');
  const smcList = sortedAll.filter((t) => getTeacherCategory(t) === 'smc');
  const staffList = sortedAll.filter((t) => getTeacherCategory(t) === 'staff');

  // On initial view show up to 2 rows (8 cards) of teachers; if fewer than 8 teachers exist, still hide SMC & Staff behind the button
  const visibleTeachersCollapsed = teachersList.slice(0, INITIAL_TEACHER_LIMIT);
  const hiddenTeacherCount = Math.max(0, teachersList.length - INITIAL_TEACHER_LIMIT);
  const hasMoreContent =
    hiddenTeacherCount > 0 || smcList.length > 0 || staffList.length > 0;

  const groupedSections: { key: TeacherCategory; items: Teacher[] }[] = [
    { key: 'teacher', items: teachersList },
    { key: 'smc', items: smcList },
    { key: 'staff', items: staffList },
  ].filter((group) => group.items.length > 0) as { key: TeacherCategory; items: Teacher[] }[];

  const handleToggle = () => {
    if (expanded) {
      setExpanded(false);
      const section = document.getElementById('faculty');
      if (section) section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      setExpanded(true);
    }
  };

  return (
    <section className="section-padding faculty-section" id="faculty">
      <div className="container">
        <div className="section-header">
          <span className="section-tag">শিক্ষক, কমিটি ও স্টাফ পরিচিতি</span>
          <h2 className="section-title">সম্মানিত শিক্ষকমণ্ডলী ও কর্মকর্তাবৃন্দ</h2>
          <p className="section-subtitle">
            আমাদের অভিজ্ঞ শিক্ষকবৃন্দ, বিদ্যালয় পরিচালনা পর্ষদ (SMC) এবং নিবেদিতপ্রাণ অফিস স্টাফ
          </p>
        </div>

        {!expanded ? (
          <div className="faculty-grid" id="facultyGridContainer">
            {(visibleTeachersCollapsed.length > 0
              ? visibleTeachersCollapsed
              : sortedAll.slice(0, INITIAL_TEACHER_LIMIT)
            ).map((teacher) => (
              <TeacherCard key={teacher.id} teacher={teacher} />
            ))}
          </div>
        ) : (
          <div className="faculty-grouped-wrapper" id="facultyGridContainer">
            {groupedSections.map((group) => {
              const meta = TEACHER_CATEGORY_META[group.key];
              return (
                <div key={group.key} className={`faculty-group-block faculty-group-${group.key}`}>
                  <div className="faculty-group-heading">
                    <div className="faculty-group-title-wrap">
                      <span className="faculty-group-icon">
                        <i className={meta.icon}></i>
                      </span>
                      <div>
                        <h3>{meta.labelBn}</h3>
                        <span className="faculty-group-en">{meta.labelEn}</span>
                      </div>
                    </div>
                    <span className="faculty-group-count">{group.items.length} জন</span>
                  </div>

                  <div className="faculty-grid">
                    {group.items.map((person) => (
                      <TeacherCard key={person.id} teacher={person} />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {hasMoreContent && (
          <div className="faculty-toggle-wrap">
            <button
              type="button"
              onClick={handleToggle}
              className="btn-show-more-faculty"
            >
              {expanded ? (
                <>
                  <i className="fas fa-chevron-up"></i> সংক্ষেপে দেখুন (Show Less)
                </>
              ) : (
                <>
                  <i className="fas fa-users"></i> আরও শিক্ষক, কমিটি ও স্টাফ দেখুন (Show More Teachers &amp; Staff)
                  <span className="faculty-more-pill">
                    +{hiddenTeacherCount + smcList.length + staffList.length}
                  </span>
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
