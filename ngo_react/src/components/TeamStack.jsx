import React, { useState } from 'react';
import { Link } from 'react-router-dom';

export default function TeamStack({ members }) {
  const [hoveredId, setHoveredId] = useState(null);
  const [mouseOffsets, setMouseOffsets] = useState({ x: 0, rotate: 0 });

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const half = rect.width / 2;
    const offset = x - half;
    const percent = offset / half;

    setMouseOffsets({
      x: percent * 30,
      rotate: percent * 25,
    });
  };

  const handleMouseLeave = () => {
    setHoveredId(null);
    setMouseOffsets({ x: 0, rotate: 0 });
  };

  if (!members || members.length === 0) return null;

  return (
    <div className="team-avatar-stack">
      {members.map((member, index) => {
        const isHovered = hoveredId === index;
        const targetLink =
          member.link !== undefined
            ? member.link
            : (member.name === 'Arnold Nicholas' || member.role?.includes('Child Protection')
              ? '/child-protection'
              : null);

        const content = (
          <div
            className="team-avatar-item"
            onMouseEnter={() => setHoveredId(index)}
            onMouseLeave={handleMouseLeave}
            onMouseMove={handleMouseMove}
            onClick={member.onClick}
            role={member.onClick ? 'button' : undefined}
            tabIndex={member.onClick ? 0 : undefined}
            onKeyDown={member.onClick ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                member.onClick();
              }
            } : undefined}
            style={{
              zIndex: isHovered ? 50 : 10 + index,
              cursor: (targetLink || member.onClick) ? 'pointer' : 'default',
            }}
          >
            {/* Tooltip */}
            <div
              className={`team-tooltip ${isHovered ? 'visible' : ''}`}
              style={{
                transform: isHovered
                  ? `translateX(calc(-50% + ${mouseOffsets.x}px)) rotate(${mouseOffsets.rotate}deg) scale(1)`
                  : 'translateX(-50%) rotate(0deg) scale(0.9)',
              }}
            >
              <div className="tooltip-inner">
                <div className="tooltip-line primary"></div>
                <div className="tooltip-line secondary"></div>
                {member.hideName ? (
                  <span className="tooltip-name">{member.title || 'Child Right Advocacy'}</span>
                ) : member.name ? (
                  <span className="tooltip-name">{member.name}</span>
                ) : null}
                <span className="tooltip-role">{member.role}</span>
                {targetLink ? (
                  <span style={{ fontSize: '0.7rem', color: '#C4B5FD', marginTop: '0.2rem', display: 'block', fontWeight: 700 }}>
                    View Advocate Profile ➔
                  </span>
                ) : (
                  <span style={{ fontSize: '0.7rem', color: '#C4B5FD', marginTop: '0.2rem', display: 'block', fontWeight: 600 }}>
                    ✦ Child Right Advocacy
                  </span>
                )}
              </div>
            </div>

            {/* Avatar Image */}
            <img
              src={member.image}
              alt={member.name || member.title || member.role || 'Team member'}
              className="team-avatar-img"
            />
          </div>
        );

        return targetLink ? (
          <Link key={index} to={targetLink} style={{ textDecoration: 'none' }}>
            {content}
          </Link>
        ) : (
          <React.Fragment key={index}>{content}</React.Fragment>
        );
      })}
    </div>
  );
}
