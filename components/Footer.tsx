'use client';

import React from 'react';
import { useSchool } from '@/context/SchoolContext';

export default function Footer() {
  const { schoolInfo, openModal } = useSchool();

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
              <a
                href={schoolInfo.facebookUrl && schoolInfo.facebookUrl !== '#' ? schoolInfo.facebookUrl : '#'}
                target={schoolInfo.facebookUrl && schoolInfo.facebookUrl !== '#' ? '_blank' : undefined}
                rel={schoolInfo.facebookUrl && schoolInfo.facebookUrl !== '#' ? 'noopener noreferrer' : undefined}
                title="Facebook"
              >
                <i className="fab fa-facebook-f"></i>
              </a>
              <a
                href={schoolInfo.youtubeUrl && schoolInfo.youtubeUrl !== '#' ? schoolInfo.youtubeUrl : '#'}
                target={schoolInfo.youtubeUrl && schoolInfo.youtubeUrl !== '#' ? '_blank' : undefined}
                rel={schoolInfo.youtubeUrl && schoolInfo.youtubeUrl !== '#' ? 'noopener noreferrer' : undefined}
                title="YouTube"
              >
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
        </div>

        {/* Copyright Bar */}
        <div className="copyright-bar">
          <div
            className="copyright-inner"
            style={{
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
              gap: '6px',
            }}
          >
            <div>
              © ২০২৬ {schoolInfo.schoolNameBn}। সর্বস্বত্ব সংরক্ষিত। | EIIN: {schoolInfo.eiin} | কেন্দ্র কোড: ৭৮১২
            </div>
            <div style={{ fontSize: '0.82rem', color: '#cbd5e1', lineHeight: 1.6 }}>
              Software developed by <strong style={{ color: '#ffc000' }}>Robiul Alam</strong> | Contact:{' '}
              <a href="tel:01741554455" style={{ color: '#e2e8f0', textDecoration: 'underline' }}>
                01741554455
              </a>{' '}
              |{' '}
              <a href="mailto:robiulbubt7@gmail.com" style={{ color: '#e2e8f0', textDecoration: 'underline' }}>
                robiulbubt7@gmail.com
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
