'use client';

import React from 'react';
import { useSchool } from '@/context/SchoolContext';

export default function QuickCards() {
  const { openModal } = useSchool();

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="quick-cards-section">
      <div className="container">
        <div className="quick-cards-grid">
          {/* Card 1 */}
          <div className="quick-card" onClick={() => openModal('admission')}>
            <div className="quick-card-icon">
              <i className="fas fa-user-graduate"></i>
            </div>
            <div className="quick-card-content">
              <h3>অনলাইন ভর্তি ২০২৬</h3>
              <p>৬ষ্ঠ থেকে ৯ম শ্রেণির ভর্তি ফরম পূরণ ও প্রবেশপত্র প্রিন্ট করুন</p>
            </div>
          </div>

          {/* Card 2 */}
          <div className="quick-card" onClick={() => scrollTo('notices')}>
            <div className="quick-card-icon">
              <i className="fas fa-newspaper"></i>
            </div>
            <div className="quick-card-content">
              <h3>নোটিশ ও পরিপত্র</h3>
              <p>পরীক্ষার রুটিন, ছুটির তালিকা ও শিক্ষা নোটিশ এক নজরে</p>
            </div>
          </div>

          {/* Card 3 */}
          <div className="quick-card" onClick={() => scrollTo('results')}>
            <div className="quick-card-icon">
              <i className="fas fa-file-invoice"></i>
            </div>
            <div className="quick-card-content">
              <h3>পরীক্ষার ফলাফল</h3>
              <p>রোল নম্বর দিয়ে অনলাইনে মার্কশিট ও গ্রেড পয়েন্ট দেখুন</p>
            </div>
          </div>

          {/* Card 4 */}
          <div className="quick-card" onClick={() => scrollTo('faculty')}>
            <div className="quick-card-icon">
              <i className="fas fa-chalkboard-teacher"></i>
            </div>
            <div className="quick-card-content">
              <h3>শিক্ষক ডিরেক্টরি</h3>
              <p>অভিজ্ঞ ও নিবেদিতপ্রাণ শিক্ষকমণ্ডলীর তালিকা ও পরিচিতি</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
