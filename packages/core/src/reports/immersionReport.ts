import type { CapturedPhrase } from '../immersion/CapturedPhrase';
import type { ImmersionEntry } from '../immersion/ImmersionEntry';
import { within, type Range } from '../profile/evolution';
import { phrasesOf } from './activity';
import type { ComprehensionCount, ImmersionReport, WorkTime } from './StudyReport';

const TOP_WORKS = 5;

/** "Frieren" e "frieren " são a mesma obra; vale o título como foi escrito primeiro. */
const workKey = (entry: ImmersionEntry) => `${entry.kind}:${entry.title.trim().toLocaleLowerCase()}`;

function works(entries: ImmersionEntry[]): WorkTime[] {
  const totals = new Map<string, WorkTime>();
  for (const entry of entries) {
    const key = workKey(entry);
    const work = totals.get(key) ?? { title: entry.title, kind: entry.kind, minutes: 0 };
    totals.set(key, { ...work, minutes: work.minutes + entry.minutes });
  }
  return [...totals.values()].sort((a, b) => b.minutes - a.minutes);
}

function byKind(all: WorkTime[]): ImmersionReport['byKind'] {
  const kinds = [...new Set(all.map((w) => w.kind))];
  return kinds
    .map((kind) => ({ kind, minutes: all.filter((w) => w.kind === kind).reduce((sum, w) => sum + w.minutes, 0) }))
    .sort((a, b) => b.minutes - a.minutes);
}

function comprehensionIn(bucket: Range, entries: ImmersionEntry[]): ComprehensionCount {
  const inside = entries.filter((e) => within(bucket)(e.consumedAt));
  const count = (level: ImmersionEntry['comprehension']) => inside.filter((e) => e.comprehension === level).length;
  return { ...bucket, most: count('most'), some: count('some'), little: count('little') };
}

export function immersionReport(entries: ImmersionEntry[], phrases: CapturedPhrase[], buckets: Range[]): ImmersionReport {
  const all = works(entries);
  return {
    entries: entries.length,
    byKind: byKind(all),
    works: all.slice(0, TOP_WORKS),
    comprehension: buckets
      .map((bucket) => comprehensionIn(bucket, entries))
      .filter((c) => c.most + c.some + c.little > 0),
    phrases: phrasesOf(entries, phrases).length,
  };
}
