'use client';

import React from 'react';

export default function AcademicSection() {
  return (
    <section className="section-padding academic-section" id="academic">
      <div className="container">
        <div className="section-header">
          <span className="section-tag">পাঠ্যক্রম ও বিভাগ</span>
          <h2 className="section-title">মাধ্যমিক শিক্ষার শাখাসমূহ (৯ম ও ১০ম)</h2>
          <p className="section-subtitle">
            জাতীয় শিক্ষাক্রম অনুযায়ী বিষয়ভিত্তিক শিক্ষা এবং শিক্ষার্থীদের আগ্রহ অনুযায়ী সুনির্দিষ্ট দিকনির্দেশনা
          </p>
        </div>

        <div className="academic-grid">
          {/* Science Card */}
          <div className="academic-card science">
            <div className="academic-card-header">
              <i className="fas fa-atom"></i>
              <h3>বিজ্ঞান বিভাগ (Science)</h3>
              <p>ভবিষ্যতের প্রকৌশলী ও চিকিৎসকদের ভিত্তি</p>
            </div>
            <div className="academic-card-body">
              <ul className="academic-subject-list">
                <li><i className="fas fa-check"></i> পদার্থবিজ্ঞান ও রসায়ন তত্ত্ব ও ব্যবহারিক</li>
                <li><i className="fas fa-check"></i> জীববিজ্ঞান ও উচ্চতর গণিত</li>
                <li><i className="fas fa-check"></i> তথ্য ও যোগাযোগ প্রযুক্তি (ICT)</li>
                <li><i className="fas fa-check"></i> বাংলা, ইংরেজি ও বাংলাদেশ ও বিশ্বপরিচয়</li>
                <li><i className="fas fa-check"></i> আধুনিক ল্যাব ও হাতে-কলমে প্রজেক্ট</li>
              </ul>
            </div>
          </div>

          {/* Business Studies Card */}
          <div className="academic-card business">
            <div className="academic-card-header">
              <i className="fas fa-chart-line"></i>
              <h3>ব্যবসায় শিক্ষা (Business Studies)</h3>
              <p>উদ্যোক্তা ও করপোরেট নেতৃত্বের উন্মেষ</p>
            </div>
            <div className="academic-card-body">
              <ul className="academic-subject-list">
                <li><i className="fas fa-check"></i> হিসাববিজ্ঞান ও ফিন্যান্স-ব্যাংকিং</li>
                <li><i className="fas fa-check"></i> ব্যবসায় উদ্যোগ ও সাধারণ গণিত</li>
                <li><i className="fas fa-check"></i> তথ্য ও যোগাযোগ প্রযুক্তি</li>
                <li><i className="fas fa-check"></i> বাংলা, ইংরেজি ও বিজ্ঞান</li>
                <li><i className="fas fa-check"></i> বাস্তবসম্মত ব্যবসায়িক কেস স্টাডি</li>
              </ul>
            </div>
          </div>

          {/* Humanities Card */}
          <div className="academic-card humanities">
            <div className="academic-card-header">
              <i className="fas fa-landmark"></i>
              <h3>মানবিক বিভাগ (Humanities)</h3>
              <p>সামাজিক ন্যায়বিচার, প্রশাসন ও সাহিত্যের চর্চা</p>
            </div>
            <div className="academic-card-body">
              <ul className="academic-subject-list">
                <li><i className="fas fa-check"></i> বাংলাদেশের ইতিহাস ও বিশ্বসভ্যতা</li>
                <li><i className="fas fa-check"></i> ভূগোল ও পরিবেশ এবং পৌরনীতি</li>
                <li><i className="fas fa-check"></i> অর্থনীতি / সমাজবিজ্ঞান</li>
                <li><i className="fas fa-check"></i> বাংলা, ইংরেজি ও সাধারণ বিজ্ঞান</li>
                <li><i className="fas fa-check"></i> বিসিএস ও উচ্চশিক্ষার মজবুত ভিত্তি</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
