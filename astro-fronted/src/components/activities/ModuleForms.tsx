'use client';

import React, { useState } from 'react';
import {
  Upload,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Image as ImageIcon,
  Music,
  Video,
  BookOpen,
  HelpCircle,
  Star,
} from 'lucide-react';
import { api } from '@/lib/api';
import TagSelector from './TagSelector';
import {
  ActivityContentType,
  GalleryPhotoItem,
  GameConfig,
  MediaAttachmentItem,
  QuizConfig,
  QuizQuestionItem,
  ReadingPageItem,
} from './types';

interface ModuleFormsProps {
  contentType: ActivityContentType;
  thumbnailUrl: string;
  onThumbnailChange: (url: string) => void;
  mediaUrl: string;
  onMediaUrlChange: (url: string) => void;
  duration: string;
  onDurationChange: (val: string) => void;
  tags: string[];
  onTagsChange: (tags: string[]) => void;
  galleryPhotos: GalleryPhotoItem[];
  onGalleryPhotosChange: (photos: GalleryPhotoItem[]) => void;
  readingPages: ReadingPageItem[];
  onReadingPagesChange: (pages: ReadingPageItem[]) => void;
  quizConfig: QuizConfig;
  onQuizConfigChange: (cfg: QuizConfig) => void;
  gameConfig?: GameConfig;
  onGameConfigChange?: (cfg: GameConfig) => void;
}

