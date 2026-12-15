'use client';

import React, { useState, useEffect } from 'react';
import { Tag, Plus, X } from 'lucide-react';
import { TagRecord } from './types';

const STORAGE_KEY = 'astrobaby_activity_tags_v2';

const DEFAULT_TAGS: TagRecord[] = [
  { id: 'tag_1', title: 'Morning Yoga', description: 'Content for morning yoga practice and routines.', status: 'active' },
  { id: 'tag_2', title: 'Morning Meditation', description: 'Audio sessions designed for peaceful morning routines.', status: 'active' },
  { id: 'tag_3', title: 'Stress Relief', description: 'Content related to relaxation and stress management.', status: 'active' },
  { id: 'tag_4', title: 'Pranayama', description: 'Breathing exercises and Kumbhaka therapy.', status: 'active' },
  { id: 'tag_5', title: 'Fertility', description: 'Conception-supportive practices and nutrition.', status: 'active' },
  { id: 'tag_6', title: '432Hz', description: 'Soothing 432Hz classical ragas and chants.', status: 'active' },
  { id: 'tag_7', title: 'Beginner', description: 'Gentle introductory sessions for newcomers.', status: 'active' },
];

interface TagSelectorProps {
  selectedTags: string[];
  onChange: (tags: string[]) => void;
}

export default function TagSelector({ selectedTags, onChange }: TagSelectorProps) {
  const [availableTags, setAvailableTags] = useState<TagRecord[]>(DEFAULT_TAGS);
  const [showCreateTag, setShowCreateTag] = useState(false);
  const [newTagTitle, setNewTagTitle] = useState('');
  const [newTagDesc, setNewTagDesc] = useState('');
  const [tagSearch, setTagSearch] = useState('');

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setAvailableTags(parsed);
        }
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const persistTags = (next: TagRecord[]) => {
    setAvailableTags(next);
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore
      }
    }
  };

  const handleToggleTag = (title: string) => {
    const exists = selectedTags.some((t) => t.toLowerCase() === title.toLowerCase());
    if (exists) {
      onChange(selectedTags.filter((t) => t.toLowerCase() !== title.toLowerCase()));
    } else {
      onChange([...selectedTags, title]);
    }
  };

  const handleCreateTag = () => {
    const trimmed = newTagTitle.trim();
    if (!trimmed) return;
    const existing = availableTags.find((t) => t.title.toLowerCase() === trimmed.toLowerCase());
    const canonical = existing ? existing.title : trimmed;
    if (!existing) {
      persistTags([
        ...availableTags,
        {
          id: `tag_${Date.now()}`,
          title: canonical,
          description: newTagDesc.trim() || `Tag for ${canonical}`,
          status: 'active',
        },
      ]);
    }
    if (!selectedTags.some((t) => t.toLowerCase() === canonical.toLowerCase())) {
      onChange([...selectedTags, canonical]);
    }
    setNewTagTitle('');
    setNewTagDesc('');
    setShowCreateTag(false);
  };

  const filteredTags = availableTags.filter(
    (t) =>
      t.status === 'active' &&
      (tagSearch.trim()
        ? t.title.toLowerCase().includes(tagSearch.trim().toLowerCase()) ||
          (t.description || '').toLowerCase().includes(tagSearch.trim().toLowerCase())
        : true)
  );

  return (
    <div className="p-3.5 rounded-xl bg-white border border-slate-200 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] font-extrabold text-slate-800 flex items-center gap-1.5">
          <Tag className="w-3.5 h-3.5 text-teal-600" />
          <span>Tags ({selectedTags.length} selected)</span>
        </span>
        <div className="flex items-center gap-1.5">
          <input
            id="tag-search-input"
            name="tagSearch"
            type="text"
            placeholder="Search tags..."
            value={tagSearch}
            onChange={(e) => setTagSearch(e.target.value)}
            className="w-32 px-2.5 py-1 text-[10.5px] rounded-md border border-slate-200 bg-slate-50"
          />
          <button
            type="button"
            onClick={() => setShowCreateTag((v) => !v)}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-teal-600 hover:bg-teal-700 text-white text-[10.5px] font-bold"
          >
            <Plus className="w-3 h-3" /> {showCreateTag ? 'Close' : 'Create New Tag'}
          </button>
        </div>
      </div>

      {showCreateTag && (
        <div className="p-3 rounded-lg bg-teal-50/70 border border-teal-200 grid grid-cols-1 sm:grid-cols-3 gap-2 items-end">
          <div>
            <label htmlFor="new-tag-title" className="block text-[10px] font-bold text-teal-950 mb-1">
              Tag Title *
            </label>
            <input
              id="new-tag-title"
              name="newTagTitle"
              type="text"
              placeholder="e.g. Morning Meditation"
              value={newTagTitle}
              onChange={(e) => setNewTagTitle(e.target.value)}
              className="w-full px-2.5 py-1.5 text-xs rounded-md border border-teal-200 bg-white"
            />
          </div>
          <div>
            <label htmlFor="new-tag-desc" className="block text-[10px] font-bold text-teal-950 mb-1">
              Tag Description *
            </label>
            <input
              id="new-tag-desc"
              name="newTagDesc"
              type="text"
              placeholder="Explain what this tag represents..."
              value={newTagDesc}
              onChange={(e) => setNewTagDesc(e.target.value)}
              className="w-full px-2.5 py-1.5 text-xs rounded-md border border-teal-200 bg-white"
            />
          </div>
          <button
            type="button"
            onClick={handleCreateTag}
            className="px-3 py-1.5 rounded-md bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold"
          >
            + Save &amp; Attach Tag
          </button>
        </div>
      )}

      {selectedTags.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {selectedTags.map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-teal-700 text-white text-[10.5px] font-bold"
            >
              #{tag}
              <button
                type="button"
                onClick={() => handleToggleTag(tag)}
                className="hover:text-rose-200"
                title={`Remove ${tag}`}
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>
      )}

      <div className="flex flex-wrap gap-1.5 pt-1">
        {filteredTags.map((tag) => {
          const active = selectedTags.some((t) => t.toLowerCase() === tag.title.toLowerCase());
          return (
            <button
              key={tag.id}
              type="button"
              title={tag.description || tag.title}
              onClick={() => handleToggleTag(tag.title)}
              className={`px-2 py-0.5 rounded-full text-[10px] font-bold border transition ${
                active
                  ? 'bg-teal-50 text-teal-800 border-teal-400'
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {active ? '✓ ' : '+ '}
              {tag.title}
            </button>
          );
        })}
      </div>
    </div>
  );
}
