'use client';

import React, { useState, useEffect } from 'react';
import Header from '@/components/Header';
import Ticker from '@/components/Ticker';
import HeroSlider from '@/components/HeroSlider';
import QuickCards from '@/components/QuickCards';
import AboutSection from '@/components/AboutSection';
import SpeechesSection from '@/components/SpeechesSection';
import NoticeBoard from '@/components/NoticeBoard';
import FastFactsSidebar from '@/components/FastFactsSidebar';
import FeaturesSection from '@/components/FeaturesSection';
import StatsSection from '@/components/StatsSection';
import AcademicSection from '@/components/AcademicSection';
import ResultsSection from '@/components/ResultsSection';
import GallerySection from '@/components/GallerySection';
import FacultySection from '@/components/FacultySection';
import ContactSection from '@/components/ContactSection';
import Footer from '@/components/Footer';

// Modals
import AdmissionModal from '@/components/Modals/AdmissionModal';
import NoticeModal from '@/components/Modals/NoticeModal';
import SpeechModal from '@/components/Modals/SpeechModal';
import LightboxModal from '@/components/Modals/LightboxModal';

export default function HomePage() {
  const [showBackToTop, setShowBackToTop] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 400) {
        setShowBackToTop(true);
      } else {
        setShowBackToTop(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <main className="main-wrapper">
      {/* Header & Sticky Nav */}
      <Header />

      {/* Marquee Breaking Ticker */}
      <Ticker />

      {/* Hero Carousel */}
      <HeroSlider />

      {/* Quick Access Floating Cards */}
      <QuickCards />

      {/* Welcome & About Section */}
      <AboutSection />

      {/* Speeches: Chairman & Headmaster */}
      <SpeechesSection />

      {/* Notices & Sidebar Section */}
      <section className="section-padding notice-section" id="notices">
        <div className="container">
          <div className="section-header">
            <span className="section-tag">হালনাগাদ তথ্য</span>
            <h2 className="section-title">ডিজিটাল নোটিশ বোর্ড ও পরিপত্র</h2>
            <p className="section-subtitle">
              বিদ্যালয়ের সাম্প্রতিক বিজ্ঞপ্তি, পরীক্ষার সময়সূচি, ছুটির ক্যালেন্ডার ও প্রশাসনিক তথ্য
            </p>
          </div>

          <div className="notice-section-grid">
            <NoticeBoard />
            <FastFactsSidebar />
          </div>
        </div>
      </section>

      {/* Why Choose Us / Institutional Features */}
      <FeaturesSection />

      {/* Animated Statistics Counter */}
      <StatsSection />

      {/* Academic Curriculum */}
      <AcademicSection />

      {/* Online Results Portal */}
      <ResultsSection />

      {/* Campus Gallery */}
      <GallerySection />

      {/* Teachers & Faculty Directory */}
      <FacultySection />

      {/* Contact & Map Section */}
      <ContactSection />

      {/* Footer & Dev Profile */}
      <Footer />

      {/* Modals */}
      <AdmissionModal />
      <NoticeModal />
      <SpeechModal />
      <LightboxModal />

      {/* Back to Top */}
      {showBackToTop && (
        <button
          className="back-to-top visible"
          onClick={scrollToTop}
          aria-label="Back to Top"
          style={{ opacity: 1, visibility: 'visible' }}
        >
          <i className="fas fa-chevron-up"></i>
        </button>
      )}
    </main>
  );
}
