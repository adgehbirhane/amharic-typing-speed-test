'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Download, ImageIcon, Share2, X } from 'lucide-react';
import { experience, levelInfo, readAchievementData } from '@/lib/achievements';
import { cardToBlob, drawShareCard, loadCardFont, type ShareCardData } from '@/lib/shareCard';
import { currentStreak, getActivity } from '@/lib/storage';

export const SITE_HOST = 'typeamharic.netlify.app';

/** Level, streak and date for the bottom of a card. */
export function cardChips(now = new Date()): string[] {
  const data = readAchievementData();
  const chips: string[] = [];
  if (data.history.length > 0) chips.push(`ደረጃ ${levelInfo(experience(data)).level}`);
  const streak = currentStreak(getActivity(), now);
  if (streak > 0) chips.push(`${streak} ቀን በተከታታይ`);
  chips.push(now.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }));
  return chips;
}

/**
 * "Share image": draws the result card, shows a preview, then shares it through
 * the phone's share sheet (Telegram, Facebook…) or downloads it.
 */
export function ShareImageButton({ getData, fileName = 'typeamharic-result.png' }: { getData: () => ShareCardData; fileName?: string }) {
  const [open, setOpen] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [canShareFile, setCanShareFile] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    (async () => {
      await loadCardFont();
      const canvas = canvasRef.current ?? document.createElement('canvas');
      canvasRef.current = canvas;
      const data = getData();
      drawShareCard(canvas, data);
      const blob = await cardToBlob(canvas);
      if (cancelled) return;
      setPreview(canvas.toDataURL('image/png'));
      if (blob) {
        const f = new File([blob], fileName, { type: 'image/png' });
        setFile(f);
        setCanShareFile(typeof navigator !== 'undefined' && !!navigator.canShare?.({ files: [f] }));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [open, getData, fileName]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [open]);

  const share = async () => {
    if (!file) return;
    const data = getData();
    try {
      await navigator.share({ files: [file], text: `${data.headline} · ${data.main.value} ${data.main.label} · https://${SITE_HOST}` });
      setStatus('ተጋርቷል');
    } catch {
      // The person closed the share sheet.
    }
  };

  const download = () => {
    if (!preview) return;
    const a = document.createElement('a');
    a.href = preview;
    a.download = fileName;
    a.click();
    setStatus('ምስሉ ወርዷል');
  };

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setStatus(null);
          setPreview(null);
          setOpen(true);
        }}
        className="btn-secondary"
      >
        <ImageIcon size={16} /> ምስል አጋራ
      </button>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Share your result as an image"
          onClick={() => setOpen(false)}
        >
          <div className="toast-in w-full max-w-2xl rounded-2xl bg-sub-alt p-4 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-semibold text-main">ውጤትዎን ያጋሩ</h2>
              <button type="button" onClick={() => setOpen(false)} className="text-sub hover:text-text" aria-label="Close">
                <X size={18} />
              </button>
            </div>
            <div className="aspect-[1200/630] w-full overflow-hidden rounded-xl bg-bg">
              {preview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={preview} alt="Your result card" className="h-full w-full object-contain" data-testid="share-preview" />
              ) : (
                <div className="flex h-full items-center justify-center text-sm text-sub">ምስሉ እየተዘጋጀ ነው…</div>
              )}
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
              {canShareFile && (
                <button type="button" onClick={share} className="btn-primary" disabled={!file}>
                  <Share2 size={16} /> አጋራ
                </button>
              )}
              <button type="button" onClick={download} className={canShareFile ? 'btn-secondary' : 'btn-primary'} disabled={!preview}>
                <Download size={16} /> አውርድ
              </button>
            </div>
            <p className="mt-2 h-5 text-center text-sm text-success" aria-live="polite">
              {status}
            </p>
          </div>
        </div>
      )}
    </>
  );
}
