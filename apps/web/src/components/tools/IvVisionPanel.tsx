import React, { useState } from 'react';
import { Upload } from 'lucide-react';
import { TRANSLATIONS, type Locale } from '@raid-lab/i18n';
import { FieldLabel } from '@raid-lab/ui';
import { MAX_IMAGE_BYTES, scanAppraisalScreenshot, type IvVisionReading } from './ivBarReader';

interface IvVisionPanelProps {
  locale: Locale;
  onApplyIvs: (ivs: [number, number, number]) => void;
}

export const IvVisionPanel: React.FC<IvVisionPanelProps> = ({ locale, onApplyIvs }) => {
  const t = TRANSLATIONS[locale];
  const [reading, setReading] = useState<IvVisionReading | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    if (file.size > MAX_IMAGE_BYTES) {
      setReading(null);
      setError(t.tools.visionTooLarge);
      return;
    }
    setScanning(true);
    setError(null);
    try {
      const result = await scanAppraisalScreenshot(file);
      if (!result) {
        setReading(null);
        setError(t.tools.visionNotDetected);
      } else {
        setReading(result);
      }
    } catch {
      setError(t.tools.visionReadFailed);
    } finally {
      setScanning(false);
    }
  };

  const ivPercent = reading ? Math.round(((reading.atkIV + reading.defIV + reading.staIV) / 45) * 100) : null;

  return (
    <div className="space-y-4">
      <FieldLabel label={t.tools.visionTitle} info={t.tools.visionInfo} />

      <label className="glass-control flex flex-col items-center justify-center gap-2.5 p-8 text-center cursor-pointer border-dashed hover:bg-white/80 dark:hover:bg-white/10 focus-within:ring-2 focus-within:ring-sky-500 transition-colors">
        <Upload size={22} className="text-sky-600 dark:text-sky-400" />
        <span className="text-sm font-bold text-slate-900 dark:text-white">
          {scanning ? t.tools.visionScanning : t.tools.visionSelectPrompt}
        </span>
        <input
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={(e) => void handleFile(e.target.files?.[0])}
        />
      </label>

      {error && (
        <div
          role="alert"
          className="rounded-[14px] border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs font-medium text-rose-700 dark:text-rose-300"
        >
          {error}
        </div>
      )}

      {reading && (
        <div className="rounded-[18px] border border-emerald-500/30 bg-emerald-500/[0.06] p-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <div className="text-xs font-semibold font-mono tabular-nums text-slate-500 dark:text-slate-400">
              {t.tools.visionDetected} · {ivPercent}%
            </div>
            <div className="font-mono text-2xl font-extrabold tabular-nums text-slate-900 dark:text-white">
              {reading.atkIV} / {reading.defIV} / {reading.staIV}
            </div>
          </div>
          <button
            type="button"
            onClick={() => onApplyIvs([reading.atkIV, reading.defIV, reading.staIV])}
            className="rounded-[14px] bg-sky-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-sky-700 transition-colors"
          >
            {t.tools.visionCheckPvp}
          </button>
        </div>
      )}
    </div>
  );
};
