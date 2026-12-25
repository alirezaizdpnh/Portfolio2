import React from 'react';

/**
 * Static AboutSection placeholder — replace freely with your custom design.
 */
export const AboutSection: React.FC = () => {
  return (
    <section id="about" className="max-w-5xl mx-auto px-6 py-20">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        <div className="md:col-span-4">
          <span className="text-xs uppercase tracking-widest text-neutral-500">About</span>
          <h2 className="text-2xl font-semibold tracking-tight text-neutral-900 mt-1">
            Background
          </h2>
        </div>
        <div className="md:col-span-8 space-y-4 text-neutral-600 leading-relaxed">
          <p>
            Static placeholder for your biography, skills, and contact links. Because this section
            is isolated in{' '}
            <code className="text-sm bg-neutral-100 px-1.5 py-0.5 rounded">
              src/components/public/AboutSection.tsx
            </code>
            , you can completely redesign it without affecting your CMS or case study data.
          </p>
        </div>
      </div>
    </section>
  );
};
