import React from 'react';
import { MediaLayoutBlockData } from '../../types/portfolio';
import { getAspectRatioClass } from './aspectRatioClass';

export const MediaLayoutBlock: React.FC<{ block: MediaLayoutBlockData }> = ({ block }) => {
  const dirClass = block.dir === 'rtl' ? 'dir-rtl text-right' : 'dir-ltr text-left';
  const ratioClass = getAspectRatioClass(block.aspectRatio);

  const mediaFigure = (
    <figure className="space-y-2.5">
      {block.imageUrl ? (
        <div className={`w-full overflow-hidden rounded-lg border border-neutral-200 bg-neutral-100 ${ratioClass}`}>
          <img
            src={block.imageUrl}
            alt={block.imageTitle || 'Case study visual'}
            className={`w-full ${block.aspectRatio === 'auto' ? 'h-auto' : 'h-full object-cover'}`}
            loading="lazy"
          />
        </div>
      ) : (
        <div className="w-full h-64 rounded-lg border border-dashed border-neutral-300 bg-neutral-50 flex items-center justify-center text-sm text-neutral-400">
          No image selected
        </div>
      )}
      {(block.imageTitle || block.imageDescription) && (
        <figcaption className={`space-y-0.5 ${dirClass}`}>
          {block.imageTitle && (
            <div className="text-sm font-medium text-neutral-900">{block.imageTitle}</div>
          )}
          {block.imageDescription && (
            <p className="text-xs leading-relaxed text-neutral-500">{block.imageDescription}</p>
          )}
        </figcaption>
      )}
    </figure>
  );

  if (block.layout === 'full') {
    return <div>{mediaFigure}</div>;
  }

  const sideContent = (
    <div className={`flex flex-col justify-center space-y-4 ${dirClass}`}>
      {block.sideContentType === 'paragraph' && block.sideParagraph && (
        <p className="text-base leading-relaxed text-neutral-700 whitespace-pre-line">
          {block.sideParagraph}
        </p>
      )}

      {block.sideContentType === 'bullet_list' && (block.sideBulletItems?.length ?? 0) > 0 && (
        <ul className="space-y-2.5 text-neutral-700">
          {block.sideBulletItems!.map((item, idx) => (
            <li key={idx} className="flex items-start gap-3">
              <span className="mt-2 h-1.5 w-1.5 rounded-full bg-neutral-900 shrink-0" />
              <span className="text-base leading-relaxed">{item}</span>
            </li>
          ))}
        </ul>
      )}

      {block.sideContentType === 'step_list' && (block.sideSteps?.length ?? 0) > 0 && (
        <ol className="space-y-3">
          {block.sideSteps!.map((step, idx) => (
            <li key={step.id} className="flex items-start gap-3 p-3.5 border border-neutral-200 rounded-lg">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-neutral-900 text-[11px] font-semibold text-white">
                {idx + 1}
              </span>
              <div className="space-y-0.5">
                <div className="text-sm font-semibold text-neutral-900">{step.heading}</div>
                {step.description && (
                  <p className="text-xs leading-relaxed text-neutral-600">{step.description}</p>
                )}
              </div>
            </li>
          ))}
        </ol>
      )}
    </div>
  );

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
      {block.layout === 'media-left' ? (
        <>
          <div className="md:col-span-7">{mediaFigure}</div>
          <div className="md:col-span-5">{sideContent}</div>
        </>
      ) : (
        <>
          <div className="md:col-span-5 order-2 md:order-1">{sideContent}</div>
          <div className="md:col-span-7 order-1 md:order-2">{mediaFigure}</div>
        </>
      )}
    </div>
  );
};
