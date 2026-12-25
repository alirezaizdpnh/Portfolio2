import React from 'react';
import { HeadingBlockData } from '../../types/portfolio';

export const HeadingBlock: React.FC<{ block: HeadingBlockData }> = ({ block }) => {
  const dirClass = block.dir === 'rtl' ? 'dir-rtl text-right' : 'dir-ltr text-left';

  if (block.level === 'h3') {
    return (
      <h3 className={`text-xl md:text-2xl font-semibold tracking-tight text-neutral-900 ${dirClass}`}>
        {block.text}
      </h3>
    );
  }

  return (
    <h2 className={`text-2xl md:text-3xl font-semibold tracking-tight text-neutral-900 pt-4 ${dirClass}`}>
      {block.text}
    </h2>
  );
};
