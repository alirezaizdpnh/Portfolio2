import { AspectRatio } from '../../types/portfolio';

export function getAspectRatioClass(ratio: AspectRatio): string {
  switch (ratio) {
    case '16/9':
      return 'aspect-video';
    case '4/3':
      return 'aspect-[4/3]';
    case '1/1':
      return 'aspect-square';
    case '4/5':
      return 'aspect-[4/5]';
    case 'auto':
    default:
      return '';
  }
}
