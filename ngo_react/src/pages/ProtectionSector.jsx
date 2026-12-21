import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  protectionIntro,
  protectionPillars,
  protectionCta,
  protectionMedia,
} from '../data/protectionSector';
import '../styles/protection-sector.css';

export default function ProtectionSector() {
  const [searchParams] = useSearchParams();
  const [activeArea, setActiveArea] = useState(null);
  const [activePhotoIndex, setActivePhotoIndex] = useState(null);

  const photos = protectionMedia.photos;
  const activePhoto = activePhotoIndex !== null ? photos[activePhotoIndex] : null;

  const scrollToArea = (id) => {
    const el = document.getElementById(id);
    if (el) {
      setActiveArea(id);
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  useEffect(() => {
    const area = searchParams.get('area');
    if (!area) return;
    const isValid = protectionPillars.some((p) => p.id === area);
    if (!isValid) return;

    setActiveArea(area);
    const timer = setTimeout(() => {
      document.getElementById(area)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 150);
    return () => clearTimeout(timer);
  }, [searchParams]);

  // Lightbox keyboard controls & background scroll lock
  useEffect(() => {
    if (activePhotoIndex === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e) => {
      if (e.key === 'Escape') setActivePhotoIndex(null);
      else if (e.key === 'ArrowRight') {
        setActivePhotoIndex((prev) => (prev + 1) % photos.length);
      } else if (e.key === 'ArrowLeft') {
        setActivePhotoIndex((prev) => (prev - 1 + photos.length) % photos.length);
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [activePhotoIndex, photos.length]);

  const showPrevPhoto = (e) => {
    e.stopPropagation();
    setActivePhotoIndex((prev) => (prev - 1 + photos.length) % photos.length);
  };

  const showNextPhoto = (e) => {
    e.stopPropagation();
    setActivePhotoIndex((prev) => (prev + 1) % photos.length);
  };

  return (
    <div className="ps-page">
      {/* ── Hero Section ── */}
      <section
        className="ps-hero hero-has-bg"
        style={{ backgroundImage: `url(${protectionMedia.video.poster})` }}
      >
        <div className="ps-hero-glow ps-hero-glow-1" aria-hidden="true"></div>
        <div className="ps-hero-glow ps-hero-glow-2" aria-hidden="true"></div>

        <div className="container ps-hero-inner">
          <nav className="ps-breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <span aria-hidden="true">/</span>
            <span className="ps-breadcrumb-current">Protection Sector</span>
          </nav>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="ps-hero-content"
          >
            <span className="ps-hero-badge">
              <i className="fas fa-shield-alt"></i> {protectionIntro.badge}
            </span>
            <h1>{protectionIntro.title}</h1>
            <p className="ps-hero-lead">{protectionIntro.lead}</p>
            <p className="ps-hero-desc">{protectionIntro.description}</p>

            <div className="ps-hero-actions">
              <button
                type="button"
                className="ps-btn-light"
                onClick={() => scrollToArea('need-help')}
              >
                <i className="fas fa-phone-alt"></i> Seek Confidential Support
              </button>
              <button
                type="button"
                className="ps-btn-outline-light"
                onClick={() => scrollToArea('field-media')}
              >
                <i className="fas fa-play-circle"></i> Field Photos &amp; Video
              </button>
              <Link
                to={protectionCta.partner.link}
                className="ps-btn-outline-light"
              >
                <i className="fas fa-handshake"></i> Partner With Us
              </Link>
              <Link to="/child-protection" className="ps-btn-outline-light">
                <i className="fas fa-children"></i> Child Protection Advocate
              </Link>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="ps-hero-principles"
          >
            <div className="ps-principle-chip">
              <i className="fas fa-heart"></i>
              <span>Survivor-Centered</span>
            </div>
            <div className="ps-principle-chip">
              <i className="fas fa-lock"></i>
              <span>Confidential &amp; Safe</span>
            </div>
            <div className="ps-principle-chip">
              <i className="fas fa-ban"></i>
              <span>Zero Tolerance for SEA</span>
            </div>
            <div className="ps-principle-chip">
              <i className="fas fa-people-group"></i>
              <span>Community-Driven</span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── Quick Navigation Bar ── */}
      <section className="ps-jump-section" aria-label="Protection Sector Areas">
        <div className="container">
          <div className="ps-jump-header">
            <span>Jump to a Protection Area ({protectionPillars.length})</span>
          </div>
          <div className="ps-jump-pills">
            {protectionPillars.map((pillar) => (
              <button
                key={pillar.id}
                type="button"
                className={`ps-jump-pill${activeArea === pillar.id ? ' active' : ''}`}
                onClick={() => scrollToArea(pillar.id)}
              >
                <span className="ps-jump-num">{pillar.number}</span>
                <span>{pillar.shortTitle}</span>
              </button>
            ))}
            <button
              type="button"
              className="ps-jump-pill ps-jump-pill-media"
              onClick={() => scrollToArea('field-media')}
            >
              <i className="fas fa-images" aria-hidden="true"></i>
              <span>Field Photos &amp; Video</span>
            </button>
          </div>
        </div>
      </section>

      {/* ── Full 11 Pillar Detail Sections ── */}
      <section className="ps-details-section">
        <div className="container">
          <div className="ps-details-list">
            {protectionPillars.map((pillar, idx) => (
              <motion.article
                key={pillar.id}
                id={pillar.id}
                className={`ps-detail-card${activeArea === pillar.id ? ' highlighted' : ''}`}
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.45, delay: Math.min((idx % 3) * 0.05, 0.15) }}
              >
                <div className="ps-detail-aside">
                  <div className="ps-detail-icon" aria-hidden="true">
                    <i className={pillar.icon}></i>
                  </div>
                  <span className="ps-detail-number">{pillar.number}</span>
                </div>

                <div className="ps-detail-body">
                  <h2>
                    <span className="ps-detail-heading-index">{Number(pillar.number)}.</span>{' '}
                    {pillar.fullTitle}
                  </h2>
                  <p>{pillar.detail}</p>
                  {pillar.id === 'child-protection' && (
                    <div className="ps-detail-extra">
                      <Link to="/child-protection" className="ps-inline-link">
                        Meet our Lead Child Right Advocate (Arnold Nicholas){' '}
                        <i className="fas fa-arrow-right" aria-hidden="true"></i>
                      </Link>
                    </div>
                  )}
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* ── Field Action Documentary: Video + 7 Photos ── */}
      <section id="field-media" className="ps-media-section">
        <div className="container">
          <div className="ps-media-header">
            <span className="ps-eyebrow">
              <i className="fas fa-camera-retro"></i> {protectionMedia.eyebrow}
            </span>
            <h2>{protectionMedia.title}</h2>
            <p>{protectionMedia.description}</p>
          </div>

          {/* Featured Video Highlight */}
          <motion.div
            className="ps-video-showcase"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.55 }}
          >
            <div className="ps-video-frame">
              <video
                src={protectionMedia.video.src}
                poster={protectionMedia.video.poster}
                controls
                playsInline
                preload="metadata"
                className="ps-video-el"
              >
                Your browser does not support embedded videos.
              </video>
            </div>
            <div className="ps-video-info">
              <span className="ps-media-badge">
                <i className="fas fa-video"></i> {protectionMedia.video.badge}
              </span>
              <h3>{protectionMedia.video.title}</h3>
              <p>{protectionMedia.video.caption}</p>
              <div className="ps-video-meta">
                <span>
                  <i className="fas fa-map-marker-alt"></i> Sokoto State, Nigeria
                </span>
                <span>
                  <i className="fas fa-calendar-alt"></i> December 2026
                </span>
              </div>
            </div>
          </motion.div>

          {/* 7-Photo Gallery Grid */}
          <div className="ps-media-grid">
            {photos.map((photo, idx) => (
              <motion.div
                key={photo.id}
                className={`ps-photo-card${photo.featured ? ' ps-photo-card-featured' : ''}`}
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-30px' }}
                transition={{ duration: 0.45, delay: Math.min((idx % 3) * 0.06, 0.18) }}
                onClick={() => setActivePhotoIndex(idx)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setActivePhotoIndex(idx);
                  }
                }}
                aria-label={`Open photo: ${photo.title}`}
              >
                <div className="ps-photo-img-wrap">
                  <img src={photo.src} alt={photo.title} loading="lazy" />
                  <span className="ps-photo-badge">{photo.badge}</span>
                  <div className="ps-photo-hover">
                    <i className="fas fa-search-plus" aria-hidden="true"></i>
                    <span>View Photo</span>
                  </div>
                </div>
                <div className="ps-photo-body">
                  <h3>{photo.title}</h3>
                  <p>{photo.caption}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Need Help or Want to Partner With Us? ── */}
      <section id="need-help" className="ps-cta-section">
        <div className="container">
          <div className="ps-cta-header">
            <span className="ps-cta-eyebrow">Take Action · Safe &amp; Confidential</span>
            <h2>{protectionCta.heading}</h2>
          </div>

          <div className="ps-cta-grid">
            {/* Seek Confidential Support */}
            <div className="ps-cta-card ps-cta-support">
              <div className="ps-cta-card-icon" aria-hidden="true">
                <i className="fas fa-headset"></i>
              </div>
              <h3>{protectionCta.support.title}</h3>
              <p>{protectionCta.support.text}</p>
              <div className="ps-cta-card-actions">
                <a href={protectionCta.support.phoneHref} className="ps-btn-primary">
                  <i className="fas fa-phone-alt"></i> Helpline: {protectionCta.support.phoneDisplay}
                </a>
                <Link to={protectionCta.support.link} className="ps-btn-secondary">
                  <i className="fas fa-envelope-open-text"></i> Confidential Referral Form
                </Link>
              </div>
            </div>

            {/* Partner With Us */}
            <div className="ps-cta-card ps-cta-partner">
              <div className="ps-cta-card-icon" aria-hidden="true">
                <i className="fas fa-handshake"></i>
              </div>
              <h3>{protectionCta.partner.title}</h3>
              <p>{protectionCta.partner.text}</p>
              <div className="ps-cta-card-actions">
                <Link to={protectionCta.partner.link} className="ps-btn-light">
                  <i className="fas fa-paper-plane"></i> Explore Joint Initiatives
                </Link>
                <Link to="/programs" className="ps-btn-outline-light">
                  <i className="fas fa-layer-group"></i> View All Programs
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Photo Lightbox Modal ── */}
      <AnimatePresence>
        {activePhoto && (
          <motion.div
            className="ps-lightbox-overlay"
            role="dialog"
            aria-modal="true"
            aria-label={activePhoto.title}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActivePhotoIndex(null)}
          >
            <motion.div
              className="ps-lightbox-dialog"
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                className="ps-lightbox-close"
                onClick={() => setActivePhotoIndex(null)}
                aria-label="Close photo viewer"
              >
                <i className="fas fa-times"></i>
              </button>

              <div className="ps-lightbox-media">
                <button
                  type="button"
                  className="ps-lightbox-nav prev"
                  onClick={showPrevPhoto}
                  aria-label="Previous photo"
                >
                  <i className="fas fa-chevron-left"></i>
                </button>
                <img src={activePhoto.src} alt={activePhoto.title} />
                <button
                  type="button"
                  className="ps-lightbox-nav next"
                  onClick={showNextPhoto}
                  aria-label="Next photo"
                >
                  <i className="fas fa-chevron-right"></i>
                </button>
              </div>

              <div className="ps-lightbox-caption">
                <div className="ps-lightbox-meta">
                  <span className="ps-media-badge">{activePhoto.badge}</span>
                  <span className="ps-lightbox-count">
                    {activePhotoIndex + 1} / {photos.length}
                  </span>
                </div>
                <h3>{activePhoto.title}</h3>
                <p>{activePhoto.caption}</p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
