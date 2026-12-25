import React from 'react';
import { StepListBlockData } from '../../types/portfolio';

export const StepListBlock: React.FC<{ block: StepListBlockData }> = ({ block }) => {
  const dirClass = block.dir === 'rtl' ? 'dir-rtl text-right' : 'dir-ltr text-left';

  return (
    <div className={`space-y-4 ${dirClass}`}>
      {block.title && (
        <h4 className="text-base font-semibold text-neutral-900">{block.title}</h4>
      )}
      <ol className="space-y-4">
        {block.steps.map((step, idx) => (
          <li
            key={step.id}
            className="flex items-start gap-4 p-4 border border-neutral-200 rounded-lg bg-neutral-50/50"
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-neutral-900 text-xs font-semibold text-neutral-900">
              {String(idx + 1).padStart(2, '0')}
            </span>
            <div className="space-y-1">
              <h5 className="font-semibold text-neutral-900">{step.heading}</h5>
              {step.description && (
                <p className="text-sm leading-relaxed text-neutral-600">{step.description}</p>
              )}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
};
