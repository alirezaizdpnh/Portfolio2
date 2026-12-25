import React from 'react';
import { ParagraphBlockData } from '../../types/portfolio';

export const ParagraphBlock: React.FC<{ block: ParagraphBlockData }> = ({ block }) => {
  const dirClass = block.dir === 'rtl' ? 'dir-rtl text-right' : 'dir-ltr text-left';

  return (
    <p className={`text-base md:text-lg leading-relaxed text-neutral-700 whitespace-pre-line ${dirClass}`}>
      {block.text}
    </p>
  );
};
