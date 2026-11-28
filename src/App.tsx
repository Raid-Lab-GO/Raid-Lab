import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeftRight, Check, Link2, Moon, RotateCcw, Sun } from 'lucide-react';
import type {
  BattleConfig,
  ComparisonSnapshot,
  Pokemon,
  SavedTeamPokemon,
  TopCounterEntry,
} from './types/pokemon';
import {
  calculateRaidBattle,
  CHARGED_MOVES,
  FAST_MOVES,
  getDefaultMoveForPokemon,
  MOVES_MAP,
  POKEMON_LIST,
  POKEMON_MAP,
  rankAttackerMovesets,
} from './utils/calculator';
import { TRANSLATIONS, type Locale } from './i18n/translations';
import { BrandPokeballIcon } from './components/icons/GameIcons';
import { AttackerPanel } from './components/AttackerPanel';
import { DefenderPanel } from './components/DefenderPanel';
import { BattleModifiersBar } from './components/BattleModifiersBar';
import { ResultsPanel } from './components/ResultsPanel';
import { MovesetRankingPanel } from './components/MovesetRankingPanel';
import { ComparePanel } from './components/ComparePanel';
import { TopCountersPanel } from './components/TopCountersPanel';
import { TeamPanel } from './components/TeamPanel';
import { MethodPanel } from './components/MethodPanel';
import {
  detectLocale,
  loadInitialConfig,
  loadPrefs,
  loadSnapshots,
  saveConfig,
  savePrefs,
  saveSnapshots,
} from './state/persistence';

type ActiveTab = 'simulator' | 'topCounters' | 'team' | 'ranking' | 'compare' | 'method';

const TEAM_STORAGE_KEY = 'raidlab_saved_team_v1';

function loadSavedTeam(): SavedTeamPokemon[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(TEAM_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is SavedTeamPokemon =>
        Boolean(item) &&
        typeof item.id === 'string' &&
        typeof item.pokemonId === 'string' &&
        typeof item.level === 'number' &&
        typeof item.fastMoveId === 'string' &&
        typeof item.chargedMoveId === 'string'
    );
  } catch {
    return [];
  }
}

function createInitialConfig(): BattleConfig {
  const defaultAttacker =
    POKEMON_MAP['rayquaza_mega'] ||
    POKEMON_MAP['zacian_crowned_sword'] ||
    POKEMON_LIST[0];
  const defaultDefender =
    POKEMON_MAP['giratina_origin'] ||
    POKEMON_MAP['mewtwo'] ||
    POKEMON_LIST[0];

  const atkFastId =
    defaultAttacker.id === 'rayquaza_mega' && MOVES_MAP['DRAGON_TAIL']
      ? 'DRAGON_TAIL'
      : getDefaultMoveForPokemon(defaultAttacker, 'fast');
  const atkChargedId =
    defaultAttacker.id === 'rayquaza_mega' && MOVES_MAP['DRAGON_ASCENT']
      ? 'DRAGON_ASCENT'
      : getDefaultMoveForPokemon(defaultAttacker, 'charged');

  const defFastId =
    defaultDefender.id === 'giratina_origin' && MOVES_MAP['SHADOW_CLAW']
      ? 'SHADOW_CLAW'
      : getDefaultMoveForPokemon(defaultDefender, 'fast');
  const defChargedId =
    defaultDefender.id === 'giratina_origin' && MOVES_MAP['SHADOW_BALL']
      ? 'SHADOW_BALL'
      : getDefaultMoveForPokemon(defaultDefender, 'charged');

  return {
    attackerId: defaultAttacker.id,
    defenderId: defaultDefender.id,
    atkLevel: 40,
    atkIV: 15,
    defIV: 15,
    staIV: 15,
    atkFastId,
    atkChargedId,
    atkShadow: defaultAttacker.id.endsWith('_shadow'),
    defType1: defaultDefender.types[0] || 'Normal',
    defType2: defaultDefender.types[1] || '',
    defFastId,
    defChargedId,
    bossShadow: false,
    raidTier: '5',
    customHp: 25000,
    weather: 'none',
    friendship: 1,
    megaAllyId: '',
    partyPower: 1,
    adventureEffect: 'none',
    dodgeBoss: 1,
    bossMovesetMode: 'selected',
  };
}

