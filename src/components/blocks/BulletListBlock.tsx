import React from 'react';
import { BulletListBlockData } from '../../types/portfolio';

export const BulletListBlock: React.FC<{ block: BulletListBlockData }> = ({ block }) => {
  const dirClass = block.dir === 'rtl' ? 'dir-rtl text-right' : 'dir-ltr text-left';

  return (
    <div className={`space-y-3 ${dirClass}`}>
      {block.title && (
        <h4 className="text-base font-semibold text-neutral-900">{block.title}</h4>
      )}
      <ul className="space-y-2.5 text-neutral-700">
        {block.items.map((item, idx) => (
          <li key={idx} className="flex items-start gap-3">
            <span className="mt-2 h-1.5 w-1.5 rounded-full bg-neutral-900 shrink-0" />
            <span className="text-base leading-relaxed">{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
};
