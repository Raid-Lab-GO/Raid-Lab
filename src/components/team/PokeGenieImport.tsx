// Team tab: "Import from Poke Genie" button and the report of what was added and skipped.
// The CSV is read with FileReader in the browser; nothing is uploaded.
import React, { useRef, useState } from 'react';
import { FileUp, X } from 'lucide-react';
import type { SavedTeamPokemon } from '../../types/pokemon';
import {
  countSkipReasons,
  importPokeGenieCsv,
  PokeGenieFormatError,
  type PokeGenieImportResult,
  type PokeGenieSkipReason,
} from '../../state/pokeGenieImport';
import { TRANSLATIONS, type Locale } from '../../i18n/translations';
import { InfoTip } from '../ui/InfoTip';

interface PokeGenieImportProps {
  team: SavedTeamPokemon[];
  locale: Locale;
  onImport: (members: SavedTeamPokemon[]) => void;
}

type ImportReport = { kind: 'done'; result: PokeGenieImportResult } | { kind: 'error'; message: string };

// Reasons worth listing row by row: the rest (no IVs, no moves, duplicates)
// are expected for most of a collection and only need a count.
const ROWS_TO_CHECK: ReadonlySet<PokeGenieSkipReason> = new Set(['unknownPokemon', 'unknownMove', 'invalidLevel']);
const MAX_ROWS_LISTED = 50;
// A Poke Genie export of ~3,000 Pokémon is about 650 KB, so
// 20 MB leaves plenty of room while keeping a wrong file from freezing the tab.
const MAX_FILE_BYTES = 20 * 1024 * 1024;

export const PokeGenieImportButton: React.FC<PokeGenieImportProps> = ({ team, locale, onImport }) => {
  const t = TRANSLATIONS[locale];
  const inputRef = useRef<HTMLInputElement>(null);
  const [report, setReport] = useState<ImportReport | null>(null);

  const handleText = (text: string) => {
    try {
      const result = importPokeGenieCsv(text, team);
      if (result.members.length > 0) onImport(result.members);
      setReport({ kind: 'done', result });
    } catch (err) {
      setReport({
        kind: 'error',
        message: err instanceof PokeGenieFormatError ? t.teamImportFormatError : t.teamImportReadError,
      });
    }
  };

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > MAX_FILE_BYTES) {
      setReport({ kind: 'error', message: t.teamImportFormatError });
      return;
    }
    file.text().then(handleText, () => setReport({ kind: 'error', message: t.teamImportReadError }));
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="glass-control inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100 whitespace-nowrap"
        >
          <FileUp size={15} className="text-sky-600 dark:text-sky-400" />
          <span>{t.teamImportButton}</span>
        </button>
        <InfoTip text={t.info.pokeGenieImport} label={t.teamImportButton} />
        <input ref={inputRef} type="file" accept=".csv,text/csv" className="hidden" onChange={handleFile} />
      </div>
      {report && <ImportReportCard report={report} locale={locale} onDismiss={() => setReport(null)} />}
    </div>
  );
};

const ImportReportCard: React.FC<{ report: ImportReport; locale: Locale; onDismiss: () => void }> = ({
  report,
  locale,
  onDismiss,
}) => {
  const t = TRANSLATIONS[locale];
  const isError = report.kind === 'error';
  const toCheck = isError ? [] : report.result.skipped.filter((s) => ROWS_TO_CHECK.has(s.reason));

  return (
    <div
      role="status"
      className={`relative rounded-[16px] border px-4 py-3 pr-10 text-xs ${
        isError
          ? 'border-rose-500/30 bg-rose-500/[0.06] text-rose-700 dark:text-rose-300'
          : 'border-emerald-500/30 bg-emerald-500/[0.06] text-slate-700 dark:text-slate-200'
      }`}
    >
      <button
        type="button"
        onClick={onDismiss}
        title={t.teamImportDismiss}
        aria-label={t.teamImportDismiss}
        className="absolute right-2 top-2 rounded-[10px] p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-white"
      >
        <X size={14} />
      </button>
      {isError ? (
        <p className="font-semibold">{report.message}</p>
      ) : (
        <>
          <p className="font-semibold text-slate-900 dark:text-white">
            {t.teamImportResult(report.result.members.length, report.result.skipped.length)}
          </p>
          <ul className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-slate-600 dark:text-slate-300">
            {countSkipReasons(report.result.skipped).map(({ reason, count }) => (
              <li key={reason}>
                {t.teamImportSkipReasons[reason]}: <span className="font-mono tabular-nums">{count}</span>
              </li>
            ))}
          </ul>
          {toCheck.length > 0 && (
            <details className="mt-2">
              <summary className="cursor-pointer font-semibold text-amber-700 dark:text-amber-300">
                {t.teamImportRowsToCheck} ({toCheck.length})
              </summary>
              <ul className="mt-1.5 space-y-0.5 font-mono text-[11px]">
                {toCheck.slice(0, MAX_ROWS_LISTED).map((s) => (
                  <li key={s.row}>
                    {t.teamImportRow(s.row)} · {s.name} · {t.teamImportSkipReasons[s.reason]}
                    {s.detail ? ` (${s.detail})` : ''}
                  </li>
                ))}
              </ul>
            </details>
          )}
        </>
      )}
    </div>
  );
};
