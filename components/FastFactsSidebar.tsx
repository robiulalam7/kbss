'use client';

import React from 'react';
import { useSchool } from '@/context/SchoolContext';

export default function FastFactsSidebar() {
  const { schoolInfo } = useSchool();

  return (
    <div className="sidebar-widgets">
      {/* Widget 1: Fast Facts */}
      <div className="widget-card">
        <div className="widget-header">
          <i className="fas fa-info-circle"></i> বিদ্যালয় এক নজরে
        </div>
        <div className="widget-body">
          <table className="fast-facts-table">
            <tbody>
              <tr>
                <td>EIIN নম্বর:</td>
                <td>{schoolInfo.eiin}</td>
              </tr>
              <tr>
                <td>বিদ্যালয় কোড:</td>
                <td>{schoolInfo.schoolCode}</td>
              </tr>
              <tr>
                <td>প্রতিষ্ঠার সন:</td>
                <td>{schoolInfo.estYear} খ্রিষ্টাব্দ</td>
              </tr>
              <tr>
                <td>শিক্ষার স্তর:</td>
                <td>মাধ্যমিক (৬ষ্ঠ - ১০ম)</td>
              </tr>
              <tr>
                <td>শিফট:</td>
                <td>দিবা</td>
              </tr>
              <tr>
                <td>শাখা / ভার্সন:</td>
                <td>বাংলা মাধ্যম</td>
              </tr>
              <tr>
                <td>শিক্ষা বোর্ড:</td>
                <td>{schoolInfo.board}</td>
              </tr>
              <tr>
                <td>উপজেলা / জেলা:</td>
                <td>{schoolInfo.upazila}, {schoolInfo.district}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Widget 2: Important External Links */}
      <div className="widget-card">
        <div className="widget-header">
          <i className="fas fa-external-link-alt"></i> প্রয়োজনীয় লিংক
        </div>
        <div className="widget-body">
          <ul className="quick-links-list">
            <li>
              <a href="https://comillaboard.portal.gov.bd/" target="_blank" rel="noopener noreferrer">
                <i className="fas fa-chevron-right"></i> কুমিল্লা শিক্ষা বোর্ড
              </a>
            </li>
            <li>
              <a href="https://moedu.gov.bd/" target="_blank" rel="noopener noreferrer">
                <i className="fas fa-chevron-right"></i> শিক্ষা মন্ত্রণালয় (MoEdu)
              </a>
            </li>
            <li>
              <a href="http://dshe.gov.bd/" target="_blank" rel="noopener noreferrer">
                <i className="fas fa-chevron-right"></i> মাধ্যমিক ও উচ্চশিক্ষা অধিদপ্তর (মাউশি)
              </a>
            </li>
            <li>
              <a href="http://nctb.gov.bd/" target="_blank" rel="noopener noreferrer">
                <i className="fas fa-chevron-right"></i> জাতীয় শিক্ষাক্রম ও পাঠ্যপুস্তক বোর্ড (NCTB)
              </a>
            </li>
            <li>
              <a href="https://teachers.gov.bd/" target="_blank" rel="noopener noreferrer">
                <i className="fas fa-chevron-right"></i> শিক্ষক বাতায়ন (Shikkhok Batayan)
              </a>
            </li>
            <li>
              <a href="https://bangladesh.gov.bd/" target="_blank" rel="noopener noreferrer">
                <i className="fas fa-chevron-right"></i> বাংলাদেশ জাতীয় তথ্য বাতায়ন
              </a>
            </li>
          </ul>
        </div>
      </div>

      {/* Widget 3: Emergency Helpline */}
      <div className="widget-card">
        <div className="widget-header" style={{ borderBottomColor: 'var(--primary-red)' }}>
          <i className="fas fa-headset"></i> জরুরি হটলাইন
        </div>
        <div className="widget-body">
          <div className="helpline-box">
            <span style={{ fontSize: '0.85rem', color: 'var(--navy-slate)', fontWeight: 600 }}>
              অফিস ও ভর্তি হেল্পলাইন
            </span>
            <span className="helpline-number">{schoolInfo.phone1}</span>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              {schoolInfo.officeHours}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
