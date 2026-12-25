'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useSchool } from '@/context/SchoolContext';

export default function HeroSlider() {
  const { slides, openModal } = useSchool();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const slideCount = slides?.length || 0;

  // Keep slide index valid if Supabase returns fewer slides than initial cache
  useEffect(() => {
    if (slideCount > 0 && currentSlide >= slideCount) {
      setCurrentSlide(0);
    }
  }, [slideCount, currentSlide]);

  // Reliable auto-advance (never stuck paused on touch devices)
  useEffect(() => {
    if (slideCount <= 1 || isPaused) return;
    const interval = window.setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slideCount);
    }, 4500);
    return () => window.clearInterval(interval);
  }, [slideCount, isPaused, currentSlide]);

  // Resume auto-slide when returning to the browser tab
  useEffect(() => {
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        setIsPaused(false);
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, []);

  if (!slides || slideCount === 0) return null;

  const canHoverPause = () =>
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  const activeIndex = currentSlide >= slideCount ? 0 : currentSlide;

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slideCount);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + slideCount) % slideCount);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || slideCount <= 1) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const diff = touchStartX.current - endX;
    touchStartX.current = null;
    if (Math.abs(diff) > 45) {
      if (diff > 0) nextSlide();
      else prevSlide();
    }
  };

  return (
    <section
      className="hero-slider-section"
      id="home"
      onMouseEnter={() => {
        if (canHoverPause()) setIsPaused(true);
      }}
      onMouseLeave={() => {
        if (canHoverPause()) setIsPaused(false);
      }}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div className="slider-container">
        {slides.map((slide, idx) => (
          <div key={slide.id} className={`slide ${idx === activeIndex ? 'active' : ''}`}>
            <img
              src={slide.image}
              alt={slide.titlePrefix}
              className="slide-img"
              loading={idx === 0 ? 'eager' : 'lazy'}
              decoding="async"
              onError={(e) => {
                const target = e.currentTarget;
                if (!target.dataset.fallbackApplied) {
                  target.dataset.fallbackApplied = '1';
                  target.src = '/assets/images/building1.jpg';
                }
              }}
            />
            <div className="slide-overlay">
              <div className="container">
                <div className="slide-caption">
                  <span className="slide-tag">{slide.tag}</span>
                  <h2 className="slide-title">
                    {slide.titlePrefix} <span>{slide.titleHighlight}</span>
                  </h2>
                  <p className="slide-desc">{slide.desc}</p>
                  <div className="slide-btn-group">
                    {slide.btn1Link === '#admission' ? (
                      <button className="btn-primary-red" onClick={() => openModal('admission')}>
                        <i className="fas fa-user-plus"></i> {slide.btn1Text}
                      </button>
                    ) : (
                      <a href={slide.btn1Link} className="btn-primary-red">
                        <i className="fas fa-arrow-right"></i> {slide.btn1Text}
                      </a>
                    )}
                    <a href={slide.btn2Link} className="btn-outline-white">
                      <i className="fas fa-info-circle"></i> {slide.btn2Text}
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Slider Controls */}
      <button type="button" className="slider-control slider-prev" onClick={prevSlide} aria-label="Previous Slide">
        <i className="fas fa-chevron-left"></i>
      </button>
      <button type="button" className="slider-control slider-next" onClick={nextSlide} aria-label="Next Slide">
        <i className="fas fa-chevron-right"></i>
      </button>

      {/* Slider Dots */}
      <div className="slider-dots">
        {slides.map((_, idx) => (
          <button
            type="button"
            key={idx}
            className={`slider-dot ${idx === activeIndex ? 'active' : ''}`}
            onClick={() => setCurrentSlide(idx)}
            aria-label={`Slide ${idx + 1}`}
          />
        ))}
      </div>
    </section>
  );
}
