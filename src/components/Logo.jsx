import React from 'react';

// Vector logo: SVG heart (zoom par blur nahi) + "Amour" letters jo ek-ek
// karke rise+fade hote hain. Heart ka halka dhak-dhak pulse CSS me hai.
export default function Logo({ heart = 30, className = '' }) {
  return (
    <span className={'logo ' + className} aria-label="Amour">
      <svg className="logo-heart" width={heart} height={heart} viewBox="0 0 128 128" aria-hidden="true">
        <path d="M64 98C40 82 24 68 24 50c0-12 9-21 20-21 8 0 15 4 20 11 5-7 12-11 20-11 11 0 20 9 20 21 0 18-16 32-40 48z" fill="currentColor" />
      </svg>
      <span className="logo-word" aria-hidden="true">
        {'Amour'.split('').map((ch, i) => (
          <span key={i} className="ltr" style={{ '--i': i }}>{ch}</span>
        ))}
      </span>
    </span>
  );
}
