'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useSchool } from '@/context/SchoolContext';

export default function HeroSlider() {
  const { slides, openModal } = useSchool();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (slides.length <= 1 || isPaused) return;
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5500);
    return () => clearInterval(interval);
  }, [slides.length, isPaused]);

  if (!slides || slides.length === 0) return null;

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  return (
    <section
      className="hero-slider-section"
      id="home"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="slider-container">
        {slides.map((slide, idx) => (
          <div key={slide.id} className={`slide ${idx === currentSlide ? 'active' : ''}`}>
            <img src={slide.image} alt={slide.titlePrefix} className="slide-img" />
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
      <button className="slider-control slider-prev" onClick={prevSlide} aria-label="Previous Slide">
        <i className="fas fa-chevron-left"></i>
      </button>
      <button className="slider-control slider-next" onClick={nextSlide} aria-label="Next Slide">
        <i className="fas fa-chevron-right"></i>
      </button>

      {/* Slider Dots */}
      <div className="slider-dots">
        {slides.map((_, idx) => (
          <button
            key={idx}
            className={`slider-dot ${idx === currentSlide ? 'active' : ''}`}
            onClick={() => setCurrentSlide(idx)}
            aria-label={`Slide ${idx + 1}`}
          />
        ))}
      </div>
    </section>
  );
}
