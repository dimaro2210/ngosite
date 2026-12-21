import React from 'react';
import { Link } from 'react-router-dom';
import { protectionIntro, protectionPillars } from '../data/protectionSector';
import '../styles/protection-sector.css';

export default function ProtectionSectorGrid() {
  return (
    <section className="ps-home-section section-padding" id="protection-sector">
      <div className="container">
        <div className="section-header ps-home-header" data-reveal="up">
          <span className="ps-eyebrow">
            <i className="fas fa-shield-alt"></i> {protectionIntro.badge}
          </span>
          <h2>{protectionIntro.title}</h2>
          <p className="ps-home-lead">{protectionIntro.lead}</p>
          <p className="ps-home-sub">{protectionIntro.description}</p>
        </div>

        <div className="ps-overview-grid">
          {protectionPillars.map((pillar, idx) => (
            <Link
              key={pillar.id}
              to={`/protection-sector?area=${pillar.id}`}
              className="ps-overview-card"
              data-reveal="up"
              data-reveal-delay={String(((idx % 3) + 1) * 70)}
            >
              <div className="ps-overview-card-top">
                <div className="ps-icon-badge" aria-hidden="true">
                  <i className={pillar.icon}></i>
                </div>
                <span className="ps-pillar-num">{pillar.number}</span>
              </div>
              <h3>{pillar.shortTitle}</h3>
              <p>{pillar.summary}</p>
              <span className="ps-card-link">
                Read more <i className="fas fa-arrow-right" aria-hidden="true"></i>
              </span>
            </Link>
          ))}

          {/* 12th slot CTA card to balance the 3-column desktop grid */}
          <Link
            to="/protection-sector"
            className="ps-overview-card ps-overview-cta-card"
            data-reveal="up"
            data-reveal-delay="210"
          >
            <div className="ps-overview-cta-inner">
              <span className="ps-cta-pill">
                <i className="fas fa-lock"></i> Confidential &amp; Safe
              </span>
              <h3>Explore the Full Protection Sector</h3>
              <p>
                View all 11 protection pillars, reach our confidential helpline in Sokoto, or partner with Saferplace Initiative.
              </p>
              <span className="ps-cta-btn-inline">
                View Full Detail Page <i className="fas fa-arrow-right" aria-hidden="true"></i>
              </span>
            </div>
          </Link>
        </div>
      </div>
    </section>
  );
}
