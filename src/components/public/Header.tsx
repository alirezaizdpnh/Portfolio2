import React from 'react';
import { Link } from 'react-router-dom';

/**
 * Static Header placeholder — replace freely with your custom portfolio design.
 */
export const Header: React.FC = () => {
  return (
    <header className="border-b border-neutral-200 bg-white/90 backdrop-blur sticky top-0 z-30">
      <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link to="/" className="font-semibold tracking-tight text-neutral-900">
          STUDIO / PORTFOLIO
        </Link>
        <nav className="flex items-center gap-6 text-sm text-neutral-600">
          <a href="/#case-studies" className="hover:text-neutral-900 transition-colors">
            Work
          </a>
          <a href="/#about" className="hover:text-neutral-900 transition-colors">
            About
          </a>
          <Link
            to="/admin"
            className="text-xs px-2.5 py-1 rounded border border-neutral-200 text-neutral-500 hover:border-neutral-400 hover:text-neutral-900 transition-colors"
          >
            CMS
          </Link>
        </nav>
      </div>
    </header>
  );
};
