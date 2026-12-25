import React from 'react';

/**
 * Static Footer placeholder — replace freely with your custom design.
 */
export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-neutral-200 bg-neutral-50/50">
      <div className="max-w-5xl mx-auto px-6 py-10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-neutral-500">
        <span>&copy; {new Date().getFullYear()} Design Portfolio. All rights reserved.</span>
        <span>Built with Entity-Driven Block CMS</span>
      </div>
    </footer>
  );
};
