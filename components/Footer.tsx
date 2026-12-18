'use client';

import React from 'react';
import Link from 'next/link';
import { useSchool } from '@/context/SchoolContext';

export default function Footer() {
  const { schoolInfo, openModal } = useSchool();
  const { developer } = schoolInfo;

  return (
    <footer className="footer-wrap">
      <div className="container">
        <div className="footer-grid">
          {/* Col 1: School Identity */}
          <div className="footer-col">
            <div className="footer-logo-row">
              <img
                src="/assets/images/kbss_logo.png"
                alt="Kalibazar Secondary School Logo"
                className="footer-logo-img"
              />
              <div className="footer-school-name">
                {schoolInfo.schoolNameBn}
                <small>
                  {schoolInfo.schoolNameEn} (EIIN: {schoolInfo.eiin})
                </small>
              </div>
            </div>
            <p className="footer-bio">
              {schoolInfo.estYear} সালে প্রতিষ্ঠিত অত্র অঞ্চলের শীর্ষস্থানীয় ঐতিহ্যবাহী শিক্ষা প্রতিষ্ঠান। নৈতিক শিক্ষা,
              শৃঙ্খলা ও আধুনিক প্রযুক্তিনির্ভর পাঠদানের মাধ্যমে আমরা গড়ে তুলছি আগামীর যোগ্য নেতৃত্ব।
            </p>
            <div className="footer-socials">
              <a href={schoolInfo.facebookUrl} target="_blank" rel="noopener noreferrer" title="Facebook">
                <i className="fab fa-facebook-f"></i>
              </a>
              <a href={schoolInfo.youtubeUrl} target="_blank" rel="noopener noreferrer" title="YouTube">
                <i className="fab fa-youtube"></i>
              </a>
              <a href={`mailto:${schoolInfo.email}`} title="Email">
                <i className="fas fa-envelope"></i>
              </a>
            </div>
          </div>

          {/* Col 2: Government & Board Links */}
          <div className="footer-col">
            <h4>সরকারি ও শিক্ষা বোর্ড</h4>
            <ul className="footer-links-list">
              <li>
                <a href="https://comillaboard.portal.gov.bd/" target="_blank" rel="noopener noreferrer">
                  <i className="fas fa-angle-right"></i> কুমিল্লা শিক্ষা বোর্ড
                </a>
              </li>
              <li>
                <a href="https://moedu.gov.bd/" target="_blank" rel="noopener noreferrer">
                  <i className="fas fa-angle-right"></i> শিক্ষা মন্ত্রণালয়
                </a>
              </li>
              <li>
                <a href="http://dshe.gov.bd/" target="_blank" rel="noopener noreferrer">
                  <i className="fas fa-angle-right"></i> মাউশি অধিদপ্তর
                </a>
              </li>
              <li>
                <a href="http://www.banbeis.gov.bd/" target="_blank" rel="noopener noreferrer">
                  <i className="fas fa-angle-right"></i> ব্যানবেইস (BANBEIS)
                </a>
              </li>
              <li>
                <a href="https://bangladesh.gov.bd/" target="_blank" rel="noopener noreferrer">
                  <i className="fas fa-angle-right"></i> জাতীয় ওয়েব পোর্টাল
                </a>
              </li>
            </ul>
          </div>

          {/* Col 3: Academic & Quick Links */}
          <div className="footer-col">
            <h4>একাডেমিক লিংক</h4>
            <ul className="footer-links-list">
              <li>
                <a href="#about">
                  <i className="fas fa-angle-right"></i> বিদ্যালয়ের পরিচিতি
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => openModal('admission')}
                  style={{ background: 'none', border: 'none', color: 'inherit', font: 'inherit', cursor: 'pointer', padding: 0 }}
                >
                  <i className="fas fa-angle-right"></i> অনলাইন ভর্তি ফরম
                </button>
              </li>
              <li>
                <a href="#results">
                  <i className="fas fa-angle-right"></i> অনলাইন ফলাফল যাচাই
                </a>
              </li>
              <li>
                <a href="#notices">
                  <i className="fas fa-angle-right"></i> পরীক্ষার সময়সূচি
                </a>
              </li>
              <li>
                <a href="#faculty">
                  <i className="fas fa-angle-right"></i> শিক্ষক ও কর্মচারীবৃন্দ
                </a>
              </li>
            </ul>
          </div>

          {/* Col 4: Contact & Office Hours */}
          <div className="footer-col">
            <h4>ক্যাম্পাস ঠিকানা</h4>
            <div className="footer-contact-item">
              <i className="fas fa-map-marker-alt"></i>
              <div>
                <span>{schoolInfo.village}, {schoolInfo.postOffice}, {schoolInfo.upazila}, {schoolInfo.district}</span>
                <br />
                <a
                  href="https://www.google.com/maps/search/?api=1&query=Kali+Bazar+Secondary+School,+Monipur,+Kalir+Bazar,+Cumilla"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    fontSize: '0.78rem',
                    color: '#ffc000',
                    marginTop: '4px',
                    textDecoration: 'none',
                    fontWeight: 600,
                  }}
                >
                  <i className="fas fa-directions"></i> গুগল ম্যাপে দেখুন ও দিকনির্দেশনা পান
                </a>
              </div>
            </div>
            <div className="footer-contact-item">
              <i className="fas fa-phone-alt"></i>
              <span>{schoolInfo.phone1}, {schoolInfo.phone2}</span>
            </div>
            <div className="footer-contact-item">
              <i className="fas fa-envelope"></i>
              <span>{schoolInfo.email}</span>
            </div>
            <div className="footer-contact-item">
              <i className="fas fa-door-open"></i>
              <span>{schoolInfo.officeHours}</span>
            </div>
          </div>

          {/* Col 5: Developer Section */}
          <div className="footer-col">
            <h4> Developer </h4>
            <div className="dev-profile-card">
              <div className="dev-header">
                <div className="dev-avatar-wrap">
                  <img
                    id="footerDevPhoto"
                    src={developer.avatar || '/assets/images/dev_profile.jpg'}
                    alt={developer.name}
                    className="dev-avatar-img"
                  />
                </div>
                <div>
                  <div className="dev-name" id="footerDevName">
                    {developer.name}
                  </div>
                  <div className="dev-role" id="footerDevRole">
                    {developer.role}
                  </div>
                </div>
              </div>

              <div className="dev-company-badge" id="footerDevCompany">
                <i className="fas fa-laptop-code"></i> {developer.company}
              </div>

              <div className="dev-contact-details">
                <a href={`tel:${developer.phone}`} className="dev-contact-link" id="footerDevPhone">
                  <i className="fas fa-phone-alt"></i>
                  <span>{developer.phone}</span>
                </a>
                <a href={`mailto:${developer.email}`} className="dev-contact-link" id="footerDevEmail">
                  <i className="fas fa-envelope"></i>
                  <span>{developer.email}</span>
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Copyright Bar */}
        <div className="copyright-bar">
          <div className="copyright-inner">
            <div>
              © ২০২৬ {schoolInfo.schoolNameBn}। সর্বস্বত্ব সংরক্ষিত। | EIIN: {schoolInfo.eiin} | কেন্দ্র কোড: ৭৮১২
            </div>
            <div className="developed-by-credit" id="copyrightDevCredit">
              <i className="fas fa-code" style={{ color: 'var(--accent-gold)' }}></i> কারিগরি সহায়তা ও ডেভেলপমেন্ট:{' '}
              <strong style={{ color: '#ffffff' }}>{developer.name}</strong>{' '}
              <span style={{ color: 'var(--accent-gold)', fontSize: '0.82rem' }}>
                ({developer.role}, {developer.company})
              </span>
            </div>
            <div className="copyright-links">
              <Link href="/admin" style={{ color: '#ffc000', fontWeight: 'bold' }}>
                <i className="fas fa-lock"></i> সুপার অ্যাডমিন প্যানেল
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
