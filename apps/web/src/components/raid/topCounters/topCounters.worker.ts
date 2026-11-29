/// <reference lib="webworker" />
// Runs the heavy Top Counters ranking off the main thread so switching bosses,
// weather or filters never stalls touch or typing.
import type { BattleConfig, TopCounterEntry, TopCounterFilters, TopCounterSort } from '@raid-lab/engine/types';
import { rankTopCounters } from '@raid-lab/engine';

export interface TopCountersWorkerRequest {
  requestId: number;
  config: BattleConfig;
  filters: TopCounterFilters;
  sortBy: TopCounterSort;
  counterLevel: number;
}

export interface TopCountersWorkerResponse {
  requestId: number;
  entries: TopCounterEntry[];
  sortBy: TopCounterSort;
}

self.addEventListener('message', (event: MessageEvent<TopCountersWorkerRequest>) => {
  const { requestId, config, filters, sortBy, counterLevel } = event.data;
  const entries = rankTopCounters(config, filters, sortBy, counterLevel, Infinity);
  const response: TopCountersWorkerResponse = { requestId, entries, sortBy };
  self.postMessage(response);
});
