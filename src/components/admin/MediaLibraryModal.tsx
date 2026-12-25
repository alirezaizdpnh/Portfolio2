import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy, Image as ImageIcon, Search, Trash2, Upload, X } from 'lucide-react';
import { MediaAsset } from '../../types/portfolio';
import { mediaApi } from '../../services/api';

interface MediaLibraryModalProps {
  isOpen: boolean;
  mode: 'select' | 'manage';
  onClose: () => void;
  onSelect?: (url: string) => void;
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export const MediaLibraryModal: React.FC<MediaLibraryModalProps> = ({
  isOpen,
  mode,
  onClose,
  onSelect,
}) => {
  const [assets, setAssets] = useState<MediaAsset[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [search, setSearch] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [copiedFile, setCopiedFile] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadAssets = async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await mediaApi.list();
      setAssets(list);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load media library');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadAssets();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setUploading(true);
    setError(null);
    try {
      for (const file of Array.from(fileList)) {
        const uploaded = await mediaApi.upload(file);
        setAssets((prev) => [uploaded, ...prev]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDelete = async (filename: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!window.confirm(`Delete "${filename}" from assets?`)) return;
    try {
      await mediaApi.remove(filename);
      setAssets((prev) => prev.filter((a) => a.filename !== filename));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed');
    }
  };

  const handleCopy = (url: string, filename: string, e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(url);
    setCopiedFile(filename);
    setTimeout(() => setCopiedFile(null), 1500);
  };

  const filtered = assets.filter((a) =>
    a.filename.toLowerCase().includes(search.trim().toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[88vh] flex flex-col overflow-hidden border border-neutral-200">
        {/* Header */}
        <div className="px-6 py-4 border-b border-neutral-200 flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-neutral-900">
              {mode === 'select' ? 'Select or Upload Image' : 'Media Library (assets)'}
            </h2>
            <p className="text-xs text-neutral-500">
              Browse existing images in your assets bucket or upload new ones directly.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-md text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Upload Zone & Search */}
        <div className="p-5 border-b border-neutral-200 bg-neutral-50 space-y-4">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOver(false);
              handleFiles(e.dataTransfer.files);
            }}
            onClick={() => fileInputRef.current?.click()}
            className={`cursor-pointer rounded-lg border-2 border-dashed p-5 text-center transition-colors ${
              dragOver
                ? 'border-neutral-900 bg-neutral-100'
                : 'border-neutral-300 bg-white hover:border-neutral-400'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml"
              className="hidden"
              onChange={(e) => handleFiles(e.target.files)}
            />
            <div className="flex flex-col items-center gap-1.5">
              <Upload className="w-5 h-5 text-neutral-500" />
              <span className="text-sm font-medium text-neutral-800">
                {uploading ? 'Uploading to assets...' : 'Click to upload or drag & drop images'}
              </span>
              <span className="text-xs text-neutral-400">PNG, JPG, WebP, GIF, SVG</span>
            </div>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by filename..."
              className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-neutral-200 rounded-md focus:outline-none focus:border-neutral-900"
            />
          </div>

          {error && (
            <div className="text-xs text-red-600 bg-red-50 border border-red-200 rounded px-3 py-2">
              {error}
            </div>
          )}
        </div>

        {/* Grid */}
        <div className="flex-1 overflow-y-auto p-5">
          {loading ? (
            <div className="text-center py-12 text-sm text-neutral-500">Loading assets...</div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-12 space-y-2 text-neutral-400">
              <ImageIcon className="w-8 h-8 mx-auto opacity-50" />
              <p className="text-sm">No images found in assets.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {filtered.map((asset) => (
                <div
                  key={asset.filename}
                  onClick={() => {
                    if (mode === 'select' && onSelect) {
                      onSelect(asset.url);
                      onClose();
                    }
                  }}
                  className={`group rounded-lg border border-neutral-200 overflow-hidden bg-white flex flex-col ${
                    mode === 'select'
                      ? 'cursor-pointer hover:border-neutral-900 hover:ring-1 hover:ring-neutral-900'
                      : ''
                  }`}
                >
                  <div className="aspect-square bg-neutral-100 overflow-hidden relative">
                    <img
                      src={asset.url}
                      alt={asset.filename}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                    <div className="absolute top-1.5 right-1.5 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        type="button"
                        title="Copy URL"
                        onClick={(e) => handleCopy(asset.url, asset.filename, e)}
                        className="p-1.5 rounded bg-white/90 text-neutral-700 hover:bg-neutral-900 hover:text-white shadow-sm"
                      >
                        {copiedFile === asset.filename ? (
                          <Check className="w-3.5 h-3.5" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                      <button
                        type="button"
                        title="Delete image"
                        onClick={(e) => handleDelete(asset.filename, e)}
                        className="p-1.5 rounded bg-white/90 text-red-600 hover:bg-red-600 hover:text-white shadow-sm"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="p-2.5 border-t border-neutral-100">
                    <div className="text-xs font-medium text-neutral-800 truncate" title={asset.filename}>
                      {asset.filename}
                    </div>
                    <div className="text-[11px] text-neutral-400">{formatSize(asset.size)}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
