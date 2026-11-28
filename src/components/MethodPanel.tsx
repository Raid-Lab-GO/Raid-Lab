// "How we calculate" tab: renders the explanation in src/i18n/method.ts.
import React from 'react';
import { BookOpen, ExternalLink } from 'lucide-react';
import type { Locale } from '../i18n/translations';
import { METHOD, METHOD_SOURCES } from '../i18n/method';

export const MethodPanel: React.FC<{ locale: Locale }> = ({ locale }) => {
  const m = METHOD[locale];
  return (
    <section className="glass-panel p-6 sm:p-8 max-w-3xl mx-auto" aria-labelledby="method-title">
      <div className="flex items-center gap-2.5">
        <BookOpen size={20} className="text-sky-600 dark:text-sky-400" />
        <h2 id="method-title" className="text-lg font-bold text-slate-900 dark:text-white">
          {m.title}
        </h2>
      </div>
      <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{m.intro}</p>

      <div className="mt-6 space-y-6">
        {m.sections.map((section) => (
          <div key={section.title}>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">{section.title}</h3>
            {section.formula && (
              <pre className="mt-2 whitespace-pre-wrap rounded-[12px] bg-slate-900/[0.05] dark:bg-white/[0.06] px-3 py-2 font-mono text-xs text-slate-800 dark:text-slate-100">
                {section.formula}
              </pre>
            )}
            {section.paragraphs.map((para) => (
              <p key={para} className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {para}
              </p>
            ))}
          </div>
        ))}
      </div>

      <h3 className="mt-8 text-sm font-bold text-slate-900 dark:text-white">{m.sourcesTitle}</h3>
      <ul className="mt-2 space-y-1.5 text-sm">
        {METHOD_SOURCES.map((src) => (
          <li key={src.url}>
            <a
              href={src.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-sky-700 hover:underline dark:text-sky-400"
            >
              {src.label}
              <ExternalLink size={12} />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
};
