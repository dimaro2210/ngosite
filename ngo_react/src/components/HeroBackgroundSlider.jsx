import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

const BASE = import.meta.env.BASE_URL;

const heroSlides = [
  {
    id: 1,
    image: `${BASE}images/wash_commission/wash_project_signboard.jpg`,
    tag: 'WASH & Sanitation',
    title: 'WASH Project — School Sanitation',
    location: 'Nana Girls School, Sokoto South LGA'
  },
  {
    id: 2,
    image: `${BASE}images/mnchw_gusau/mnchw_emir_address.jpg`,
    tag: 'Maternal & Child Health',
    title: 'MNCHW 2026 Flag-Off Ceremony',
    location: 'Emir Palace, Gusau'
  },
  {
    id: 3,
    image: `${BASE}images/dignity_kits/dignity_idp_women_carrying.jpg`,
    tag: 'Protection & Dignity',
    title: 'UNICEF Dignity Kits Distribution',
    location: 'IDP Communities, Sokoto'
  },
  {
    id: 4,
    image: `${BASE}images/hepatitis_day/hepatitis_screening_queue.jpg`,
    tag: 'Community Screening',
    title: 'World Hepatitis Day Screening',
    location: 'Community Outreach, Sokoto'
  },
  {
    id: 5,
    image: `${BASE}images/capacity_building/workshop_group_banner.jpg`,
    tag: 'Youth Leadership',
    title: 'Capacity Building & WASH Training',
    location: 'Hygiene Promotion Workshop'
  },
  {
    id: 6,
    image: `${BASE}images/reproductive_health/rh_community_outdoors_group.jpg`,
    tag: 'Grassroots Outreach',
    title: 'Reproductive Health Outreach',
    location: 'Community Sensitization, Sokoto'
  }
];

export default function HeroBackgroundSlider() {
  const [current, setCurrent] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const autoPlayRef = useRef(null);

  const nextSlide = useCallback(() => {
    setCurrent((prev) => (prev + 1) % heroSlides.length);
  }, []);

  const prevSlide = useCallback(() => {
    setCurrent((prev) => (prev - 1 + heroSlides.length) % heroSlides.length);
  }, []);

  useEffect(() => {
    if (!isPaused) {
      autoPlayRef.current = setInterval(nextSlide, 5500);
    }
    return () => {
      if (autoPlayRef.current) clearInterval(autoPlayRef.current);
    };
  }, [isPaused, nextSlide]);

  const activeSlide = heroSlides[current];

  return (
    <section
      className="ngo-hero"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      aria-label="Saferplace Initiative Hero"
    >
      {/* ── Background Slideshow with Smooth Crossfade & Ken Burns Zoom ── */}
      <div className="ngo-hero-bg-slides" aria-hidden="true">
        {heroSlides.map((slide, index) => (
          <div
            key={slide.id}
            className={`ngo-hero-bg-slide ${index === current ? 'active' : ''}`}
            style={{ backgroundImage: `url(${slide.image})` }}
          />
        ))}
      </div>

      {/* ── Balanced Gradient & Vignette Overlays ── */}
      <div className="ngo-hero-overlay" aria-hidden="true"></div>
      <div className="ngo-hero-vignette" aria-hidden="true"></div>

      {/* ── Smooth Animated Caption Overlay ── */}
      <div
        className="container"
        style={{
          position: 'relative',
          zIndex: 10,
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '62vh',
        }}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={activeSlide.id}
            className="ngo-hero-caption-wrap"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          >
            <span className="ngo-hero-pill">
              <span className="hero-pulse-dot" aria-hidden="true"></span>
              {activeSlide.tag}
            </span>
            <h1 className="ngo-hero-title">{activeSlide.title}</h1>
            <p className="ngo-hero-location">
              <i className="fas fa-map-marker-alt" style={{ color: '#D8B4FE' }} aria-hidden="true"></i>
              {activeSlide.location}
            </p>
            <div className="ngo-hero-actions">
              <Link to="/protection-sector" className="ngo-hero-btn-primary">
                <i className="fas fa-shield-heart" aria-hidden="true"></i>
                Protection Sector
              </Link>
              <Link
                to="/contact?subject=Government%20%26%20Institutional%20Partnership"
                className="ngo-hero-btn-secondary"
              >
                <i className="fas fa-handshake" aria-hidden="true"></i>
                Partner With Us
              </Link>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* ── Minimal Slide Navigation Dots ── */}
      <div className="ngo-hero-controls" aria-label="Hero slideshow controls">
        <button
          type="button"
          className="ngo-hero-arrow"
          onClick={prevSlide}
          aria-label="Previous slide"
        >
          <i className="fas fa-chevron-left" aria-hidden="true"></i>
        </button>
        {heroSlides.map((slide, idx) => (
          <button
            key={slide.id}
            type="button"
            className={`ngo-hero-dot${idx === current ? ' active' : ''}`}
            onClick={() => setCurrent(idx)}
            aria-label={`Go to slide ${idx + 1}: ${slide.title}`}
            aria-current={idx === current ? 'true' : undefined}
          />
        ))}
        <button
          type="button"
          className="ngo-hero-arrow"
          onClick={nextSlide}
          aria-label="Next slide"
        >
          <i className="fas fa-chevron-right" aria-hidden="true"></i>
        </button>
      </div>
    </section>
  );
}
