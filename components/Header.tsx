'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useSchool } from '@/context/SchoolContext';

export default function Header() {
  const { schoolInfo, openModal, lang, toggleLang } = useSchool();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 80) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
        setOpenDropdown(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.body.style.overflow = mobileMenuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
    setOpenDropdown(null);
  };

  const toggleDropdown = (key: string) => {
    setOpenDropdown((prev) => (prev === key ? null : key));
  };

  return (
    <>
      {/* 1. TOP UTILITY BAR */}
      <div className="top-bar">
        <div className="container">
          <div className="top-bar-inner">
            <div className="top-contacts">
              <span className="top-eiin-badge">
                <i className="fas fa-university"></i> EIIN: {schoolInfo.eiin}
              </span>
              <span className="top-contact-item">
                <i className="fas fa-phone-alt"></i> {schoolInfo.phone1}
              </span>
              <span className="top-contact-item">
                <i className="fas fa-envelope"></i> {schoolInfo.email}
              </span>
              <span className="top-contact-item">
                <i className="fas fa-map-marker-alt"></i> {schoolInfo.upazila}, {schoolInfo.district}
              </span>
            </div>
            <div className="top-actions">
              <div className="top-socials">
                <a
                  href={schoolInfo.facebookUrl && schoolInfo.facebookUrl !== '#' ? schoolInfo.facebookUrl : '#'}
                  target={schoolInfo.facebookUrl && schoolInfo.facebookUrl !== '#' ? '_blank' : undefined}
                  rel={schoolInfo.facebookUrl && schoolInfo.facebookUrl !== '#' ? 'noopener noreferrer' : undefined}
                  title="Facebook Page"
                >
                  <i className="fab fa-facebook-f"></i>
                </a>
                <a
                  href={schoolInfo.youtubeUrl && schoolInfo.youtubeUrl !== '#' ? schoolInfo.youtubeUrl : '#'}
                  target={schoolInfo.youtubeUrl && schoolInfo.youtubeUrl !== '#' ? '_blank' : undefined}
                  rel={schoolInfo.youtubeUrl && schoolInfo.youtubeUrl !== '#' ? 'noopener noreferrer' : undefined}
                  title="YouTube Channel"
                >
                  <i className="fab fa-youtube"></i>
                </a>
                <a href={`mailto:${schoolInfo.email}`} title="Webmail">
                  <i className="fas fa-envelope"></i>
                </a>
              </div>
              <Link href="/admin" prefetch={false} className="portal-quick-btn" style={{ background: '#ffc000', color: '#0f172a', fontWeight: 'bold' }}>
                <i className="fas fa-user-shield"></i> সুপার অ্যাডমিন প্যানেল
              </Link>
              <button className="lang-toggle-btn" id="langToggleBtn" onClick={toggleLang} title="Change Language">
                {lang === 'bn' ? 'English' : 'বাংলা'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 2. MAIN HEADER (Logo, Brand Title, Badges) */}
      <header className="main-header">
        <div className="container">
          <div className="header-inner">
            <div className="brand-wrapper">
              <Link href="/">
                <img
                  src="/assets/images/kbss_logo.png"
                  alt="Kalibazar Secondary School Emblem"
                  className="school-logo-img"
                />
              </Link>
              <div className="brand-info">
                <h1 className="brand-title-bn">{schoolInfo.schoolNameBn}</h1>
                <h2 className="brand-title-en">{schoolInfo.schoolNameEn}</h2>
                <div className="brand-meta">
                  <span>
                    <i className="far fa-calendar-check"></i> স্থাপিত: {schoolInfo.estYear} খ্রি.
                  </span>
                  <span>
                    <i className="fas fa-id-card"></i> কোড: {schoolInfo.schoolCode}
                  </span>
                  <span>
                    <i className="fas fa-map-pin"></i> ডাকঘর: {schoolInfo.postOffice}, উপজেলা: {schoolInfo.upazila}, জেলা: {schoolInfo.district}
                  </span>
                </div>
              </div>
            </div>
            <div className="header-right-badges">
              <div className="gov-badge">
                <i className="fas fa-graduation-cap"></i>
                <div className="gov-badge-text">
                  <strong>{schoolInfo.board}</strong>
                  <span>অনুমোদিত মাধ্যমিক বিদ্যালয়</span>
                </div>
              </div>
              <button className="header-cta-btn" onClick={() => openModal('admission')}>
                <i className="fas fa-file-signature"></i> অনলাইন ভর্তি ২০২৬
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* 3. NAVIGATION BAR (Sticky Menu) */}
      <nav className={`nav-bar ${isScrolled ? 'sticky-nav' : ''}`} id="navbar">
        {mobileMenuOpen && (
          <div
            className="nav-mobile-backdrop"
            onClick={closeMobileMenu}
            aria-hidden="true"
          />
        )}
        <div className="container nav-container">
          <ul className={`nav-menu ${mobileMenuOpen ? 'mobile-active show' : ''}`} id="navMenu">
            <li className="nav-drawer-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                <img
                  src="/assets/images/kbss_logo.png"
                  alt="KBSS"
                  style={{ width: '34px', height: '34px', borderRadius: '50%', background: '#fff', padding: '2px', flexShrink: 0 }}
                />
                <span style={{ fontSize: '0.88rem', fontWeight: 700, color: '#fff', lineHeight: 1.2 }}>
                  মেনু
                </span>
              </div>
              <button
                type="button"
                className="nav-drawer-close"
                onClick={closeMobileMenu}
                aria-label="Close Menu"
              >
                <i className="fas fa-times"></i>
              </button>
            </li>
            <li className="nav-item">
              <Link href="#home" className="nav-link active" onClick={closeMobileMenu}>
                <i className="fas fa-home"></i> হোম
              </Link>
            </li>
            <li className={`nav-item ${openDropdown === 'about' ? 'dropdown-open' : ''}`}>
              <button
                type="button"
                className="nav-link"
                onClick={() => toggleDropdown('about')}
                style={{ background: 'none', border: 'none', cursor: 'pointer' }}
                aria-expanded={openDropdown === 'about'}
              >
                <span>আমাদের পরিচিতি</span> <i className="fas fa-chevron-down arrow-down"></i>
              </button>
              <div className="dropdown-menu">
                <a href="#about" className="dropdown-item" onClick={closeMobileMenu}>
                  <i className="fas fa-history"></i> বিদ্যালয়ের ইতিহাস
                </a>
                <button
                  type="button"
                  onClick={() => {
                    closeMobileMenu();
                    openModal('speech_chairman');
                  }}
                  className="dropdown-item"
                  style={{ width: '100%', textAlign: 'left', background: 'none', border: 'none', cursor: 'pointer' }}
                >
                  <i className="fas fa-user-tie"></i> সভাপতির বাণী
                </button>
                <button
                  type="button"
                  onClick={() => {
                    closeMobileMenu();
                    openModal('speech_headmaster');
                  }}
                  className="dropdown-item"
                  style={{ width: '100%', textAlign: 'left', background: 'none', border: 'none', cursor: 'pointer' }}
                >
                  <i className="fas fa-user-graduate"></i> প্রধান শিক্ষকের বক্তব্য
                </button>
                <a href="#faculty" className="dropdown-item" onClick={closeMobileMenu}>
                  <i className="fas fa-chalkboard-teacher"></i> শিক্ষক ও কর্মচারীবৃন্দ
                </a>
                <a href="#why-choose" className="dropdown-item" onClick={closeMobileMenu}>
                  <i className="fas fa-award"></i> আমাদের বৈশিষ্ট্যসমূহ
                </a>
              </div>
            </li>
            <li className={`nav-item ${openDropdown === 'academic' ? 'dropdown-open' : ''}`}>
              <button
                type="button"
                className="nav-link"
                onClick={() => toggleDropdown('academic')}
                style={{ background: 'none', border: 'none', cursor: 'pointer' }}
                aria-expanded={openDropdown === 'academic'}
              >
                <span>একাডেমিক</span> <i className="fas fa-chevron-down arrow-down"></i>
              </button>
              <div className="dropdown-menu">
                <a href="#academic" className="dropdown-item" onClick={closeMobileMenu}>
                  <i className="fas fa-book-reader"></i> শ্রেণি ও পাঠ্যক্রম
                </a>
                <a href="#notices" className="dropdown-item" onClick={closeMobileMenu}>
                  <i className="fas fa-calendar-alt"></i> একাডেমিক ক্যালেন্ডার
                </a>
                <a href="#notices" className="dropdown-item" onClick={closeMobileMenu}>
                  <i className="fas fa-clock"></i> ক্লাসরুটিন ও পরীক্ষার রুটিন
                </a>
                <a href="#why-choose" className="dropdown-item" onClick={closeMobileMenu}>
                  <i className="fas fa-laptop-code"></i> ডিজিটাল ল্যাব সুবিধা
                </a>
              </div>
            </li>
            <li className={`nav-item ${openDropdown === 'admission' ? 'dropdown-open' : ''}`}>
              <button
                type="button"
                onClick={() => {
                  if (typeof window !== 'undefined' && window.innerWidth <= 992) {
                    toggleDropdown('admission');
                  } else {
                    openModal('admission');
                  }
                }}
                className="nav-link"
                style={{ background: 'none', border: 'none', cursor: 'pointer' }}
                aria-expanded={openDropdown === 'admission'}
              >
                <span>ভর্তি তথ্য</span> <i className="fas fa-chevron-down arrow-down"></i>
              </button>
              <div className="dropdown-menu">
                <button
                  type="button"
                  onClick={() => {
                    closeMobileMenu();
                    openModal('admission');
                  }}
                  className="dropdown-item"
                  style={{ width: '100%', textAlign: 'left', background: 'none', border: 'none', cursor: 'pointer' }}
                >
                  <i className="fas fa-file-alt"></i> ভর্তি বিজ্ঞপ্তি ২০২৬
                </button>
                <button
                  type="button"
                  onClick={() => {
                    closeMobileMenu();
                    openModal('admission');
                  }}
                  className="dropdown-item"
                  style={{ width: '100%', textAlign: 'left', background: 'none', border: 'none', cursor: 'pointer' }}
                >
                  <i className="fas fa-edit"></i> অনলাইনে আবেদন করুন
                </button>
                <Link href="/fees" className="dropdown-item" onClick={closeMobileMenu}>
                  <i className="fas fa-money-check-alt"></i> ফি ও যোগ্যতা
                </Link>
              </div>
            </li>
            <li className="nav-item">
              <a href="#notices" className="nav-link" onClick={closeMobileMenu}>
                <i className="fas fa-bullhorn"></i> নোটিশ বোর্ড
              </a>
            </li>
            <li className="nav-item">
              <a href="#results" className="nav-link" onClick={closeMobileMenu}>
                <i className="fas fa-poll-h"></i> ফলাফল
              </a>
            </li>
            <li className="nav-item">
              <a href="#gallery" className="nav-link" onClick={closeMobileMenu}>
                <i className="fas fa-images"></i> গ্যালারি
              </a>
            </li>
            <li className="nav-item">
              <a href="#faculty" className="nav-link" onClick={closeMobileMenu}>
                <i className="fas fa-users"></i> শিক্ষকমণ্ডলী
              </a>
            </li>
            <li className="nav-item">
              <a href="#contact" className="nav-link" onClick={closeMobileMenu}>
                <i className="fas fa-envelope"></i> যোগাযোগ
              </a>
            </li>
          </ul>

          <div className="nav-right-actions">
            <Link
              href="/student"
              prefetch={false}
              className="portal-quick-btn nav-student-btn"
              style={{
                background: '#0284c7',
                color: '#ffffff',
                fontWeight: 'bold',
                padding: '6px 12px',
                whiteSpace: 'nowrap',
              }}
            >
              <i className="fas fa-user-graduate"></i> শিক্ষার্থী পোর্টাল
            </Link>
            <button
              className="nav-search-trigger"
              onClick={() => {
                closeMobileMenu();
                const el = document.getElementById('notices');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
                const search = document.getElementById('noticeSearchInput');
                if (search) search.focus();
              }}
              title="নোটিশ খুঁজুন"
            >
              <i className="fas fa-search"></i>
            </button>
            <button
              className="mobile-menu-btn"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle Menu"
              aria-expanded={mobileMenuOpen}
            >
              <i className={mobileMenuOpen ? 'fas fa-times' : 'fas fa-bars'}></i>
            </button>
          </div>
        </div>
      </nav>
    </>
  );
}
