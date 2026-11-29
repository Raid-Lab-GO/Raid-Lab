import React, { useState } from 'react';
import { Upload } from 'lucide-react';
import type { Locale } from '@raid-lab/i18n';
import { scanAppraisalScreenshot, type IvVisionReading } from './ivBarReader';

interface IvVisionPanelProps {
  locale: Locale;
  onApplyIvs: (ivs: [number, number, number]) => void;
}

export const IvVisionPanel: React.FC<IvVisionPanelProps> = ({ locale, onApplyIvs }) => {
  const isPt = locale === 'pt';
  const [reading, setReading] = useState<IvVisionReading | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setScanning(true);
    setError(null);
    try {
      const result = await scanAppraisalScreenshot(file);
      if (!result) {
        setReading(null);
        setError(
          isPt
            ? 'Não foi possível localizar as 3 barras de avaliação neste print. Envie a tela com a avaliação aberta.'
            : 'Could not detect the 3 appraisal IV bars in this screenshot. Upload a screenshot with appraisal open.'
        );
      } else {
        setReading(result);
      }
    } catch {
      setError(isPt ? 'Falha ao ler a imagem localmente.' : 'Failed to read image locally.');
    } finally {
      setScanning(false);
    }
  };

  const ivPercent = reading ? Math.round(((reading.atkIV + reading.defIV + reading.staIV) / 45) * 100) : null;

  return (
    <div className="space-y-5">
      <label className="glass-control flex flex-col items-center justify-center gap-2.5 p-8 text-center cursor-pointer border-dashed hover:bg-white/80 dark:hover:bg-white/10 transition-colors">
        <Upload size={22} className="text-sky-600 dark:text-sky-400" />
        <span className="text-sm font-bold text-slate-900 dark:text-white">
          {scanning
            ? isPt
              ? 'Lendo barras de IV localmente...'
              : 'Reading IV bars locally...'
            : isPt
              ? 'Selecionar print da tela de avaliação'
              : 'Select appraisal screenshot'}
        </span>
        <span className="text-xs text-slate-500 dark:text-slate-400">
          {isPt
            ? 'Processamento 100% no seu navegador (Canvas local). Nenhuma imagem é enviada a servidores.'
            : '100% client-side in your browser (local Canvas). No image is ever uploaded.'}
        </span>
        <input
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={(e) => void handleFile(e.target.files?.[0])}
        />
      </label>

      {error && (
        <div className="rounded-[14px] border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs font-medium text-rose-700 dark:text-rose-300">
          {error}
        </div>
      )}

      {reading && (
        <div className="rounded-[18px] border border-emerald-500/30 bg-emerald-500/[0.06] p-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {isPt ? 'IVs Detectados' : 'Detected IVs'} · {ivPercent}%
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
            {isPt ? 'Checar no Rank PvP →' : 'Check in PvP Rank →'}
          </button>
        </div>
      )}
    </div>
  );
};
