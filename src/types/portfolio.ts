export type BlockDirection = 'ltr' | 'rtl';
export type AspectRatio = 'auto' | '16/9' | '4/3' | '1/1' | '4/5';
export type ProjectStatus = 'draft' | 'published';
export type LinkPlatform = 'figma' | 'instagram' | 'live' | 'behance' | 'other';

export interface ExternalLink {
  id: string;
  label: string;
  url: string;
  platform: LinkPlatform;
}

export interface StepItem {
  id: string;
  heading: string;
  description: string;
}

export interface GridImageItem {
  id: string;
  imageUrl: string;
  title?: string;
  description?: string;
}

interface BaseBlock {
  id: string;
  order: number;
  dir: BlockDirection;
}

export interface HeadingBlockData extends BaseBlock {
  type: 'heading';
  level: 'h2' | 'h3';
  text: string;
}

export interface ParagraphBlockData extends BaseBlock {
  type: 'paragraph';
  text: string;
}

export interface BulletListBlockData extends BaseBlock {
  type: 'bullet_list';
  title?: string;
  items: string[];
}

export interface StepListBlockData extends BaseBlock {
  type: 'step_list';
  title?: string;
  steps: StepItem[];
}

export interface MediaLayoutBlockData extends BaseBlock {
  type: 'media_layout';
  imageUrl: string;
  aspectRatio: AspectRatio;
  imageTitle?: string;
  imageDescription?: string;
  layout: 'full' | 'media-left' | 'media-right';
  sideContentType?: 'none' | 'paragraph' | 'bullet_list' | 'step_list';
  sideParagraph?: string;
  sideBulletItems?: string[];
  sideSteps?: StepItem[];
}

export interface ImageGridBlockData extends BaseBlock {
  type: 'image_grid';
  columns: 2 | 3;
  aspectRatio: AspectRatio;
  images: GridImageItem[];
}

export type ContentBlock =
  | HeadingBlockData
  | ParagraphBlockData
  | BulletListBlockData
  | StepListBlockData
  | MediaLayoutBlockData
  | ImageGridBlockData;

export interface Project {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  coverImage: string;
  tags: string[];
  status: ProjectStatus;
  showOnHomepage: boolean;
  homepageOrder: number;
  externalLinks: ExternalLink[];
  blocks: ContentBlock[];
  updatedAt: string;
}

export interface MediaAsset {
  filename: string;
  url: string;
  size: number;
  uploadedAt: string;
}
