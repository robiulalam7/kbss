'use client';

import React from 'react';
import { useSchool } from '@/context/SchoolContext';

export default function StatsSection() {
  const { schoolInfo } = useSchool();
  const { stats } = schoolInfo;

  return (
    <section className="stats-section">
      <div className="container">
        <div className="stats-grid">
          <div className="stat-item">
            <div className="stat-icon">
              <i className="fas fa-history"></i>
            </div>
            <div className="stat-number">{stats.est}</div>
            <div className="stat-title">প্রতিষ্ঠা সাল</div>
          </div>
          <div className="stat-item">
            <div className="stat-icon">
              <i className="fas fa-user-graduate"></i>
            </div>
            <div className="stat-number">{stats.students}</div>
            <div className="stat-title">বর্তমান শিক্ষার্থী</div>
          </div>
          <div className="stat-item">
            <div className="stat-icon">
              <i className="fas fa-chalkboard-teacher"></i>
            </div>
            <div className="stat-number">{stats.teachers}</div>
            <div className="stat-title">শিক্ষক ও স্টাফ</div>
          </div>
          <div className="stat-item">
            <div className="stat-icon">
              <i className="fas fa-trophy"></i>
            </div>
            <div className="stat-number">{stats.passRate}</div>
            <div className="stat-title">এসএসসি গড় পাসের হার</div>
          </div>
        </div>
      </div>
    </section>
  );
}
