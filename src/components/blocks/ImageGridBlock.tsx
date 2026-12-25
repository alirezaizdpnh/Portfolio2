import React from 'react';
import { ImageGridBlockData } from '../../types/portfolio';
import { getAspectRatioClass } from './aspectRatioClass';

export const ImageGridBlock: React.FC<{ block: ImageGridBlockData }> = ({ block }) => {
  const dirClass = block.dir === 'rtl' ? 'dir-rtl text-right' : 'dir-ltr text-left';
  const ratioClass = getAspectRatioClass(block.aspectRatio);
  const colsClass = block.columns === 3 ? 'md:grid-cols-3' : 'md:grid-cols-2';

  return (
    <div className={`grid grid-cols-1 ${colsClass} gap-6`}>
      {block.images.map((item) => (
        <figure key={item.id} className="space-y-2">
          <div className={`w-full overflow-hidden rounded-lg border border-neutral-200 bg-neutral-100 ${ratioClass}`}>
            {item.imageUrl ? (
              <img
                src={item.imageUrl}
                alt={item.title || 'Gallery image'}
                className={`w-full ${block.aspectRatio === 'auto' ? 'h-auto' : 'h-full object-cover'}`}
                loading="lazy"
              />
            ) : (
              <div className="h-48 flex items-center justify-center text-xs text-neutral-400">
                No image
              </div>
            )}
          </div>
          {(item.title || item.description) && (
            <figcaption className={`space-y-0.5 ${dirClass}`}>
              {item.title && <div className="text-sm font-medium text-neutral-900">{item.title}</div>}
              {item.description && (
                <p className="text-xs leading-relaxed text-neutral-500">{item.description}</p>
              )}
            </figcaption>
          )}
        </figure>
      ))}
    </div>
  );
};
