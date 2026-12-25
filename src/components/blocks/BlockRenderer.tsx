import React from 'react';
import { ContentBlock } from '../../types/portfolio';
import { HeadingBlock } from './HeadingBlock';
import { ParagraphBlock } from './ParagraphBlock';
import { BulletListBlock } from './BulletListBlock';
import { StepListBlock } from './StepListBlock';
import { MediaLayoutBlock } from './MediaLayoutBlock';
import { ImageGridBlock } from './ImageGridBlock';

export const BlockRenderer: React.FC<{ blocks: ContentBlock[] }> = ({ blocks }) => {
  const sorted = [...blocks].sort((a, b) => a.order - b.order);

  return (
    <div className="space-y-10 md:space-y-12">
      {sorted.map((block) => {
        switch (block.type) {
          case 'heading':
            return <HeadingBlock key={block.id} block={block} />;
          case 'paragraph':
            return <ParagraphBlock key={block.id} block={block} />;
          case 'bullet_list':
            return <BulletListBlock key={block.id} block={block} />;
          case 'step_list':
            return <StepListBlock key={block.id} block={block} />;
          case 'media_layout':
            return <MediaLayoutBlock key={block.id} block={block} />;
          case 'image_grid':
            return <ImageGridBlock key={block.id} block={block} />;
          default:
            return null;
        }
      })}
    </div>
  );
};
