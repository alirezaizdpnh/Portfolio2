import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronRight,
  Columns,
  Heading,
  Image as ImageIcon,
  List,
  ListOrdered,
  Plus,
  Trash2,
  Type,
} from 'lucide-react';
import {
  AspectRatio,
  ContentBlock,
  GridImageItem,
  StepItem,
} from '../../types/portfolio';

interface BlockBuilderProps {
  blocks: ContentBlock[];
  onChange: (blocks: ContentBlock[]) => void;
  onOpenMediaPicker: (callback: (url: string) => void) => void;
}

const ASPECT_RATIOS: AspectRatio[] = ['auto', '16/9', '4/3', '1/1', '4/5'];

const BLOCK_LABELS: Record<ContentBlock['type'], string> = {
  heading: 'Heading',
  paragraph: 'Paragraph',
  bullet_list: 'Bullet List',
  step_list: 'Step List',
  media_layout: 'Media + Layout',
  image_grid: 'Image Grid',
};

function createEmptyBlock(type: ContentBlock['type'], order: number): ContentBlock {
  const id = `blk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  switch (type) {
    case 'heading':
      return { id, order, dir: 'ltr', type: 'heading', level: 'h2', text: '' };
    case 'paragraph':
      return { id, order, dir: 'ltr', type: 'paragraph', text: '' };
    case 'bullet_list':
      return { id, order, dir: 'ltr', type: 'bullet_list', title: '', items: [''] };
    case 'step_list':
      return {
        id,
        order,
        dir: 'ltr',
        type: 'step_list',
        title: '',
        steps: [{ id: `st-${Date.now()}`, heading: '', description: '' }],
      };
    case 'media_layout':
      return {
        id,
        order,
        dir: 'ltr',
        type: 'media_layout',
        imageUrl: '',
        aspectRatio: 'auto',
        imageTitle: '',
        imageDescription: '',
        layout: 'full',
        sideContentType: 'none',
        sideParagraph: '',
        sideBulletItems: [''],
        sideSteps: [{ id: `sst-${Date.now()}`, heading: '', description: '' }],
      };
    case 'image_grid':
      return {
        id,
        order,
        dir: 'ltr',
        type: 'image_grid',
        columns: 2,
        aspectRatio: '4/3',
        images: [
          { id: `gi-${Date.now()}-1`, imageUrl: '', title: '', description: '' },
          { id: `gi-${Date.now()}-2`, imageUrl: '', title: '', description: '' },
        ],
      };
  }
}

export const BlockBuilder: React.FC<BlockBuilderProps> = ({
  blocks,
  onChange,
  onOpenMediaPicker,
}) => {
  const [collapsedIds, setCollapsedIds] = useState<Record<string, boolean>>({});

  const normalizeOrders = (list: ContentBlock[]): ContentBlock[] =>
    list.map((b, idx) => ({ ...b, order: idx }));

  const addBlock = (type: ContentBlock['type']) => {
    const next = normalizeOrders([...blocks, createEmptyBlock(type, blocks.length)]);
    onChange(next);
  };

  const updateBlock = (id: string, patch: Partial<ContentBlock>) => {
    onChange(
      blocks.map((b) => (b.id === id ? ({ ...b, ...patch } as ContentBlock) : b))
    );
  };

  const removeBlock = (id: string) => {
    onChange(normalizeOrders(blocks.filter((b) => b.id !== id)));
  };

  const moveBlock = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= blocks.length) return;
    const copy = [...blocks];
    [copy[index], copy[target]] = [copy[target], copy[index]];
    onChange(normalizeOrders(copy));
  };

  const toggleCollapse = (id: string) => {
    setCollapsedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-6">
      {/* Add Block Toolbar */}
      <div className="bg-white border border-neutral-200 rounded-xl p-4">
        <div className="text-xs font-semibold uppercase tracking-wider text-neutral-500 mb-3">
          + Add Content Block
        </div>
        <div className="flex flex-wrap gap-2">
          {[
            { type: 'heading' as const, label: 'Heading', icon: Heading },
            { type: 'paragraph' as const, label: 'Paragraph', icon: Type },
            { type: 'bullet_list' as const, label: 'Bullet List', icon: List },
            { type: 'step_list' as const, label: 'Step List', icon: ListOrdered },
            { type: 'media_layout' as const, label: 'Media + Layout', icon: ImageIcon },
            { type: 'image_grid' as const, label: 'Image Grid', icon: Columns },
          ].map(({ type, label, icon: Icon }) => (
            <button
              key={type}
              type="button"
              onClick={() => addBlock(type)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-neutral-200 bg-neutral-50 text-neutral-800 hover:bg-neutral-900 hover:text-white hover:border-neutral-900 transition-colors"
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Block List */}
      {blocks.length === 0 ? (
        <div className="p-10 border border-dashed border-neutral-300 rounded-xl text-center text-sm text-neutral-500 bg-white">
          No content blocks yet. Use the toolbar above to build your case study.
        </div>
      ) : (
        <div className="space-y-4">
          {blocks.map((block, index) => {
            const isCollapsed = !!collapsedIds[block.id];
            const dirInputClass = block.dir === 'rtl' ? 'dir-rtl text-right' : 'dir-ltr text-left';

            return (
              <div
                key={block.id}
                className="bg-white border border-neutral-200 rounded-xl overflow-hidden shadow-xs"
              >
                {/* Block Header */}
                <div className="px-4 py-2.5 bg-neutral-50 border-b border-neutral-200 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleCollapse(block.id)}
                      className="text-neutral-500 hover:text-neutral-900"
                    >
                      {isCollapsed ? (
                        <ChevronRight className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </button>
                    <span className="text-xs font-mono text-neutral-400">
                      #{String(index + 1).padStart(2, '0')}
                    </span>
                    <span className="text-xs font-semibold text-neutral-800">
                      {BLOCK_LABELS[block.type]}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {/* LTR / RTL Toggle */}
                    <button
                      type="button"
                      onClick={() =>
                        updateBlock(block.id, { dir: block.dir === 'ltr' ? 'rtl' : 'ltr' })
                      }
                      className={`px-2 py-1 text-[11px] font-medium rounded border transition-colors ${
                        block.dir === 'rtl'
                          ? 'bg-neutral-900 text-white border-neutral-900'
                          : 'bg-white text-neutral-600 border-neutral-200 hover:border-neutral-400'
                      }`}
                      title="Toggle block direction (English LTR / Persian RTL)"
                    >
                      {block.dir === 'rtl' ? 'RTL / FA' : 'LTR / EN'}
                    </button>

                    <button
                      type="button"
                      disabled={index === 0}
                      onClick={() => moveBlock(index, -1)}
                      className="p-1 rounded text-neutral-500 hover:bg-neutral-200 disabled:opacity-30"
                      title="Move Up"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={index === blocks.length - 1}
                      onClick={() => moveBlock(index, 1)}
                      className="p-1 rounded text-neutral-500 hover:bg-neutral-200 disabled:opacity-30"
                      title="Move Down"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeBlock(block.id)}
                      className="p-1 rounded text-red-500 hover:bg-red-50"
                      title="Delete Block"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Block Body */}
                {!isCollapsed && (
                  <div className="p-4 space-y-4">
                    {/* 1. HEADING */}
                    {block.type === 'heading' && (
                      <div className="flex flex-col sm:flex-row gap-3">
                        <select
                          value={block.level}
                          onChange={(e) =>
                            updateBlock(block.id, { level: e.target.value as 'h2' | 'h3' })
                          }
                          className="sm:w-24 px-3 py-2 text-sm border border-neutral-200 rounded-md bg-white"
                        >
                          <option value="h2">H2</option>
                          <option value="h3">H3</option>
                        </select>
                        <input
                          type="text"
                          value={block.text}
                          onChange={(e) => updateBlock(block.id, { text: e.target.value })}
                          placeholder={block.dir === 'rtl' ? 'عنوان بخش...' : 'Section heading...'}
                          className={`flex-1 px-3 py-2 text-sm border border-neutral-200 rounded-md ${dirInputClass}`}
                        />
                      </div>
                    )}

                    {/* 2. PARAGRAPH */}
                    {block.type === 'paragraph' && (
                      <textarea
                        rows={4}
                        value={block.text}
                        onChange={(e) => updateBlock(block.id, { text: e.target.value })}
                        placeholder={
                          block.dir === 'rtl' ? 'متن پاراگراف را بنویسید...' : 'Write paragraph text...'
                        }
                        className={`w-full px-3 py-2 text-sm border border-neutral-200 rounded-md ${dirInputClass}`}
                      />
                    )}

                    {/* 3. BULLET LIST */}
                    {block.type === 'bullet_list' && (
                      <div className="space-y-3">
                        <input
                          type="text"
                          value={block.title ?? ''}
                          onChange={(e) => updateBlock(block.id, { title: e.target.value })}
                          placeholder="Optional list title..."
                          className={`w-full px-3 py-2 text-sm border border-neutral-200 rounded-md ${dirInputClass}`}
                        />
                        <div className="space-y-2">
                          {block.items.map((item, idx) => (
                            <div key={idx} className="flex items-center gap-2">
                              <span className="text-neutral-400 text-xs">•</span>
                              <input
                                type="text"
                                value={item}
                                onChange={(e) => {
                                  const next = [...block.items];
                                  next[idx] = e.target.value;
                                  updateBlock(block.id, { items: next });
                                }}
                                placeholder={`Bullet item ${idx + 1}`}
                                className={`flex-1 px-3 py-1.5 text-sm border border-neutral-200 rounded-md ${dirInputClass}`}
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  updateBlock(block.id, {
                                    items: block.items.filter((_, i) => i !== idx),
                                  })
                                }
                                className="p-1.5 text-neutral-400 hover:text-red-600"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                        <button
                          type="button"
                          onClick={() => updateBlock(block.id, { items: [...block.items, ''] })}
                          className="inline-flex items-center gap-1 text-xs font-medium text-neutral-700 hover:text-neutral-900"
                        >
                          <Plus className="w-3.5 h-3.5" /> Add Bullet Item
                        </button>
                      </div>
                    )}

                    {/* 4. STEP LIST */}
                    {block.type === 'step_list' && (
                      <div className="space-y-3">
                        <input
                          type="text"
                          value={block.title ?? ''}
                          onChange={(e) => updateBlock(block.id, { title: e.target.value })}
                          placeholder="Optional step list title..."
                          className={`w-full px-3 py-2 text-sm border border-neutral-200 rounded-md ${dirInputClass}`}
                        />
                        <div className="space-y-3">
                          {block.steps.map((step, idx) => (
                            <div
                              key={step.id}
                              className="p-3 rounded-lg border border-neutral-200 bg-neutral-50/50 space-y-2"
                            >
                              <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold text-neutral-500">
                                  Step {idx + 1}
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateBlock(block.id, {
                                      steps: block.steps.filter((s) => s.id !== step.id),
                                    })
                                  }
                                  className="text-neutral-400 hover:text-red-600"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                              <input
                                type="text"
                                value={step.heading}
                                onChange={(e) => {
                                  const next: StepItem[] = block.steps.map((s) =>
                                    s.id === step.id ? { ...s, heading: e.target.value } : s
                                  );
                                  updateBlock(block.id, { steps: next });
                                }}
                                placeholder="Step heading..."
                                className={`w-full px-3 py-1.5 text-sm border border-neutral-200 rounded-md bg-white ${dirInputClass}`}
                              />
                              <textarea
                                rows={2}
                                value={step.description}
                                onChange={(e) => {
                                  const next: StepItem[] = block.steps.map((s) =>
                                    s.id === step.id ? { ...s, description: e.target.value } : s
                                  );
                                  updateBlock(block.id, { steps: next });
                                }}
                                placeholder="Step description..."
                                className={`w-full px-3 py-1.5 text-sm border border-neutral-200 rounded-md bg-white ${dirInputClass}`}
                              />
                            </div>
                          ))}
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            updateBlock(block.id, {
                              steps: [
                                ...block.steps,
                                { id: `st-${Date.now()}`, heading: '', description: '' },
                              ],
                            })
                          }
                          className="inline-flex items-center gap-1 text-xs font-medium text-neutral-700 hover:text-neutral-900"
                        >
                          <Plus className="w-3.5 h-3.5" /> Add Step
                        </button>
                      </div>
                    )}

                    {/* 5. MEDIA + LAYOUT */}
                    {block.type === 'media_layout' && (
                      <div className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
                          <div className="md:col-span-5 space-y-2">
                            <div className="aspect-[4/3] rounded-lg border border-neutral-200 bg-neutral-100 overflow-hidden flex items-center justify-center">
                              {block.imageUrl ? (
                                <img
                                  src={block.imageUrl}
                                  alt=""
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <span className="text-xs text-neutral-400">No image selected</span>
                              )}
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                onOpenMediaPicker((url) =>
                                  updateBlock(block.id, { imageUrl: url })
                                )
                              }
                              className="w-full py-1.5 px-3 text-xs font-medium rounded-md border border-neutral-300 bg-white hover:bg-neutral-50"
                            >
                              Select / Upload Image
                            </button>
                          </div>

                          <div className="md:col-span-7 space-y-3">
                            <div className="grid grid-cols-2 gap-3">
                              <div>
                                <label className="block text-xs text-neutral-500 mb-1">Layout</label>
                                <select
                                  value={block.layout}
                                  onChange={(e) =>
                                    updateBlock(block.id, {
                                      layout: e.target.value as 'full' | 'media-left' | 'media-right',
                                    })
                                  }
                                  className="w-full px-2.5 py-1.5 text-sm border border-neutral-200 rounded-md bg-white"
                                >
                                  <option value="full">Full Width</option>
                                  <option value="media-left">Media Left + Side Content</option>
                                  <option value="media-right">Media Right + Side Content</option>
                                </select>
                              </div>
                              <div>
                                <label className="block text-xs text-neutral-500 mb-1">
                                  Aspect Ratio
                                </label>
                                <select
                                  value={block.aspectRatio}
                                  onChange={(e) =>
                                    updateBlock(block.id, {
                                      aspectRatio: e.target.value as AspectRatio,
                                    })
                                  }
                                  className="w-full px-2.5 py-1.5 text-sm border border-neutral-200 rounded-md bg-white"
                                >
                                  {ASPECT_RATIOS.map((r) => (
                                    <option key={r} value={r}>
                                      {r}
                                    </option>
                                  ))}
                                </select>
                              </div>
                            </div>

                            <input
                              type="text"
                              value={block.imageTitle ?? ''}
                              onChange={(e) =>
                                updateBlock(block.id, { imageTitle: e.target.value })
                              }
                              placeholder="Image title (optional)"
                              className={`w-full px-3 py-1.5 text-sm border border-neutral-200 rounded-md ${dirInputClass}`}
                            />
                            <input
                              type="text"
                              value={block.imageDescription ?? ''}
                              onChange={(e) =>
                                updateBlock(block.id, { imageDescription: e.target.value })
                              }
                              placeholder="Image caption / description (optional)"
                              className={`w-full px-3 py-1.5 text-sm border border-neutral-200 rounded-md ${dirInputClass}`}
                            />
                          </div>
                        </div>

                        {/* Side Content Editor */}
                        {block.layout !== 'full' && (
                          <div className="pt-3 border-t border-neutral-200 space-y-3">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-semibold text-neutral-700">
                                Side Content
                              </span>
                              <select
                                value={block.sideContentType ?? 'none'}
                                onChange={(e) =>
                                  updateBlock(block.id, {
                                    sideContentType: e.target.value as
                                      | 'none'
                                      | 'paragraph'
                                      | 'bullet_list'
                                      | 'step_list',
                                  })
                                }
                                className="px-2.5 py-1 text-xs border border-neutral-200 rounded-md bg-white"
                              >
                                <option value="none">None</option>
                                <option value="paragraph">Paragraph</option>
                                <option value="bullet_list">Bullet List</option>
                                <option value="step_list">Step List</option>
                              </select>
                            </div>

                            {block.sideContentType === 'paragraph' && (
                              <textarea
                                rows={4}
                                value={block.sideParagraph ?? ''}
                                onChange={(e) =>
                                  updateBlock(block.id, { sideParagraph: e.target.value })
                                }
                                placeholder="Side paragraph text..."
                                className={`w-full px-3 py-2 text-sm border border-neutral-200 rounded-md ${dirInputClass}`}
                              />
                            )}

                            {block.sideContentType === 'bullet_list' && (
                              <div className="space-y-2">
                                {(block.sideBulletItems ?? []).map((item, idx) => (
                                  <div key={idx} className="flex items-center gap-2">
                                    <input
                                      type="text"
                                      value={item}
                                      onChange={(e) => {
                                        const next = [...(block.sideBulletItems ?? [])];
                                        next[idx] = e.target.value;
                                        updateBlock(block.id, { sideBulletItems: next });
                                      }}
                                      placeholder={`Side bullet ${idx + 1}`}
                                      className={`flex-1 px-3 py-1.5 text-sm border border-neutral-200 rounded-md ${dirInputClass}`}
                                    />
                                    <button
                                      type="button"
                                      onClick={() =>
                                        updateBlock(block.id, {
                                          sideBulletItems: (block.sideBulletItems ?? []).filter(
                                            (_, i) => i !== idx
                                          ),
                                        })
                                      }
                                      className="p-1 text-neutral-400 hover:text-red-600"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                ))}
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateBlock(block.id, {
                                      sideBulletItems: [...(block.sideBulletItems ?? []), ''],
                                    })
                                  }
                                  className="inline-flex items-center gap-1 text-xs font-medium text-neutral-700"
                                >
                                  <Plus className="w-3.5 h-3.5" /> Add Bullet
                                </button>
                              </div>
                            )}

                            {block.sideContentType === 'step_list' && (
                              <div className="space-y-2">
                                {(block.sideSteps ?? []).map((step, idx) => (
                                  <div
                                    key={step.id}
                                    className="p-2.5 border border-neutral-200 rounded-md space-y-2 bg-neutral-50/50"
                                  >
                                    <div className="flex justify-between text-xs text-neutral-500">
                                      <span>Step {idx + 1}</span>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          updateBlock(block.id, {
                                            sideSteps: (block.sideSteps ?? []).filter(
                                              (s) => s.id !== step.id
                                            ),
                                          })
                                        }
                                        className="hover:text-red-600"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                    <input
                                      type="text"
                                      value={step.heading}
                                      onChange={(e) => {
                                        const next = (block.sideSteps ?? []).map((s) =>
                                          s.id === step.id ? { ...s, heading: e.target.value } : s
                                        );
                                        updateBlock(block.id, { sideSteps: next });
                                      }}
                                      placeholder="Step heading"
                                      className={`w-full px-2.5 py-1.5 text-sm border border-neutral-200 rounded bg-white ${dirInputClass}`}
                                    />
                                    <input
                                      type="text"
                                      value={step.description}
                                      onChange={(e) => {
                                        const next = (block.sideSteps ?? []).map((s) =>
                                          s.id === step.id
                                            ? { ...s, description: e.target.value }
                                            : s
                                        );
                                        updateBlock(block.id, { sideSteps: next });
                                      }}
                                      placeholder="Step description"
                                      className={`w-full px-2.5 py-1.5 text-sm border border-neutral-200 rounded bg-white ${dirInputClass}`}
                                    />
                                  </div>
                                ))}
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateBlock(block.id, {
                                      sideSteps: [
                                        ...(block.sideSteps ?? []),
                                        { id: `sst-${Date.now()}`, heading: '', description: '' },
                                      ],
                                    })
                                  }
                                  className="inline-flex items-center gap-1 text-xs font-medium text-neutral-700"
                                >
                                  <Plus className="w-3.5 h-3.5" /> Add Step
                                </button>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )}

                    {/* 6. IMAGE GRID */}
                    {block.type === 'image_grid' && (
                      <div className="space-y-4">
                        <div className="flex flex-wrap gap-3">
                          <div>
                            <label className="block text-xs text-neutral-500 mb-1">Columns</label>
                            <select
                              value={block.columns}
                              onChange={(e) =>
                                updateBlock(block.id, {
                                  columns: Number(e.target.value) as 2 | 3,
                                })
                              }
                              className="px-3 py-1.5 text-sm border border-neutral-200 rounded-md bg-white"
                            >
                              <option value={2}>2 Columns</option>
                              <option value={3}>3 Columns</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-xs text-neutral-500 mb-1">
                              Aspect Ratio
                            </label>
                            <select
                              value={block.aspectRatio}
                              onChange={(e) =>
                                updateBlock(block.id, {
                                  aspectRatio: e.target.value as AspectRatio,
                                })
                              }
                              className="px-3 py-1.5 text-sm border border-neutral-200 rounded-md bg-white"
                            >
                              {ASPECT_RATIOS.map((r) => (
                                <option key={r} value={r}>
                                  {r}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {block.images.map((img, idx) => (
                            <div
                              key={img.id}
                              className="p-3 rounded-lg border border-neutral-200 bg-neutral-50/50 space-y-2.5"
                            >
                              <div className="flex items-center justify-between text-xs text-neutral-500">
                                <span>Image {idx + 1}</span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateBlock(block.id, {
                                      images: block.images.filter((i) => i.id !== img.id),
                                    })
                                  }
                                  className="hover:text-red-600"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                              <div className="aspect-[4/3] rounded border border-neutral-200 bg-neutral-100 overflow-hidden flex items-center justify-center">
                                {img.imageUrl ? (
                                  <img
                                    src={img.imageUrl}
                                    alt=""
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  <span className="text-xs text-neutral-400">No image</span>
                                )}
                              </div>
                              <button
                                type="button"
                                onClick={() =>
                                  onOpenMediaPicker((url) => {
                                    const next: GridImageItem[] = block.images.map((i) =>
                                      i.id === img.id ? { ...i, imageUrl: url } : i
                                    );
                                    updateBlock(block.id, { images: next });
                                  })
                                }
                                className="w-full py-1 text-xs font-medium rounded border border-neutral-300 bg-white hover:bg-neutral-50"
                              >
                                Select Image
                              </button>
                              <input
                                type="text"
                                value={img.title ?? ''}
                                onChange={(e) => {
                                  const next = block.images.map((i) =>
                                    i.id === img.id ? { ...i, title: e.target.value } : i
                                  );
                                  updateBlock(block.id, { images: next });
                                }}
                                placeholder="Title (optional)"
                                className={`w-full px-2.5 py-1.5 text-xs border border-neutral-200 rounded bg-white ${dirInputClass}`}
                              />
                              <input
                                type="text"
                                value={img.description ?? ''}
                                onChange={(e) => {
                                  const next = block.images.map((i) =>
                                    i.id === img.id ? { ...i, description: e.target.value } : i
                                  );
                                  updateBlock(block.id, { images: next });
                                }}
                                placeholder="Description (optional)"
                                className={`w-full px-2.5 py-1.5 text-xs border border-neutral-200 rounded bg-white ${dirInputClass}`}
                              />
                            </div>
                          ))}
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            updateBlock(block.id, {
                              images: [
                                ...block.images,
                                { id: `gi-${Date.now()}`, imageUrl: '', title: '', description: '' },
                              ],
                            })
                          }
                          className="inline-flex items-center gap-1 text-xs font-medium text-neutral-700 hover:text-neutral-900"
                        >
                          <Plus className="w-3.5 h-3.5" /> Add Grid Image
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
