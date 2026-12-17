'use client';

import React, { useRef, useState, useEffect } from 'react';
import {
  Bold,
  Italic,
  Underline,
  Heading1,
  Heading2,
  List,
  ListOrdered,
  Quote,
  Image as ImageIcon,
  Link2,
  Eye,
  Edit3,
  Upload,
  Minus,
} from 'lucide-react';
import { api } from '@/lib/api';

interface RichBlogEditorProps {
  valueHtml: string;
  onChange: (html: string, plainText: string) => void;
}

export default function RichBlogEditor({ valueHtml, onChange }: RichBlogEditorProps) {
  const editorRef = useRef<HTMLDivElement | null>(null);
  const [previewMode, setPreviewMode] = useState(false);
  const [showImageBar, setShowImageBar] = useState(false);
  const [imgUrl, setImgUrl] = useState('');
  const [imgCaption, setImgCaption] = useState('');
  const [uploadingImg, setUploadingImg] = useState(false);

  // Sync external valueHtml (e.g., on Edit or Reset) without resetting cursor during typing
  useEffect(() => {
    const el = editorRef.current;
    if (!el) return;
    if (el.innerHTML !== valueHtml) {
      el.innerHTML = valueHtml || '';
    }
  }, [valueHtml]);

  const emitChange = () => {
    const el = editorRef.current;
    if (!el) return;
    onChange(el.innerHTML, el.innerText || '');
  };

  const exec = (cmd: string, val?: string) => {
    if (previewMode) return;
    editorRef.current?.focus();
    document.execCommand(cmd, false, val);
    emitChange();
  };

  const insertHtmlAtCursor = (html: string) => {
    if (previewMode) setPreviewMode(false);
    setTimeout(() => {
      editorRef.current?.focus();
      document.execCommand('insertHTML', false, html);
      emitChange();
    }, 0);
  };

  const handleInsertImage = (url: string, caption?: string) => {
    const cleanUrl = url.trim();
    if (!cleanUrl) return;
    const capHtml = caption?.trim()
      ? `<figcaption style="font-size:11px;color:#64748b;text-align:center;margin-top:4px;">${caption.trim()}</figcaption>`
      : '';
    insertHtmlAtCursor(
      `<figure style="margin:12px 0;"><img src="${cleanUrl}" alt="${caption || 'Story image'}" style="max-width:100%;border-radius:12px;display:block;margin:0 auto;" />${capHtml}</figure><p><br/></p>`
    );
    setImgUrl('');
    setImgCaption('');
    setShowImageBar(false);
  };

  const handleUploadInlineImage = async (file: File) => {
    setUploadingImg(true);
    try {
      const res = await api.uploadMedia(file);
      if (res?.success && res?.url) {
        handleInsertImage(res.url, imgCaption || file.name.replace(/\.[^.]+$/, ''));
      }
    } finally {
      setUploadingImg(false);
    }
  };

  return (
    <div className="rounded-xl border border-amber-200 bg-white overflow-hidden">
      {/* Toolbar */}
      <div className="px-3 py-2 bg-amber-50/70 border-b border-amber-200 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1">
          <button
            type="button"
            onClick={() => exec('formatBlock', '<h1>')}
            className="p-1.5 rounded hover:bg-amber-100 text-slate-700"
            title="Heading 1"
          >
            <Heading1 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => exec('formatBlock', '<h2>')}
            className="p-1.5 rounded hover:bg-amber-100 text-slate-700"
            title="Heading 2"
          >
            <Heading2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => exec('formatBlock', '<p>')}
            className="px-2 py-1 rounded hover:bg-amber-100 text-[10.5px] font-bold text-slate-700"
            title="Paragraph"
          >
            P
          </button>
          <span className="w-px h-4 bg-amber-200 mx-0.5" />
          <button
            type="button"
            onClick={() => exec('bold')}
            className="p-1.5 rounded hover:bg-amber-100 text-slate-700"
            title="Bold"
          >
            <Bold className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => exec('italic')}
            className="p-1.5 rounded hover:bg-amber-100 text-slate-700"
            title="Italic"
          >
            <Italic className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => exec('underline')}
            className="p-1.5 rounded hover:bg-amber-100 text-slate-700"
            title="Underline"
          >
            <Underline className="w-3.5 h-3.5" />
          </button>
          <span className="w-px h-4 bg-amber-200 mx-0.5" />
          <button
            type="button"
            onClick={() => exec('insertUnorderedList')}
            className="p-1.5 rounded hover:bg-amber-100 text-slate-700"
            title="Bullet List"
          >
            <List className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => exec('insertOrderedList')}
            className="p-1.5 rounded hover:bg-amber-100 text-slate-700"
            title="Numbered List"
          >
            <ListOrdered className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => exec('formatBlock', '<blockquote>')}
            className="p-1.5 rounded hover:bg-amber-100 text-slate-700"
            title="Quote"
          >
            <Quote className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => insertHtmlAtCursor('<hr style="margin:14px 0;border-color:#fde68a;" /><p><br/></p>')}
            className="p-1.5 rounded hover:bg-amber-100 text-slate-700"
            title="Divider"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          <span className="w-px h-4 bg-amber-200 mx-0.5" />
          <button
            type="button"
            onClick={() => setShowImageBar((v) => !v)}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-bold transition ${
              showImageBar ? 'bg-amber-600 text-white' : 'bg-white border border-amber-300 text-amber-900 hover:bg-amber-100'
            }`}
            title="Insert Image inside Blog"
          >
            <ImageIcon className="w-3.5 h-3.5" />
            <span>Insert Image</span>
          </button>
          <button
            type="button"
            onClick={() => {
              const link = window.prompt('Enter link URL (https://...)');
              if (link) exec('createLink', link);
            }}
            className="p-1.5 rounded hover:bg-amber-100 text-slate-700"
            title="Insert Link"
          >
            <Link2 className="w-3.5 h-3.5" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => setPreviewMode((v) => !v)}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-amber-200 text-[11px] font-bold text-slate-700 hover:bg-amber-100"
        >
          {previewMode ? (
            <>
              <Edit3 className="w-3 h-3" /> Back to Editor
            </>
          ) : (
            <>
              <Eye className="w-3 h-3" /> Preview Blog
            </>
          )}
        </button>
      </div>

      {/* Inline Image Insert Drawer */}
      {showImageBar && (
        <div className="px-3 py-2.5 bg-amber-50/40 border-b border-amber-200 flex flex-wrap items-center gap-2">
          <input
            type="text"
            placeholder="Paste image URL (https://...)..."
            value={imgUrl}
            onChange={(e) => setImgUrl(e.target.value)}
            className="flex-1 min-w-[180px] px-2.5 py-1.5 text-xs rounded-lg border border-amber-200 bg-white"
          />
          <input
            type="text"
            placeholder="Image caption (optional)"
            value={imgCaption}
            onChange={(e) => setImgCaption(e.target.value)}
            className="w-44 px-2.5 py-1.5 text-xs rounded-lg border border-amber-200 bg-white"
          />
          <button
            type="button"
            onClick={() => handleInsertImage(imgUrl, imgCaption)}
            className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold"
          >
            Insert
          </button>
          <label className="cursor-pointer inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-bold">
            <Upload className="w-3 h-3" />
            <span>{uploadingImg ? 'Uploading...' : 'Upload Image'}</span>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleUploadInlineImage(f);
              }}
            />
          </label>
        </div>
      )}

      {/* Editor / Preview Surface */}
      {previewMode ? (
        <div
          className="p-4 min-h-[200px] prose prose-sm max-w-none text-slate-800 bg-white [&_h1]:text-lg [&_h1]:font-extrabold [&_h2]:text-base [&_h2]:font-bold [&_blockquote]:border-l-4 [&_blockquote]:border-amber-400 [&_blockquote]:pl-3 [&_blockquote]:italic [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5"
          dangerouslySetInnerHTML={{
            __html: valueHtml || '<p class="text-slate-400">Nothing written yet...</p>',
          }}
        />
      ) : (
        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          onInput={emitChange}
          data-placeholder="Write your blog-style story here... Use the toolbar above to add headings, bold text, quotes, lists, and inline images."
          className="p-4 min-h-[200px] text-xs leading-relaxed text-slate-800 outline-none [&_h1]:text-lg [&_h1]:font-extrabold [&_h1]:my-2 [&_h2]:text-base [&_h2]:font-bold [&_h2]:my-1.5 [&_blockquote]:border-l-4 [&_blockquote]:border-amber-400 [&_blockquote]:pl-3 [&_blockquote]:italic [&_blockquote]:my-2 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 empty:before:content-[attr(data-placeholder)] empty:before:text-slate-400"
        />
      )}
    </div>
  );
}
