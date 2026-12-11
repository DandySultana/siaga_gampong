import { env } from '../config/env';
import { ALL_REGIONS } from '../config/regions';
import { RegionGeohazardSummary, RegionId } from '../types/geohazard';
import { notificationProvider } from './notificationProvider';
import { buildRegionSummary } from './regionAggregator';

/**
 * Background poller that refreshes cached region summaries on a safe interval (>= 60s)
 * and dispatches topic push notifications via FCM whenever a new official MAGMA event
 * or volcano activity level change is detected for a kabupaten/kota.
 */
class RegionPoller {
  private timer: NodeJS.Timeout | null = null;
  private lastFingerprints = new Map<RegionId, string>();
  private latestSummaries = new Map<RegionId, RegionGeohazardSummary>();

  private computeFingerprint(summary: RegionGeohazardSummary): string {
    const gm = summary.hazards.ground_movement;
    const vol = summary.hazards.volcano;
    const eq = summary.hazards.earthquake;
    return `${gm.id}|${vol.id}:${vol.officialLevel ?? 1}|${eq.id}`;
  }

  async pollAllRegions(emitAlerts: boolean): Promise<void> {
    for (const region of ALL_REGIONS) {
      try {
        const summary = await buildRegionSummary(region.id);
        const fingerprint = this.computeFingerprint(summary);
        const prev = this.lastFingerprints.get(region.id);

        this.latestSummaries.set(region.id, summary);
        this.lastFingerprints.set(region.id, fingerprint);

        if (emitAlerts && prev && prev !== fingerprint) {
          const headline = summary.hazards[summary.headlineItemCategory];
          await notificationProvider.sendTopicAlert({
            topic: region.fcmTopic,
            regionId: region.id,
            regionName: region.name,
            category: headline.category,
            title: `Informasi dari MAGMA — ${region.name}`,
            body: `${headline.title}. ${headline.shortActionVoice.id} Waktu: ${headline.publishedAtDisplay}. Sumber: MAGMA Indonesia, PVMBG. Bukan kanal peringatan resmi PVMBG.`,
            updatedAtDisplay: headline.publishedAtDisplay,
            shortActionId: headline.shortActionVoice.id,
            shortActionAceh: headline.shortActionVoice.aceh,
            shortActionGayo: headline.shortActionVoice.gayo,
          });
        }
      } catch (err) {
        console.warn(`[Poller] Failed refreshing ${region.id}:`, err);
      }
    }
  }

  getLatestCached(regionId: RegionId): RegionGeohazardSummary | undefined {
    return this.latestSummaries.get(regionId);
  }

  start(): void {
    if (this.timer) return;
    // Prime cache once on startup without spamming notifications
    void this.pollAllRegions(false);
    const intervalMs = env.POLL_INTERVAL_SECONDS * 1000;
    this.timer = setInterval(() => {
      void this.pollAllRegions(true);
    }, intervalMs);
    console.log(
      `[Poller] Started safe MAGMA/Open-Meteo cache refresh every ${env.POLL_INTERVAL_SECONDS}s (min 60s)`
    );
  }

  stop(): void {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }
}

export const regionPoller = new RegionPoller();
