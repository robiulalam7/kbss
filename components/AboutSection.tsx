'use client';

import React from 'react';
import { useSchool } from '@/context/SchoolContext';

export default function AboutSection() {
  const { schoolInfo } = useSchool();

  return (
    <section className="section-padding welcome-section" id="about">
      <div className="container">
        <div className="welcome-grid">
          <div className="welcome-text-wrap">
            <span className="section-tag">ঐতিহ্য ও সম্ভাবনা</span>
            <h2>
              {schoolInfo.schoolNameBn}য়ে <span>আপনাকে স্বাগতম</span>
            </h2>
            <p className="welcome-lead">
              {schoolInfo.estYear} সালে প্রতিষ্ঠিত হয়ে অত্র অঞ্চলের অন্যতম প্রাচীন ও শীর্ষস্থানীয় শিক্ষা প্রতিষ্ঠান হিসেবে {schoolInfo.schoolNameBn} আলোকবর্তিকা প্রজ্বলন করে চলেছে।
            </p>
            <p className="welcome-desc">
              কুমিল্লা সদর দক্ষিণ উপজেলার অন্তর্গত মণিপুর ও কালীবাজারের মনোরম প্রাকৃতিক পরিবেশে অবস্থিত এই বিদ্যাপীঠ। দীর্ঘ সাত দশকেরও বেশি সময় ধরে এই প্রতিষ্ঠান অসংখ্য কৃতি শিক্ষার্থী, ডাক্তার, প্রকৌশলী, সরকারি কর্মকর্তা ও সৎ নাগরিক সৃষ্টি করেছে। বিশিষ্ট শিক্ষানুরাগী মরহুম তৈয়ব আলী মাস্টারের উদ্যোগে প্রতিষ্ঠিত এই বিদ্যাপীঠ {schoolInfo.board}র অধীনে প্রতি বছর এসএসসি পরীক্ষায় ঈর্ষণীয় ফলাফল অর্জন করে আসছে।
            </p>
            <div className="welcome-features">
              <div className="feature-pill">
                <i className="fas fa-check-circle"></i> সরকারি শিক্ষাক্রম ও বোর্ড অনুশাসন
              </div>
              <div className="feature-pill">
                <i className="fas fa-check-circle"></i> অভিজ্ঞ ও এমপিওভুক্ত শিক্ষকবৃন্দ
              </div>
              <div className="feature-pill">
                <i className="fas fa-check-circle"></i> বিজ্ঞান ও ব্যবসায় শিক্ষা বিভাগ
              </div>
              <div className="feature-pill">
                <i className="fas fa-check-circle"></i> সিসিটিভি নিয়ন্ত্রিত সুরক্ষিত ক্যাম্পাস
              </div>
            </div>
            <a href="#why-choose" className="btn-primary-red">
              <i className="fas fa-arrow-right"></i> আরও বিস্তারিত জানুন
            </a>
          </div>
          <div className="welcome-image-stack">
            <img
              src="/assets/images/building1.jpg"
              alt="Kalibazar Secondary School Campus View"
              className="welcome-main-img"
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
            <div className="welcome-floating-badge">
              <div className="number">৭৮+</div>
              <div className="text">বছরের গৌরবোজ্জ্বল ইতিহাস ({schoolInfo.estYear}-২০২৬)</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