export default function ModuleForms({
  contentType,
  thumbnailUrl,
  onThumbnailChange,
  mediaUrl,
  onMediaUrlChange,
  duration,
  onDurationChange,
  tags,
  onTagsChange,
  galleryPhotos,
  onGalleryPhotosChange,
  readingPages,
  onReadingPagesChange,
  quizConfig,
  onQuizConfigChange,
  gameConfig,
  onGameConfigChange,
}: ModuleFormsProps) {
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [photoDraftUrl, setPhotoDraftUrl] = useState('');
  const [photoDraftCaption, setPhotoDraftCaption] = useState('');

  const [newAttachTarget, setNewAttachTarget] = useState<'quiz' | string>('quiz');
  const [attachDraft, setAttachDraft] = useState<{
    mediaType: 'image' | 'audio' | 'video';
    title: string;
    url: string;
  }>({ mediaType: 'image', title: '', url: '' });

  const formatSeconds = (sec: number) => {
    if (!Number.isFinite(sec) || sec <= 0) return '';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const detectDuration = (source: File | string, kind: 'audio' | 'video') => {
    if (typeof window === 'undefined') return;
    const isFile = source instanceof File;
    const objectUrl = isFile ? URL.createObjectURL(source) : source.trim();
    if (!objectUrl) return;
    const el = document.createElement(kind);
    el.preload = 'metadata';
    el.onloadedmetadata = () => {
      const formatted = formatSeconds(el.duration);
      if (formatted) onDurationChange(formatted);
      if (isFile) URL.revokeObjectURL(objectUrl);
    };
    el.onerror = () => {
      if (isFile) URL.revokeObjectURL(objectUrl);
    };
    el.src = objectUrl;
  };

  const uploadSingleFile = async (file: File, onUrl: (url: string) => void) => {
    setUploading(true);
    setUploadError(null);
    try {
      const res = await api.uploadMedia(file);
      if (res?.success && res?.url) {
        onUrl(res.url);
      } else {
        setUploadError('Media upload did not return a valid URL. Please try again.');
      }
    } catch (err: any) {
      setUploadError(err?.message || 'Failed to upload media file. Please check your connection and try again.');
    } finally {
      setUploading(false);
    }
  };

  // --- AUDIO / VIDEO ---
  if (contentType === 'audio' || contentType === 'video') {
    const isAudio = contentType === 'audio';
    return (
      <div className="md:col-span-4 space-y-3">
        <div className="p-4 rounded-xl bg-white border border-teal-200 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-extrabold text-teal-950 flex items-center gap-1.5">
              {isAudio ? <Music className="w-4 h-4 text-teal-600" /> : <Video className="w-4 h-4 text-teal-600" />}
              <span>{isAudio ? 'Audio File & Details' : 'Video File & Details'}</span>
            </span>
            <div className="flex items-center gap-2">
              {mediaUrl && duration && (
                <span className="px-2 py-0.5 rounded-full bg-teal-50 border border-teal-200 text-[10.5px] font-bold text-teal-800">
                  Auto Duration: {duration}
                </span>
              )}
              {uploading && <span className="text-[11px] font-bold text-amber-700">Uploading...</span>}
            </div>
          </div>
          {uploadError && (
            <div className="px-3 py-2 rounded-lg bg-rose-50 border border-rose-200 text-[11px] font-bold text-rose-700">
              {uploadError}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {/* Media Upload / URL */}
            <div className="space-y-1.5">
              <label htmlFor="module-media-url" className="block text-[11px] font-bold text-slate-700">
                {isAudio ? 'Audio File Upload or URL *' : 'Video File Upload or URL *'}
              </label>
              <div className="flex gap-2">
                <input
                  id="module-media-url"
                  name="moduleMediaUrl"
                  type="text"
                  placeholder={isAudio ? 'https://.../audio.mp3' : 'https://.../video.mp4 or YouTube URL'}
                  value={mediaUrl}
                  onChange={(e) => {
                    onMediaUrlChange(e.target.value);
                    detectDuration(e.target.value, isAudio ? 'audio' : 'video');
                  }}
                  className="flex-1 px-3 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50"
                />
                <label className="cursor-pointer inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-900 text-white text-[11px] font-bold shrink-0">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{isAudio ? 'Upload Audio' : 'Upload Video'}</span>
                  <input
                    type="file"
                    accept={isAudio ? 'audio/*' : 'video/*'}
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) {
                        detectDuration(f, isAudio ? 'audio' : 'video');
                        uploadSingleFile(f, onMediaUrlChange);
                      }
                    }}
                  />
                </label>
              </div>
            </div>

            {/* Thumbnail Upload / URL */}
            <div className="space-y-1.5">
              <label htmlFor="module-thumbnail-url" className="block text-[11px] font-bold text-slate-700">
                {isAudio ? 'Audio Thumbnail / Cover Image' : 'Video Thumbnail / Cover Image'}
              </label>
              <div className="flex gap-2">
                <input
                  id="module-thumbnail-url"
                  name="moduleThumbnailUrl"
                  type="text"
                  placeholder="https://.../thumbnail.jpg"
                  value={thumbnailUrl}
                  onChange={(e) => onThumbnailChange(e.target.value)}
                  className="flex-1 px-3 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50"
                />
                <label className="cursor-pointer inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 text-[11px] font-bold shrink-0">
                  <ImageIcon className="w-3.5 h-3.5" />
                  <span>Upload</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) uploadSingleFile(f, onThumbnailChange);
                    }}
                  />
                </label>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // --- PHOTO GALLERY ---
  if (contentType === 'photo') {
    const movePhoto = (idx: number, dir: -1 | 1) => {
      const target = idx + dir;
      if (target < 0 || target >= galleryPhotos.length) return;
      const copy = [...galleryPhotos];
      const [item] = copy.splice(idx, 1);
      copy.splice(target, 0, item);
      onGalleryPhotosChange(copy);
    };

    const handleMultiPhotoUpload = async (files: FileList | null) => {
      if (!files || files.length === 0) return;
      setUploading(true);
      setUploadError(null);
      try {
        const added: GalleryPhotoItem[] = [];
        for (let i = 0; i < files.length; i++) {
          const f = files[i];
          const res = await api.uploadMedia(f);
          if (res?.success && res?.url) {
            added.push({
              id: `ph_${Date.now()}_${i}`,
              url: res.url,
              caption: f.name.replace(/\.[^.]+$/, ''),
            });
          }
        }
        if (added.length > 0) {
          onGalleryPhotosChange([...galleryPhotos, ...added]);
          if (!thumbnailUrl) onThumbnailChange(added[0].url);
        } else {
          setUploadError('No photos were uploaded. Please check file format and try again.');
        }
      } catch (err: any) {
        setUploadError(err?.message || 'Failed to upload photos. Please try again.');
      } finally {
        setUploading(false);
      }
    };

    return (
      <div className="md:col-span-4 space-y-3">
        <div className="p-4 rounded-xl bg-white border border-teal-200 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-extrabold text-teal-950 flex items-center gap-1.5">
              <ImageIcon className="w-4 h-4 text-teal-600" />
              <span>Photo Gallery Manager ({galleryPhotos.length} photos)</span>
            </span>
            {uploading && <span className="text-[11px] font-bold text-amber-700">Uploading photos...</span>}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label htmlFor="gallery-cover-url" className="block text-[11px] font-bold text-slate-700 mb-1">
                Gallery Cover Image URL
              </label>
              <div className="flex gap-2">
                <input
                  id="gallery-cover-url"
                  name="galleryCoverUrl"
                  type="text"
                  placeholder="https://.../cover.jpg"
                  value={thumbnailUrl}
                  onChange={(e) => onThumbnailChange(e.target.value)}
                  className="flex-1 px-3 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50"
                />
                <label className="cursor-pointer inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 text-[11px] font-bold shrink-0">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Cover</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) uploadSingleFile(f, onThumbnailChange);
                    }}
                  />
                </label>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                Upload Multiple Photos at Once
              </label>
              <label className="cursor-pointer w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold">
                <Upload className="w-3.5 h-3.5" />
                <span>Select Multiple Images...</span>
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleMultiPhotoUpload(e.target.files)}
                />
              </label>
            </div>
          </div>

          {/* Add Photo by URL */}
          <div className="flex flex-wrap gap-2 pt-1">
            <input
              id="photo-draft-url"
              name="photoDraftUrl"
              type="text"
              placeholder="Or paste photo URL..."
              value={photoDraftUrl}
              onChange={(e) => setPhotoDraftUrl(e.target.value)}
              className="flex-1 min-w-[180px] px-3 py-1.5 text-xs rounded-lg border border-slate-200 bg-slate-50"
            />
            <input
              id="photo-draft-caption"
              name="photoDraftCaption"
              type="text"
              placeholder="Caption (optional)"
              value={photoDraftCaption}
              onChange={(e) => setPhotoDraftCaption(e.target.value)}
              className="w-44 px-3 py-1.5 text-xs rounded-lg border border-slate-200 bg-slate-50"
            />
            <button
              type="button"
              onClick={() => {
                if (!photoDraftUrl.trim()) return;
                const next = [
                  ...galleryPhotos,
                  { id: `ph_${Date.now()}`, url: photoDraftUrl.trim(), caption: photoDraftCaption.trim() },
                ];
                onGalleryPhotosChange(next);
                if (!thumbnailUrl) onThumbnailChange(photoDraftUrl.trim());
                setPhotoDraftUrl('');
                setPhotoDraftCaption('');
              }}
              className="px-3 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold"
            >
              + Add Photo
            </button>
          </div>

          {galleryPhotos.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2">
              {galleryPhotos.map((ph, idx) => (
                <div key={ph.id} className="rounded-xl border border-slate-200 bg-slate-50 overflow-hidden">
                  <img src={ph.url} alt={ph.caption || `Photo ${idx + 1}`} className="w-full h-24 object-cover bg-slate-200" />
                  <div className="p-2 space-y-1.5">
                    <input
                      type="text"
                      placeholder="Caption..."
                      value={ph.caption || ''}
                      onChange={(e) =>
                        onGalleryPhotosChange(
                          galleryPhotos.map((x) => (x.id === ph.id ? { ...x, caption: e.target.value } : x))
                        )
                      }
                      className="w-full px-2 py-1 text-[10.5px] rounded border border-slate-200 bg-white"
                    />
                    <div className="flex items-center justify-between gap-1">
                      <button
                        type="button"
                        onClick={() => onThumbnailChange(ph.url)}
                        className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                          thumbnailUrl === ph.url
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-white border border-slate-200 text-slate-600'
                        }`}
                        title="Set as Gallery Cover"
                      >
                        <Star className="w-3 h-3 inline mr-0.5" />
                        {thumbnailUrl === ph.url ? 'Cover' : 'Set Cover'}
                      </button>
                      <div className="flex items-center gap-0.5">
                        <button type="button" onClick={() => movePhoto(idx, -1)} className="p-1 text-slate-500 hover:text-slate-800" title="Move left">
                          <ArrowUp className="w-3 h-3" />
                        </button>
                        <button type="button" onClick={() => movePhoto(idx, 1)} className="p-1 text-slate-500 hover:text-slate-800" title="Move right">
                          <ArrowDown className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onGalleryPhotosChange(galleryPhotos.filter((x) => x.id !== ph.id))}
                          className="p-1 text-rose-500 hover:text-rose-700"
                          title="Delete photo"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  // --- READING (MULTI-PAGE) ---
  if (contentType === 'reading') {
    const addPage = () => {
      const nextNum = readingPages.length + 1;
      onReadingPagesChange([
        ...readingPages,
        {
          id: `pg_${Date.now()}`,
          pageNumber: nextNum,
          heading: `Page ${nextNum}: `,
          body: '',
          imageUrl: '',
        },
      ]);
    };

    const movePage = (idx: number, dir: -1 | 1) => {
      const target = idx + dir;
      if (target < 0 || target >= readingPages.length) return;
      const copy = [...readingPages];
      const [item] = copy.splice(idx, 1);
      copy.splice(target, 0, item);
      onReadingPagesChange(copy.map((p, i) => ({ ...p, pageNumber: i + 1 })));
    };

    return (
      <div className="md:col-span-4 space-y-3">
        <div className="p-4 rounded-xl bg-white border border-teal-200 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-extrabold text-teal-950 flex items-center gap-1.5">
              <BookOpen className="w-4 h-4 text-teal-600" />
              <span>Multi-Page Reading Editor ({readingPages.length} pages)</span>
            </span>
            <button
              type="button"
              onClick={addPage}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold"
            >
              <Plus className="w-3.5 h-3.5" /> Add Page
            </button>
          </div>

          <div>
            <label htmlFor="reading-cover-url" className="block text-[11px] font-bold text-slate-700 mb-1">
              Reading Cover Image URL
            </label>
            <div className="flex gap-2">
              <input
                id="reading-cover-url"
                name="readingCoverUrl"
                type="text"
                placeholder="https://.../reading-cover.jpg"
                value={thumbnailUrl}
                onChange={(e) => onThumbnailChange(e.target.value)}
                className="flex-1 px-3 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50"
              />
              <label className="cursor-pointer inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 text-[11px] font-bold">
                <Upload className="w-3.5 h-3.5" />
                <span>Upload Cover</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) uploadSingleFile(f, onThumbnailChange);
                  }}
                />
              </label>
            </div>
          </div>

          <div className="space-y-3">
            {readingPages.map((pg, idx) => (
              <div key={pg.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2 py-0.5 rounded bg-teal-100 text-teal-900 text-[10.5px] font-extrabold">
                    Page {idx + 1}
                  </span>
                  <div className="flex items-center gap-1">
                    <button type="button" onClick={() => movePage(idx, -1)} className="p-1 text-slate-500 hover:text-slate-900" title="Move Up">
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button type="button" onClick={() => movePage(idx, 1)} className="p-1 text-slate-500 hover:text-slate-900" title="Move Down">
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    {readingPages.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          onReadingPagesChange(
                            readingPages.filter((x) => x.id !== pg.id).map((p, i) => ({ ...p, pageNumber: i + 1 }))
                          )
                        }
                        className="p-1 text-rose-500 hover:text-rose-700"
                        title="Delete Page"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
                <input
                  type="text"
                  placeholder={`Page ${idx + 1} Heading (e.g. Physical Benefits)`}
                  value={pg.heading}
                  onChange={(e) =>
                    onReadingPagesChange(
                      readingPages.map((x) => (x.id === pg.id ? { ...x, heading: e.target.value } : x))
                    )
                  }
                  className="w-full px-3 py-2 text-xs font-bold rounded-lg border border-slate-200 bg-white"
                />
                <textarea
                  rows={3}
                  placeholder="Formatted text / paragraphs for this page..."
                  value={pg.body}
                  onChange={(e) =>
                    onReadingPagesChange(
                      readingPages.map((x) => (x.id === pg.id ? { ...x, body: e.target.value } : x))
                    )
                  }
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white"
                />
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Optional image URL within this page..."
                    value={pg.imageUrl || ''}
                    onChange={(e) =>
                      onReadingPagesChange(
                        readingPages.map((x) => (x.id === pg.id ? { ...x, imageUrl: e.target.value } : x))
                      )
                    }
                    className="flex-1 px-3 py-1.5 text-xs rounded-lg border border-slate-200 bg-white"
                  />
                  <label className="cursor-pointer inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-[11px] font-bold text-slate-700">
                    <Upload className="w-3 h-3" /> Image
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) {
                          uploadSingleFile(f, (url) =>
                            onReadingPagesChange(
                              readingPages.map((x) => (x.id === pg.id ? { ...x, imageUrl: url } : x))
                            )
                          );
                        }
                      }}
                    />
                  </label>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // --- BRAINOPEDIA (QUIZ) ---
  if (contentType === 'quiz') {
    const addQuestion = () => {
      const nextOrd = quizConfig.questions.length + 1;
      const newQ: QuizQuestionItem = {
        id: `qq_${Date.now()}`,
        questionText: '',
        explanation: '',
        order: nextOrd,
        options: [
          { id: `opt_${Date.now()}_a`, label: 'A', text: '', isCorrect: true },
          { id: `opt_${Date.now()}_b`, label: 'B', text: '', isCorrect: false },
          { id: `opt_${Date.now()}_c`, label: 'C', text: '', isCorrect: false },
          { id: `opt_${Date.now()}_d`, label: 'D', text: '', isCorrect: false },
        ],
        attachments: [],
      };
      onQuizConfigChange({ ...quizConfig, questions: [...quizConfig.questions, newQ] });
    };

    const handleAddAttachment = () => {
      if (!attachDraft.url.trim()) return;
      const item: MediaAttachmentItem = {
        id: `att_${Date.now()}`,
        mediaType: attachDraft.mediaType,
        title: attachDraft.title.trim() || `${attachDraft.mediaType.toUpperCase()} Attachment`,
        url: attachDraft.url.trim(),
      };
      if (newAttachTarget === 'quiz') {
        onQuizConfigChange({
          ...quizConfig,
          quizAttachments: [...quizConfig.quizAttachments, item],
        });
      } else {
        onQuizConfigChange({
          ...quizConfig,
          questions: quizConfig.questions.map((q) =>
            q.id === newAttachTarget ? { ...q, attachments: [...q.attachments, item] } : q
          ),
        });
      }
      setAttachDraft({ mediaType: attachDraft.mediaType, title: '', url: '' });
    };

    return (
      <div className="md:col-span-4 space-y-3">
        {/* Step A: Quiz Details */}
        <div className="p-4 rounded-xl bg-white border border-purple-200 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold text-purple-950 flex items-center gap-1.5">
              <HelpCircle className="w-4 h-4 text-purple-600" />
              <span>Step A: Quiz Details &amp; Settings</span>
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <div className="md:col-span-2">
              <label htmlFor="quiz-cover-url" className="block text-[11px] font-bold text-slate-700 mb-1">
                Quiz Cover Image
              </label>
              <div className="flex gap-2">
                <input
                  id="quiz-cover-url"
                  name="quizCoverUrl"
                  type="text"
                  placeholder="https://.../quiz-cover.jpg"
                  value={thumbnailUrl}
                  onChange={(e) => onThumbnailChange(e.target.value)}
                  className="flex-1 px-3 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50"
                />
                <label className="cursor-pointer inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 text-[11px] font-bold shrink-0">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) uploadSingleFile(f, onThumbnailChange);
                    }}
                  />
                </label>
              </div>
            </div>
            <div className="md:col-span-2">
              <label htmlFor="quiz-instructions" className="block text-[11px] font-bold text-slate-700 mb-1">
                Quiz Instructions
              </label>
              <input
                id="quiz-instructions"
                name="quizInstructions"
                type="text"
                placeholder="Read each question carefully..."
                value={quizConfig.instructions}
                onChange={(e) => onQuizConfigChange({ ...quizConfig, instructions: e.target.value })}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50"
              />
            </div>
            <div>
              <label htmlFor="quiz-passing-pct" className="block text-[11px] font-bold text-slate-700 mb-1">
                Passing %
              </label>
              <input
                id="quiz-passing-pct"
                name="passingPercentage"
                type="number"
                min={1}
                max={100}
                value={quizConfig.passingPercentage}
                onChange={(e) =>
                  onQuizConfigChange({ ...quizConfig, passingPercentage: Number(e.target.value) || 60 })
                }
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50"
              />
            </div>
            <div>
              <label htmlFor="quiz-max-attempts" className="block text-[11px] font-bold text-slate-700 mb-1">
                Max Attempts
              </label>
              <input
                id="quiz-max-attempts"
                name="maxAttempts"
                type="number"
                min={1}
                max={99}
                value={quizConfig.maxAttempts}
                onChange={(e) => onQuizConfigChange({ ...quizConfig, maxAttempts: Number(e.target.value) || 3 })}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50"
              />
            </div>
            <div>
              <label htmlFor="quiz-time-limit" className="block text-[11px] font-bold text-slate-700 mb-1">
                Time Limit (mins, optional)
              </label>
              <input
                id="quiz-time-limit"
                name="timeLimitMinutes"
                type="number"
                min={0}
                placeholder="0 = No limit"
                value={quizConfig.timeLimitMinutes || ''}
                onChange={(e) =>
                  onQuizConfigChange({
                    ...quizConfig,
                    timeLimitMinutes: e.target.value ? Number(e.target.value) : undefined,
                  })
                }
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50"
              />
            </div>
            <div>
              <label htmlFor="quiz-display-mode" className="block text-[11px] font-bold text-slate-700 mb-1">
                Display Mode
              </label>
              <select
                id="quiz-display-mode"
                name="displayMode"
                value={quizConfig.displayMode}
                onChange={(e) =>
                  onQuizConfigChange({
                    ...quizConfig,
                    displayMode: e.target.value as 'one_by_one' | 'all',
                  })
                }
                className="w-full px-3 py-2 text-xs font-semibold rounded-lg border border-slate-200 bg-slate-50"
              >
                <option value="one_by_one">One Question at a Time</option>
                <option value="all">All Questions Together</option>
              </select>
            </div>
            <div className="md:col-span-2 flex flex-wrap items-center gap-4 pt-4">
              <label className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={quizConfig.randomizeQuestions}
                  onChange={(e) => onQuizConfigChange({ ...quizConfig, randomizeQuestions: e.target.checked })}
                />
                <span>Randomize Questions</span>
              </label>
              <label className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={quizConfig.showAnswersAfterSubmit}
                  onChange={(e) =>
                    onQuizConfigChange({ ...quizConfig, showAnswersAfterSubmit: e.target.checked })
                  }
                />
                <span>Show Answers After Submit</span>
              </label>
            </div>
          </div>

          {/* Flexible Media Attachment Builder (Quiz or Specific Question) */}
          <div className="p-3 rounded-xl bg-purple-50/70 border border-purple-200 space-y-2">
            <div className="text-[11px] font-extrabold text-purple-950">
              Attach Media (Image / Audio / Video) to Quiz or Specific Question
            </div>
            <div className="flex flex-wrap gap-2">
              <select
                aria-label="Attachment Target"
                value={newAttachTarget}
                onChange={(e) => setNewAttachTarget(e.target.value)}
                className="px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-purple-200 bg-white"
              >
                <option value="quiz">Attach to Quiz</option>
                {quizConfig.questions.map((q, i) => (
                  <option key={q.id} value={q.id}>
                    Question {i + 1}
                  </option>
                ))}
              </select>
              <select
                aria-label="Attachment Media Type"
                value={attachDraft.mediaType}
                onChange={(e) =>
                  setAttachDraft((a) => ({ ...a, mediaType: e.target.value as 'image' | 'audio' | 'video' }))
                }
                className="px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-purple-200 bg-white"
              >
                <option value="image">Image</option>
                <option value="audio">Audio</option>
                <option value="video">Video</option>
              </select>
              <input
                type="text"
                placeholder="Media Title"
                value={attachDraft.title}
                onChange={(e) => setAttachDraft((a) => ({ ...a, title: e.target.value }))}
                className="w-36 px-2.5 py-1.5 text-xs rounded-lg border border-purple-200 bg-white"
              />
              <input
                type="text"
                placeholder="Paste URL or Upload..."
                value={attachDraft.url}
                onChange={(e) => setAttachDraft((a) => ({ ...a, url: e.target.value }))}
                className="flex-1 min-w-[160px] px-2.5 py-1.5 text-xs rounded-lg border border-purple-200 bg-white"
              />
              <label className="cursor-pointer inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 text-white text-[11px] font-bold">
                <Upload className="w-3 h-3" /> Upload
                <input
                  type="file"
                  accept="image/*,audio/*,video/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) uploadSingleFile(f, (url) => setAttachDraft((a) => ({ ...a, url })));
                  }}
                />
              </label>
              <button
                type="button"
                onClick={handleAddAttachment}
                className="px-3 py-1.5 rounded-lg bg-purple-700 hover:bg-purple-800 text-white text-xs font-bold"
              >
                + Attach
              </button>
            </div>
            {quizConfig.quizAttachments.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {quizConfig.quizAttachments.map((att) => (
                  <span
                    key={att.id}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white border border-purple-200 text-[10.5px] font-bold text-purple-900"
                  >
                    [{att.mediaType.toUpperCase()}] {att.title}
                    <button
                      type="button"
                      onClick={() =>
                        onQuizConfigChange({
                          ...quizConfig,
                          quizAttachments: quizConfig.quizAttachments.filter((x) => x.id !== att.id),
                        })
                      }
                      className="text-rose-600 ml-1"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Step B: Question Builder */}
          <div className="space-y-3 pt-2 border-t border-purple-100">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-purple-950">
                Step B: Question Builder ({quizConfig.questions.length} Question{quizConfig.questions.length > 1 ? 's' : ''})
              </span>
              <button
                type="button"
                onClick={addQuestion}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-purple-700 hover:bg-purple-800 text-white text-xs font-bold"
              >
                <Plus className="w-3.5 h-3.5" /> Add Question
              </button>
            </div>

            {quizConfig.questions.map((q, qIdx) => (
              <div key={q.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2 py-0.5 rounded bg-purple-100 text-purple-900 text-[10.5px] font-extrabold">
                    Question {qIdx + 1}
                  </span>
                  {quizConfig.questions.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        onQuizConfigChange({
                          ...quizConfig,
                          questions: quizConfig.questions.filter((x) => x.id !== q.id),
                        })
                      }
                      className="text-rose-500 hover:text-rose-700 p-1"
                      title="Delete question"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  placeholder="Enter question text (e.g. Which practice focuses on breathing?)"
                  value={q.questionText}
                  onChange={(e) =>
                    onQuizConfigChange({
                      ...quizConfig,
                      questions: quizConfig.questions.map((x) =>
                        x.id === q.id ? { ...x, questionText: e.target.value } : x
                      ),
                    })
                  }
                  className="w-full px-3 py-2 text-xs font-bold rounded-lg border border-slate-200 bg-white"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {q.options.map((opt) => (
                    <div
                      key={opt.id}
                      className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg border ${
                        opt.isCorrect ? 'bg-emerald-50 border-emerald-400' : 'bg-white border-slate-200'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={opt.isCorrect}
                        aria-label={`Mark option ${opt.label} as correct`}
                        onChange={(e) =>
                          onQuizConfigChange({
                            ...quizConfig,
                            questions: quizConfig.questions.map((x) =>
                              x.id === q.id
                                ? {
                                    ...x,
                                    options: x.options.map((o) =>
                                      o.id === opt.id ? { ...o, isCorrect: e.target.checked } : o
                                    ),
                                  }
                                : x
                            ),
                          })
                        }
                      />
                      <span className="text-xs font-extrabold text-slate-700">{opt.label}.</span>
                      <input
                        type="text"
                        placeholder={`Option ${opt.label}`}
                        value={opt.text}
                        onChange={(e) =>
                          onQuizConfigChange({
                            ...quizConfig,
                            questions: quizConfig.questions.map((x) =>
                              x.id === q.id
                                ? {
                                    ...x,
                                    options: x.options.map((o) =>
                                      o.id === opt.id ? { ...o, text: e.target.value } : o
                                    ),
                                  }
                                : x
                            ),
                          })
                        }
                        className="flex-1 text-xs bg-transparent outline-none"
                      />
                    </div>
                  ))}
                </div>

                <input
                  type="text"
                  placeholder="Answer Explanation (shown after submit)..."
                  value={q.explanation || ''}
                  onChange={(e) =>
                    onQuizConfigChange({
                      ...quizConfig,
                      questions: quizConfig.questions.map((x) =>
                        x.id === q.id ? { ...x, explanation: e.target.value } : x
                      ),
                    })
                  }
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 bg-white"
                />

                {q.attachments.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {q.attachments.map((att) => (
                      <span
                        key={att.id}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white border border-purple-200 text-[10px] font-bold text-purple-900"
                      >
                        [{att.mediaType.toUpperCase()}] {att.title}
                        <button
                          type="button"
                          onClick={() =>
                            onQuizConfigChange({
                              ...quizConfig,
                              questions: quizConfig.questions.map((x) =>
                                x.id === q.id
                                  ? { ...x, attachments: x.attachments.filter((a) => a.id !== att.id) }
                                  : x
                              ),
                            })
                          }
                          className="text-rose-600 ml-1"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (contentType === 'game') {
    const gc: GameConfig = gameConfig || { gameType: 'memory', instructions: '', targetScore: 50 };
    const setGc = (patch: Partial<GameConfig>) => onGameConfigChange?.({ ...gc, ...patch });
    return (
      <div className="md:col-span-4 space-y-3 p-4 rounded-xl bg-emerald-50/40 border border-emerald-200">
        <div className="text-xs font-extrabold text-emerald-950">Interactive Game Configuration</div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label className="text-[11px] font-bold text-slate-600 block mb-1">Game Mode</label>
            <select
              value={gc.gameType}
              onChange={(e) => setGc({ gameType: e.target.value as GameConfig['gameType'] })}
              className="w-full px-3 py-2 text-xs font-bold rounded-lg border border-slate-200 bg-white"
            >
              <option value="memory">Vedic Memory Match</option>
              <option value="cravings">Healthy Craving Catch</option>
              <option value="myths">Myth vs Fact Challenge</option>
              <option value="kicks">Baby Kick &amp; Bond</option>
            </select>
          </div>
          <div>
            <label className="text-[11px] font-bold text-slate-600 block mb-1">Target Score</label>
            <input
              type="number"
              min={10}
              value={gc.targetScore ?? 50}
              onChange={(e) => setGc({ targetScore: Number(e.target.value) || 50 })}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white"
            />
          </div>
          <div>
            <label className="text-[11px] font-bold text-slate-600 block mb-1">Cover / Banner Image URL</label>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="https://.../game-cover.jpg"
                value={thumbnailUrl}
                onChange={(e) => onThumbnailChange(e.target.value)}
                className="flex-1 px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white"
              />
              <label className="cursor-pointer px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-900 text-white text-[11px] font-bold inline-flex items-center gap-1.5 shrink-0">
                <Upload className="w-3.5 h-3.5" />
                <span>{uploading ? '...' : 'Upload'}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) uploadSingleFile(f, onThumbnailChange);
                  }}
                />
              </label>
            </div>
          </div>
        </div>
        <div>
          <label className="text-[11px] font-bold text-slate-600 block mb-1">Game Instructions</label>
          <input
            type="text"
            placeholder="Play a 5-minute round to boost focus & bonding..."
            value={gc.instructions || ''}
            onChange={(e) => setGc({ instructions: e.target.value })}
            className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white"
          />
        </div>
      </div>
    );
  }

  return null;
}
