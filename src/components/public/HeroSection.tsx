import React from 'react';

/**
 * Static HeroSection placeholder — replace freely with your custom design.
 */
export const HeroSection: React.FC = () => {
  return (
    <section className="max-w-5xl mx-auto px-6 py-20 md:py-28 border-b border-neutral-200">
      <div className="max-w-2xl space-y-5">
        <span className="inline-block text-xs uppercase tracking-widest text-neutral-500">
          UI/UX & Graphic Designer
        </span>
        <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-neutral-900 leading-[1.15]">
          Designing structured digital products and visual systems.
        </h1>
        <p className="text-base md:text-lg text-neutral-600 leading-relaxed">
          Clean wireframe placeholder for your static homepage hero. Replace this component in{' '}
          <code className="text-sm bg-neutral-100 px-1.5 py-0.5 rounded">
            src/components/public/HeroSection.tsx
          </code>
          .
        </p>
      </div>
    </section>
  );
};