const DEFAULT_CONFIG = createInitialConfig();

export default function App() {
  const [config, setConfig] = useState<BattleConfig>(() => loadInitialConfig(DEFAULT_CONFIG));
  const [activeTab, setActiveTab] = useState<ActiveTab>('simulator');
  const [snapshots, setSnapshots] = useState<ComparisonSnapshot[]>(() =>
    loadSnapshots(DEFAULT_CONFIG).flatMap((snap) => {
      const result = calculateRaidBattle(snap.config);
      return result ? [{ ...snap, result }] : [];
    })
  );
  const [linkCopied, setLinkCopied] = useState(false);
  const [savedTeam, setSavedTeam] = useState<SavedTeamPokemon[]>(() => loadSavedTeam());
  const [justPinned, setJustPinned] = useState(false);
  const [justSavedToTeam, setJustSavedToTeam] = useState(false);
  const [locale, setLocale] = useState<Locale>(() => loadPrefs().locale ?? detectLocale());
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const stored = loadPrefs().darkMode;
    if (typeof stored === 'boolean') return stored;
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
  });

  useEffect(() => {
    saveConfig(config, DEFAULT_CONFIG);
  }, [config]);

  useEffect(() => {
    savePrefs({ locale, darkMode });
  }, [locale, darkMode]);

  useEffect(() => {
    saveSnapshots(snapshots.map(({ id, label, config: c }) => ({ id, label, config: c })));
  }, [snapshots]);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setLinkCopied(true);
      window.setTimeout(() => setLinkCopied(false), 1800);
    } catch {
      // Clipboard blocked: the address bar already has the link.
    }
  };

  const t = TRANSLATIONS[locale];

  useEffect(() => {
    try {
      window.localStorage.setItem(TEAM_STORAGE_KEY, JSON.stringify(savedTeam));
    } catch {
      // Ignore storage quota errors
    }
  }, [savedTeam]);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) root.classList.add('dark');
    else root.classList.remove('dark');
  }, [darkMode]);

  useEffect(() => {
    document.documentElement.lang = locale === 'pt' ? 'pt-BR' : 'en';
    document.title = `RaidLab - ${t.appTitle}`;
  }, [locale, t.appTitle]);

  const attacker = POKEMON_MAP[config.attackerId] || POKEMON_LIST[0];
  const defender = POKEMON_MAP[config.defenderId] || POKEMON_LIST[0];
  const fastMove = MOVES_MAP[config.atkFastId] || FAST_MOVES[0];
  const chargedMove = MOVES_MAP[config.atkChargedId] || CHARGED_MOVES[0];
  const defFast = MOVES_MAP[config.defFastId] || FAST_MOVES[0];
  const defCharged = MOVES_MAP[config.defChargedId] || CHARGED_MOVES[0];

  const result = useMemo(() => calculateRaidBattle(config), [config]);
  const movesetRankings = useMemo(() => rankAttackerMovesets(config), [config]);

  const updateConfig = (patch: Partial<BattleConfig>) => {
    setConfig((prev) => ({ ...prev, ...patch }));
  };

  const handleSelectAttacker = (pokemon: Pokemon) => {
    setConfig((prev) => ({
      ...prev,
      attackerId: pokemon.id,
      atkFastId: getDefaultMoveForPokemon(pokemon, 'fast'),
      atkChargedId: getDefaultMoveForPokemon(pokemon, 'charged'),
      atkShadow: pokemon.id.endsWith('_shadow'),
    }));
  };

  const handleSelectDefender = (pokemon: Pokemon) => {
    setConfig((prev) => ({
      ...prev,
      defenderId: pokemon.id,
      defType1: pokemon.types[0] || 'Normal',
      defType2: pokemon.types[1] || '',
      defFastId: getDefaultMoveForPokemon(pokemon, 'fast'),
      defChargedId: getDefaultMoveForPokemon(pokemon, 'charged'),
      bossShadow: pokemon.id.endsWith('_shadow'),
    }));
  };

  const handleSwapMatchup = () => {
    setConfig((prev) => {
      const nextAtk = POKEMON_MAP[prev.defenderId] || POKEMON_LIST[0];
      const nextDef = POKEMON_MAP[prev.attackerId] || POKEMON_LIST[0];
      return {
        ...prev,
        attackerId: nextAtk.id,
        defenderId: nextDef.id,
        atkFastId: prev.defFastId,
        atkChargedId: prev.defChargedId,
        atkShadow: nextAtk.id.endsWith('_shadow') || prev.bossShadow,
        bossShadow: nextDef.id.endsWith('_shadow') || prev.atkShadow,
        defType1: nextDef.types[0] || 'Normal',
        defType2: nextDef.types[1] || '',
        defFastId: prev.atkFastId,
        defChargedId: prev.atkChargedId,
      };
    });
  };

  const handlePinComparison = () => {
    if (!result) return;
    const entry: ComparisonSnapshot = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      label: `${result.attacker.name} vs ${result.defender.name}`,
      config: { ...config },
      result,
    };
    setSnapshots((prev) => [entry, ...prev].slice(0, 12));
    setJustPinned(true);
    window.setTimeout(() => setJustPinned(false), 1800);
  };

  const handleApplyRankedMoveset = (fastId: string, chargedId: string) => {
    updateConfig({ atkFastId: fastId, atkChargedId: chargedId });
    setActiveTab('simulator');
  };

  const handleLoadSnapshot = (snapshot: ComparisonSnapshot) => {
    setConfig({ ...snapshot.config });
    setActiveTab('simulator');
  };

  const handleUseCounter = (entry: TopCounterEntry, counterLevel: number) => {
    setConfig((prev) => ({
      ...prev,
      attackerId: entry.pokemon.id,
      atkLevel: counterLevel,
      atkIV: 15,
      defIV: 15,
      staIV: 15,
      atkFastId: entry.fastMove.id,
      atkChargedId: entry.chargedMove.id,
      atkShadow: entry.isShadow,
    }));
    setActiveTab('simulator');
  };

  const handleSaveCurrentToTeam = (nickname?: string) => {
    const entry: SavedTeamPokemon = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      nickname: nickname || undefined,
      pokemonId: config.attackerId,
      level: config.atkLevel,
      atkIV: config.atkIV,
      defIV: config.defIV,
      staIV: config.staIV,
      fastMoveId: config.atkFastId,
      chargedMoveId: config.atkChargedId,
      isShadow: config.atkShadow,
      createdAt: Date.now(),
    };
    setSavedTeam((prev) => [entry, ...prev]);
    setJustSavedToTeam(true);
    window.setTimeout(() => setJustSavedToTeam(false), 1800);
  };

  const handleSaveCounterToTeam = (entry: TopCounterEntry, counterLevel: number) => {
    const member: SavedTeamPokemon = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      pokemonId: entry.pokemon.id,
      level: counterLevel,
      atkIV: 15,
      defIV: 15,
      staIV: 15,
      fastMoveId: entry.fastMove.id,
      chargedMoveId: entry.chargedMove.id,
      isShadow: entry.isShadow,
      createdAt: Date.now(),
    };
    setSavedTeam((prev) => [member, ...prev]);
  };

  const handleLoadTeamMember = (member: SavedTeamPokemon) => {
    setConfig((prev) => ({
      ...prev,
      attackerId: member.pokemonId,
      atkLevel: member.level,
      atkIV: member.atkIV,
      defIV: member.defIV,
      staIV: member.staIV,
      atkFastId: member.fastMoveId,
      atkChargedId: member.chargedMoveId,
      atkShadow: member.isShadow,
    }));
    setActiveTab('simulator');
  };

  const totalMovesCount = FAST_MOVES.length + CHARGED_MOVES.length;

  const tabs: { id: ActiveTab; label: string; short: string }[] = [
    { id: 'simulator', label: t.navSimulator, short: t.navSimulator },
    { id: 'topCounters', label: t.navTopCounters, short: t.navTopCountersShort },
    {
      id: 'team',
      label: savedTeam.length > 0 ? `${t.navTeam} (${savedTeam.length})` : t.navTeam,
      short: t.navTeam,
    },
    { id: 'ranking', label: t.navMovesets, short: t.navMovesets },
    {
      id: 'compare',
      label: snapshots.length > 0 ? `${t.navCompare} (${snapshots.length})` : t.navCompare,
      short: t.navCompare,
    },
    { id: 'method', label: t.navMethod, short: t.navMethodShort },
  ];

  const scrollToResults = () => {
    document.getElementById('results')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="glass-canvas min-h-screen text-slate-900 dark:text-slate-100 transition-colors flex flex-col">
      {/* Top Floating Apple Glass Bar */}
      <header className="sticky top-0 z-50 px-4 pt-3 sm:px-6 lg:px-8">
        <div className="glass-bar mx-auto flex max-w-[1360px] items-center justify-between gap-3 sm:gap-6 rounded-[20px] px-4 py-2.5 sm:px-5">
          {/* Zone 1: Brand + Hyphenated Title */}
          <div className="flex items-center gap-2.5 min-w-0">
            <BrandPokeballIcon size={28} className="shrink-0" />
            <h1 className="truncate text-sm font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap">
              <span className="font-extrabold">RaidLab</span>
              <span className="hidden md:inline font-normal text-slate-400 dark:text-slate-500">
                {' '}-{' '}
              </span>
              <span className="hidden md:inline font-semibold text-slate-700 dark:text-slate-200">
                {t.appTitle}
              </span>
            </h1>
          </div>

          {/* Zone 2: Segmented Navigation (desktop; phones use the bottom bar) */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-1 rounded-[16px] bg-slate-900/[0.06] dark:bg-white/[0.07] p-1 max-w-full overflow-x-auto apple-scroll"
          >
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-[12px] px-2.5 sm:px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                  activeTab === tab.id
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>

          {/* Zone 3: Utilities (Swap, Reset, PT/EN Language Toggle, Light/Dark Toggle) */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleCopyLink}
              title={linkCopied ? t.linkCopied : t.copyLinkTooltip}
              aria-label={t.copyLinkTooltip}
              className="glass-control inline-flex h-9 w-9 items-center justify-center text-slate-700 dark:text-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
            >
              {linkCopied ? <Check size={15} className="text-emerald-600" /> : <Link2 size={15} />}
            </button>
            <button
              type="button"
              onClick={handleSwapMatchup}
              title={t.swapTooltip}
              aria-label={t.swapTooltip}
              className="glass-control inline-flex h-9 w-9 items-center justify-center text-slate-700 dark:text-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
            >
              <ArrowLeftRight size={15} />
            </button>
            <button
              type="button"
              onClick={() => setConfig(DEFAULT_CONFIG)}
              title={t.resetTooltip}
              aria-label={t.resetTooltip}
              className="glass-control hidden sm:inline-flex h-9 w-9 items-center justify-center text-slate-700 dark:text-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
            >
              <RotateCcw size={15} />
            </button>
            <button
              type="button"
              onClick={() => setLocale((prev) => (prev === 'pt' ? 'en' : 'pt'))}
              title={t.langToggleTooltip}
              aria-label={t.langToggleTooltip}
              className="glass-control inline-flex h-9 min-w-[44px] items-center justify-center px-2.5 font-mono text-xs font-bold tracking-wide text-slate-800 dark:text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
            >
              {locale.toUpperCase()}
            </button>
            <button
              type="button"
              onClick={() => setDarkMode((prev) => !prev)}
              title={darkMode ? t.lightModeTooltip : t.darkModeTooltip}
              aria-label={darkMode ? t.lightModeTooltip : t.darkModeTooltip}
              className="glass-control inline-flex h-9 w-9 items-center justify-center text-slate-700 dark:text-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
            >
              {darkMode ? <Sun size={15} /> : <Moon size={15} />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Viewport */}
      <main className="mx-auto w-full max-w-[1360px] flex-1 px-4 py-6 pb-36 md:pb-6 sm:px-6 lg:px-8 space-y-6">
        {activeTab === 'simulator' && (
          <>
            {/* Attacker & Defender Split Glass Panels (elevated z-30 so dropdowns always float over ModifiersBar) */}
            <div className="relative z-30 grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
              <AttackerPanel
                attacker={attacker}
                fastMove={fastMove}
                chargedMove={chargedMove}
                attackerCp={result?.attackerCp ?? 0}
                config={config}
                locale={locale}
                onSelectPokemon={handleSelectAttacker}
                onChange={updateConfig}
                onSaveToTeam={() => handleSaveCurrentToTeam()}
                justSavedToTeam={justSavedToTeam}
              />

              <DefenderPanel
                defender={defender}
                defFast={defFast}
                defCharged={defCharged}
                config={config}
                locale={locale}
                onSelectPokemon={handleSelectDefender}
                onChange={updateConfig}
              />
            </div>

            {/* Battle Modifiers Strip */}
            <BattleModifiersBar config={config} locale={locale} onChange={updateConfig} />

            {/* Live Calculation Results */}
            {result && (
              <div id="results" className="scroll-mt-24">
              <ResultsPanel
                result={result}
                config={config}
                locale={locale}
                onPinComparison={handlePinComparison}
                justPinned={justPinned}
              />
              </div>
            )}
          </>
        )}

        {activeTab === 'topCounters' && (
          <TopCountersPanel
            defender={defender}
            defFast={defFast}
            defCharged={defCharged}
            config={config}
            locale={locale}
            onSelectDefender={handleSelectDefender}
            onUseCounter={handleUseCounter}
            onSaveCounterToTeam={handleSaveCounterToTeam}
          />
        )}

        {activeTab === 'team' && (
          <TeamPanel
            team={savedTeam}
            config={config}
            currentAttacker={attacker}
            currentFastMove={fastMove}
            currentChargedMove={chargedMove}
            currentCp={result?.attackerCp ?? 0}
            defender={defender}
            locale={locale}
            onSaveCurrentAttacker={handleSaveCurrentToTeam}
            onLoadTeamMember={handleLoadTeamMember}
            onDeleteTeamMember={(id) =>
              setSavedTeam((prev) => prev.filter((item) => item.id !== id))
            }
            onClearTeam={() => setSavedTeam([])}
          />
        )}

        {activeTab === 'ranking' && (
          <MovesetRankingPanel
            attacker={attacker}
            defender={defender}
            isShadow={config.atkShadow}
            locale={locale}
            rankings={movesetRankings}
            onApplyMoveset={handleApplyRankedMoveset}
          />
        )}

        {activeTab === 'method' && <MethodPanel locale={locale} />}

        {activeTab === 'compare' && (
          <ComparePanel
            snapshots={snapshots}
            locale={locale}
            onSaveCurrent={handlePinComparison}
            onRemove={(id) => setSnapshots((prev) => prev.filter((s) => s.id !== id))}
            onClearAll={() => setSnapshots([])}
            onLoadSnapshot={handleLoadSnapshot}
          />
        )}
      </main>

      {/* Consolidated Clean Footer (Database counts, Forms note, and Mechanics reference) */}
      <footer className="mx-auto w-full max-w-[1360px] px-5 pb-10 pt-2 text-center space-y-1.5 text-xs text-slate-500 dark:text-slate-400">
        <p className="font-medium text-slate-600 dark:text-slate-300">
          {t.footerMeta(POKEMON_LIST.length.toLocaleString(t.numberLocale), totalMovesCount)}
        </p>
        <p className="text-slate-500 dark:text-slate-500">{t.footerLegend}</p>
      </footer>

      {/* Phone: result summary + bottom tab bar */}
      <div className="md:hidden fixed inset-x-0 bottom-0 z-50 px-3 pb-[max(0.5rem,env(safe-area-inset-bottom))] space-y-2">
        {activeTab === 'simulator' && result && (
          <button
            type="button"
            onClick={scrollToResults}
            className="glass-bar w-full rounded-[16px] px-4 py-2 flex items-center justify-between gap-3 text-xs font-semibold text-slate-700 dark:text-slate-200"
          >
            <span>
              DPS <span className="font-mono text-sky-600 dark:text-sky-400">{result.dps.toFixed(1)}</span>
            </span>
            <span>
              TDO <span className="font-mono">{result.tdo.toFixed(0)}</span>
            </span>
            <span className={result.canSolo ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}>
              {result.canSolo ? t.soloOk : t.needsTrainers(result.recommended)}
            </span>
          </button>
        )}
        <nav
          aria-label="Primary navigation"
          className="glass-bar grid grid-cols-6 gap-0.5 rounded-[18px] p-1"
        >
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              aria-current={activeTab === tab.id ? 'page' : undefined}
              className={`rounded-[13px] px-0.5 py-2 text-[10.5px] font-semibold leading-tight truncate transition-all ${
                activeTab === tab.id
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {tab.short}
            </button>
          ))}
        </nav>
      </div>
    </div>
  );
}
