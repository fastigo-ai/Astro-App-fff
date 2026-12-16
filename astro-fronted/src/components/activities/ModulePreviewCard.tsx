'use client';

import React, { useState, useRef } from 'react';
import {
  Play,
  Pause,
  Volume2,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  X,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { GalleryPhotoItem, QuizConfig, ReadingPageItem } from './types';

function CustomAudioPlayer({
  url,
  title,
  description,
  thumbnailUrl,
}: {
  url: string;
  title: string;
  description?: string;
  thumbnailUrl?: string;
}) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [speed, setSpeed] = useState(1);

  const togglePlay = () => {
    const el = audioRef.current;
    if (!el) return;
    if (playing) {
      el.pause();
      setPlaying(false);
    } else {
      el.play().catch(() => {});
      setPlaying(true);
    }
  };

  const fmt = (sec: number) => {
    if (!Number.isFinite(sec) || sec <= 0) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div className="mt-2 p-3 rounded-xl bg-gradient-to-r from-indigo-50 to-teal-50 border border-indigo-200 space-y-2">
      <audio
        ref={audioRef}
        src={url}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        onEnded={() => setPlaying(false)}
      />
      <div className="flex items-center gap-3">
        {thumbnailUrl ? (
          <img src={thumbnailUrl} alt={title} className="w-11 h-11 rounded-lg object-cover border border-white shadow-sm shrink-0" />
        ) : (
          <div className="w-11 h-11 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-bold text-xs shrink-0">
            ♪
          </div>
        )}
        <div className="min-w-0 flex-1">
          <div className="text-xs font-extrabold text-slate-900 truncate">{title}</div>
          {description && <div className="text-[10.5px] text-slate-600 truncate">{description}</div>}
        </div>
        <button
          type="button"
          onClick={togglePlay}
          className="w-8 h-8 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white flex items-center justify-center shrink-0"
          title={playing ? 'Pause' : 'Play'}
        >
          {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 ml-0.5" />}
        </button>
      </div>
      <div className="flex items-center gap-2 text-[10px] font-bold text-slate-600">
        <span>{fmt(currentTime)}</span>
        <input
          type="range"
          min={0}
          max={duration || 100}
          value={currentTime}
          aria-label="Audio progress"
          onChange={(e) => {
            const val = Number(e.target.value);
            if (audioRef.current) audioRef.current.currentTime = val;
            setCurrentTime(val);
          }}
          className="flex-1 accent-indigo-600 cursor-pointer"
        />
        <span>{fmt(duration)}</span>
      </div>
      <div className="flex items-center justify-between gap-2 text-[10px] font-bold text-slate-600">
        <div className="flex items-center gap-1.5">
          <Volume2 className="w-3.5 h-3.5 text-indigo-600" />
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={volume}
            aria-label="Audio volume"
            onChange={(e) => {
              const v = Number(e.target.value);
              setVolume(v);
              if (audioRef.current) audioRef.current.volume = v;
            }}
            className="w-16 accent-indigo-600 cursor-pointer"
          />
        </div>
        <div className="flex items-center gap-1">
          {[0.75, 1, 1.25, 1.5, 2].map((sp) => (
            <button
              key={sp}
              type="button"
              onClick={() => {
                setSpeed(sp);
                if (audioRef.current) audioRef.current.playbackRate = sp;
              }}
              className={`px-1.5 py-0.5 rounded ${
                speed === sp ? 'bg-indigo-600 text-white' : 'bg-white border border-slate-200 text-slate-600'
              }`}
            >
              {sp}x
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function ModulePreviewCard({ act }: { act: any }) {
  const cType = act.contentType as string | undefined;
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);
  const [pageIdx, setPageIdx] = useState(0);
  const [quizStarted, setQuizStarted] = useState(false);
  const [qIdx, setQIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string[]>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [vidSpeed, setVidSpeed] = useState(1);

  if (cType === 'audio' && act.mediaUrl) {
    return (
      <CustomAudioPlayer
        url={act.mediaUrl}
        title={act.title}
        description={act.description}
        thumbnailUrl={act.thumbnailUrl}
      />
    );
  }

  if (cType === 'video' && act.mediaUrl) {
    const ytMatch = String(act.mediaUrl).match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]+)/);
    return (
      <div className="mt-2 rounded-xl border border-slate-200 bg-black overflow-hidden">
        {ytMatch ? (
          <iframe
            className="w-full aspect-video"
            src={`https://www.youtube.com/embed/${ytMatch[1]}`}
            title={act.title}
            allowFullScreen
          />
        ) : (
          <div>
            <video
              ref={videoRef}
              controls
              poster={act.thumbnailUrl || undefined}
              className="w-full max-h-56 bg-black"
              src={act.mediaUrl}
            />
            <div className="px-2.5 py-1.5 bg-slate-900 flex items-center justify-between text-[10px] text-slate-300">
              <span>Speed:</span>
              <div className="flex gap-1">
                {[0.75, 1, 1.25, 1.5, 2].map((sp) => (
                  <button
                    key={sp}
                    type="button"
                    onClick={() => {
                      setVidSpeed(sp);
                      if (videoRef.current) videoRef.current.playbackRate = sp;
                    }}
                    className={`px-1.5 py-0.5 rounded font-bold ${
                      vidSpeed === sp ? 'bg-teal-600 text-white' : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    {sp}x
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (cType === 'photo' && Array.isArray(act.galleryPhotos) && act.galleryPhotos.length > 0) {
    const photos: GalleryPhotoItem[] = act.galleryPhotos;
    return (
      <div className="mt-2 space-y-2">
        <div className="grid grid-cols-3 gap-1.5">
          {photos.map((ph) => (
            <button
              key={ph.id}
              type="button"
              onClick={() => setLightboxUrl(ph.url)}
              className="relative group rounded-lg overflow-hidden border border-slate-200 aspect-square bg-slate-100"
            >
              <img src={ph.url} alt={ph.caption || 'Gallery'} className="w-full h-full object-cover" />
              <span className="absolute bottom-1 right-1 p-1 rounded bg-black/60 text-white opacity-0 group-hover:opacity-100 transition">
                <Maximize2 className="w-3 h-3" />
              </span>
            </button>
          ))}
        </div>
        {lightboxUrl && (
          <div className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4">
            <button
              type="button"
              onClick={() => setLightboxUrl(null)}
              className="absolute top-4 right-4 p-2 rounded-full bg-white/15 text-white hover:bg-white/25"
              title="Close viewer"
            >
              <X className="w-5 h-5" />
            </button>
            <img src={lightboxUrl} alt="Full view" className="max-w-full max-h-[85vh] rounded-xl shadow-2xl" />
          </div>
        )}
      </div>
    );
  }

  if (cType === 'reading' && Array.isArray(act.readingPages) && act.readingPages.length > 0) {
    const pages: ReadingPageItem[] = act.readingPages;
    const safeIdx = Math.min(pageIdx, pages.length - 1);
    const pg = pages[safeIdx];
    const pct = Math.round(((safeIdx + 1) / pages.length) * 100);
    return (
      <div className="mt-2 p-3 rounded-xl bg-amber-50/60 border border-amber-200 space-y-2">
        <div className="flex items-center justify-between text-[10.5px] font-bold text-amber-900">
          <span>
            Page {safeIdx + 1} of {pages.length}
          </span>
          <span>{pct}% Read</span>
        </div>
        <div className="w-full h-1.5 rounded-full bg-amber-200/70 overflow-hidden">
          <div className="h-full bg-amber-600 transition-all" style={{ width: `${pct}%` }} />
        </div>
        <div className="p-2.5 rounded-lg bg-white border border-amber-100 space-y-1.5">
          <div className="text-xs font-extrabold text-slate-900">{pg.heading}</div>
          {pg.imageUrl && (
            <img src={pg.imageUrl} alt={pg.heading} className="w-full h-32 object-cover rounded-lg" />
          )}
          <p className="text-[11px] text-slate-700 whitespace-pre-line">{pg.body}</p>
        </div>
        <div className="flex items-center justify-between">
          <button
            type="button"
            disabled={safeIdx === 0}
            onClick={() => setPageIdx((i) => Math.max(0, i - 1))}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-amber-200 text-[10.5px] font-bold text-slate-700 disabled:opacity-40"
          >
            <ChevronLeft className="w-3 h-3" /> Previous
          </button>
          <button
            type="button"
            disabled={safeIdx >= pages.length - 1}
            onClick={() => setPageIdx((i) => Math.min(pages.length - 1, i + 1))}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-600 text-white text-[10.5px] font-bold disabled:opacity-40"
          >
            Next <ChevronRight className="w-3 h-3" />
          </button>
        </div>
      </div>
    );
  }

  if (cType === 'quiz' && act.quizConfig?.questions?.length > 0) {
    const qc: QuizConfig = act.quizConfig;
    const questions = qc.questions;
    const score = questions.filter((q) => {
      const sel = answers[q.id] || [];
      const correctIds = q.options.filter((o) => o.isCorrect).map((o) => o.id);
      if (correctIds.length === 0) return false;
      return sel.length === correctIds.length && correctIds.every((id) => sel.includes(id));
    }).length;
    const pct = Math.round((score / questions.length) * 100);
    const passed = pct >= (qc.passingPercentage || 60);

    if (!quizStarted) {
      return (
        <div className="mt-2 p-3 rounded-xl bg-purple-50 border border-purple-200 flex items-center justify-between gap-2">
          <div className="text-[11px] text-purple-950">
            <strong>{questions.length} Questions</strong> • Pass: {qc.passingPercentage}%
            {qc.timeLimitMinutes ? ` • ${qc.timeLimitMinutes}m` : ''}
          </div>
          <button
            type="button"
            onClick={() => {
              setQuizStarted(true);
              setQuizSubmitted(false);
              setAnswers({});
              setQIdx(0);
            }}
            className="px-3 py-1 rounded-lg bg-purple-700 hover:bg-purple-800 text-white text-[11px] font-bold"
          >
            Preview / Attempt Quiz
          </button>
        </div>
      );
    }

    const safeQIdx = Math.min(qIdx, Math.max(0, questions.length - 1));
    const activeList = qc.displayMode === 'one_by_one' ? [questions[safeQIdx]].filter(Boolean) : questions;

    return (
      <div className="mt-2 p-3 rounded-xl bg-purple-50/80 border border-purple-200 space-y-2.5">
        {quizSubmitted ? (
          <div className="space-y-2">
            <div
              className={`p-2.5 rounded-lg border text-xs font-extrabold flex items-center justify-between ${
                passed
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                  : 'bg-rose-50 border-rose-300 text-rose-900'
              }`}
            >
              <span>
                {passed ? '✓ Passed!' : '✗ Not Passed'} — {score}/{questions.length} ({pct}%)
              </span>
              <button
                type="button"
                onClick={() => setQuizStarted(false)}
                className="text-[10.5px] underline"
              >
                Close
              </button>
            </div>
            {qc.showAnswersAfterSubmit &&
              questions.map((q, idx) => {
                const sel = answers[q.id] || [];
                const correctOpts = q.options.filter((o) => o.isCorrect);
                const correctIds = correctOpts.map((o) => o.id);
                const isRight =
                  correctIds.length > 0 &&
                  sel.length === correctIds.length &&
                  correctIds.every((id) => sel.includes(id));
                return (
                  <div key={q.id} className="p-2 rounded-lg bg-white border border-slate-200 text-[11px] space-y-1">
                    <div className="font-bold text-slate-900 flex items-center gap-1">
                      {isRight ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      ) : (
                        <XCircle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                      )}
                      <span>
                        Q{idx + 1}: {q.questionText}
                      </span>
                    </div>
                    <div className="text-emerald-700 font-semibold">
                      Correct: {correctOpts.map((c) => `${c.label}. ${c.text}`).join(', ')}
                    </div>
                    {q.explanation && <div className="text-slate-500">{q.explanation}</div>}
                  </div>
                );
              })}
          </div>
        ) : (
          <div className="space-y-2.5">
            {activeList.map((q) => (
              <div key={q.id} className="p-2.5 rounded-lg bg-white border border-purple-100 space-y-1.5">
                <div className="text-xs font-bold text-slate-900">
                  {qc.displayMode === 'one_by_one' ? `Q${qIdx + 1}/${questions.length}: ` : ''}
                  {q.questionText}
                </div>
                <div className="space-y-1">
                  {q.options.map((opt) => {
                    const isChecked = (answers[q.id] || []).includes(opt.id);
                    const multiMode = q.options.filter((o) => o.isCorrect).length > 1;
                    return (
                      <label
                        key={opt.id}
                        className={`flex items-center gap-2 px-2 py-1 rounded border text-[11px] cursor-pointer ${
                          isChecked
                            ? 'bg-purple-50 border-purple-400 font-bold'
                            : 'bg-slate-50 border-slate-200'
                        }`}
                      >
                        <input
                          type={multiMode ? 'checkbox' : 'radio'}
                          name={`attempt_${q.id}`}
                          checked={isChecked}
                          onChange={() => {
                            if (multiMode) {
                              setAnswers((a) => {
                                const prev = a[q.id] || [];
                                return {
                                  ...a,
                                  [q.id]: prev.includes(opt.id)
                                    ? prev.filter((id) => id !== opt.id)
                                    : [...prev, opt.id],
                                };
                              });
                            } else {
                              setAnswers((a) => ({ ...a, [q.id]: [opt.id] }));
                            }
                          }}
                        />
                        <span>
                          {opt.label}. {opt.text}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            ))}
            <div className="flex items-center justify-between gap-2">
              {qc.displayMode === 'one_by_one' && (
                <div className="flex gap-1">
                  <button
                    type="button"
                    disabled={qIdx === 0}
                    onClick={() => setQIdx((i) => Math.max(0, i - 1))}
                    className="px-2 py-1 rounded bg-white border border-purple-200 text-[10.5px] font-bold disabled:opacity-40"
                  >
                    Prev
                  </button>
                  <button
                    type="button"
                    disabled={qIdx >= questions.length - 1}
                    onClick={() => setQIdx((i) => Math.min(questions.length - 1, i + 1))}
                    className="px-2 py-1 rounded bg-white border border-purple-200 text-[10.5px] font-bold disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              )}
              <button
                type="button"
                onClick={() => setQuizSubmitted(true)}
                className="ml-auto px-3 py-1 rounded-lg bg-purple-700 hover:bg-purple-800 text-white text-[11px] font-bold"
              >
                Submit Quiz
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  return null;
}
