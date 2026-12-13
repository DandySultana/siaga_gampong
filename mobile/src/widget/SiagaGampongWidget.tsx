'use no memo';
import React from 'react';
import { FlexWidget, SvgWidget, TextWidget } from 'react-native-android-widget';
import { RegionGeohazardSummary } from '../types/geohazard';

interface SiagaGampongWidgetProps {
  summary: RegionGeohazardSummary;
}

const SPEAKER_BLUE_SVG = `<svg width="20" height="20" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
  <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z" fill="#1646C8" />
</svg>`;

/**
 * Native Android Home Screen Widget (react-native-android-widget).
 * Redesigned to match Page 19 of REDESIGN_APLIKASI.pdf:
 * deep cobalt blue card, concise official MAGMA status, one-tap PLAY_AUDIO speaker,
 * and mandatory MAGMA Indonesia, PVMBG attribution + non-official disclaimer.
 */
export function SiagaGampongWidget({ summary }: SiagaGampongWidgetProps) {
  const headline = summary.hazards[summary.headlineItemCategory];
  const volcano = summary.hazards.volcano;
  const isStaleOrOffline = summary.isOfflineCache || summary.isStaleCache;
  const timeHeader = isStaleOrOffline
    ? `${summary.regionName} • Bukan data terkini • ${summary.updatedAtDisplay}`
    : `${summary.regionName} • ${summary.updatedAtDisplay}`;

  const primaryLine = volcano?.officialLevelLabel
    ? `${volcano.title}: ${volcano.officialLevelLabel}`
    : headline.title;

  const secondaryLine =
    headline.category !== 'volcano'
      ? `${headline.categoryLabel}: ${headline.hasNewInfo ? headline.title : 'Belum ada kajian baru'}`
      : summary.hazards.earthquake.hasNewInfo
        ? summary.hazards.earthquake.title
        : 'Gempa: belum ada kajian terbaru';

  return (
    <FlexWidget
      clickAction="OPEN_APP"
      style={{
        height: 'match_parent',
        width: 'match_parent',
        backgroundColor: '#1646C8',
        borderRadius: 22,
        padding: 16,
        flexDirection: 'column',
        justifyContent: 'space-between',
      }}
    >
      {/* Top Row: Region + Timestamp + Quick Audio Speaker */}
      <FlexWidget
        style={{
          width: 'match_parent',
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <TextWidget
          text={timeHeader}
          maxLines={1}
          truncate="END"
          style={{
            fontSize: 12,
            fontWeight: '600',
            color: '#DBEAFE',
          }}
        />

        <FlexWidget
          clickAction="PLAY_AUDIO"
          clickActionData={{ regionId: summary.regionId }}
          accessibilityLabel="Putar ringkasan suara"
          style={{
            width: 38,
            height: 38,
            borderRadius: 19,
            backgroundColor: '#FFFFFF',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <SvgWidget svg={SPEAKER_BLUE_SVG} style={{ width: 19, height: 19 }} />
        </FlexWidget>
      </FlexWidget>

      {/* Middle: Official MAGMA Summary Lines */}
      <FlexWidget
        style={{
          width: 'match_parent',
          flexDirection: 'column',
          marginTop: 6,
          marginBottom: 8,
        }}
      >
        <TextWidget
          text={primaryLine}
          maxLines={1}
          truncate="END"
          style={{
            fontSize: 16,
            fontWeight: '700',
            color: '#FFFFFF',
          }}
        />
        <TextWidget
          text={secondaryLine}
          maxLines={2}
          truncate="END"
          style={{
            fontSize: 13,
            color: '#E0ECFF',
            marginTop: 3,
          }}
        />
      </FlexWidget>

      {/* Mandatory MAGMA Attribution Footer */}
      <FlexWidget
        style={{
          width: 'match_parent',
          borderTopWidth: 1,
          borderTopColor: '#3B6BE0',
          paddingTop: 6,
        }}
      >
        <TextWidget
          text="MAGMA Indonesia, PVMBG • Bukan kanal peringatan resmi PVMBG."
          maxLines={2}
          truncate="END"
          style={{
            fontSize: 10,
            color: '#DBEAFE',
          }}
        />
      </FlexWidget>
    </FlexWidget>
  );
}
