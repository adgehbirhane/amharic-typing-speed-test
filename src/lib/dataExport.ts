import { localSnapshot } from '@/lib/sync/local';
import { SITE_URL } from '@/lib/site';

/**
 * Everything this site keeps about the person on this device, as one JSON file they can
 * download: tests, lessons, daily challenges, games, heritage places, streaks, settings.
 */
export function exportData(now = new Date()): { filename: string; json: string } {
  const data = {
    exportedAt: now.toISOString(),
    site: SITE_URL,
    format: 'amharic-typing-export/1',
    ...localSnapshot(),
  };
  const day = now.toISOString().slice(0, 10);
  return { filename: `amharic-typing-data-${day}.json`, json: JSON.stringify(data, null, 2) };
}

/** Starts the download in the browser. */
export function downloadData(): void {
  const { filename, json } = exportData();
  const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
