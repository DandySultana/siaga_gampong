'use no memo';
import React from 'react';
import { FlexWidget, SvgWidget, TextWidget } from 'react-native-android-widget';
import { RegionGeohazardSummary, WidgetMood } from '../types/geohazard';

interface SiagaGampongWidgetProps {
  summary: RegionGeohazardSummary;
}

function getMascotSvg(mood: WidgetMood): string {
  const body = mood === 'alert' ? '#DC2626' : mood === 'info' ? '#D97706' : '#005C55';
  const accent = mood === 'alert' ? '#FCA5A5' : mood === 'info' ? '#FDE68A' : '#99F6E4';
  const eye = mood === 'calm' ? '#003733' : '#111827';
  const mouth =
    mood === 'alert'
      ? `<circle cx="24" cy="28" r="2.2" stroke="${eye}" stroke-width="1.8" fill="none" />`
      : mood === 'info'
        ? `<path d="M21 28H27" stroke="${eye}" stroke-width="2" stroke-linecap="round" />`
        : `<path d="M20.5 27.5C21.6 29 26.4 29 27.5 27.5" stroke="${eye}" stroke-width="2" stroke-linecap="round" fill="none" />`;

  return `<svg width="40" height="40" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
    <path d="M24 5L9 11.5V23.5C9 33.2 15.6 40.8 24 43C32.4 40.8 39 33.2 39 23.5V11.5L24 5Z" fill="${body}" />
    <path d="M18 12.5L24 9.5L30 12.5" stroke="${accent}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" fill="none" />
    <rect x="14" y="17" width="20" height="15" rx="7.5" fill="#FFFFFF" />
    <circle cx="20" cy="23" r="2" fill="${eye}" />
    <circle cx="28" cy="23" r="2" fill="${eye}" />
    ${mouth}
  </svg>`;
}

const SPEAKER_SVG = `<svg width="20" height="20" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
  <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z" fill="#FFFFFF" />
</svg>`;

/**
 * Native Android Home Screen Widget (react-native-android-widget).
 * Faithful to 6._layar_utama_widget/code.html with Duolingo-style expressive mascot
 * mirroring official MAGMA state, one-tap quick voice button, and mandatory attribution.
 */
export function SiagaGampongWidget({ summary }: SiagaGampongWidgetProps) {
  const headline = summary.hazards[summary.headlineItemCategory];
  const isStaleOrOffline = summary.isOfflineCache || summary.isStaleCache;
  const isInfo = summary.widgetMood === 'info' || headline.hasNewInfo || isStaleOrOffline;
  const badgeBg = isInfo ? '#FEF3C7' : '#D6F5F0';
  const badgeFg = isInfo ? '#78350F' : '#003733';
  const badgeLabel = summary.isOfflineCache
    ? 'Data offline'
    : summary.isStaleCache
      ? 'Data tersimpan'
      : headline.badgeText ?? 'Pantauan stabil';

  return (
    <FlexWidget
      clickAction="OPEN_APP"
      style={{
        height: 'match_parent',
        width: 'match_parent',
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        borderWidth: 1,
        borderColor: '#D1D5DB',
        padding: 14,
        flexDirection: 'column',
        justifyContent: 'space-between',
      }}
    >
      {/* Top Row: Mascot + Region + Status Badge */}
      <FlexWidget
        style={{
          width: 'match_parent',
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <FlexWidget
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            flexGap: 8,
          }}
        >
          <FlexWidget
            style={{
              width: 34,
              height: 34,
              borderRadius: 10,
              backgroundColor: isInfo ? '#FEF3C7' : '#D6F5F0',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <SvgWidget
              svg={getMascotSvg(summary.widgetMood)}
              style={{ width: 28, height: 28 }}
            />
          </FlexWidget>
          <TextWidget
            text={summary.regionName}
            style={{
              fontSize: 15,
              fontWeight: '700',
              color: '#111827',
            }}
          />
        </FlexWidget>

        <FlexWidget
          style={{
            backgroundColor: badgeBg,
            borderRadius: 999,
            paddingHorizontal: 10,
            paddingVertical: 4,
          }}
        >
          <TextWidget
            text={badgeLabel}
            style={{
              fontSize: 11,
              fontWeight: '700',
              color: badgeFg,
            }}
          />
        </FlexWidget>
      </FlexWidget>

      {/* Middle Row: Latest Info Headline + Timestamp + Quick Audio Button */}
      <FlexWidget
        style={{
          width: 'match_parent',
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginTop: 8,
          marginBottom: 8,
        }}
      >
        <FlexWidget
          style={{
            flex: 1,
            flexDirection: 'column',
            marginRight: 10,
          }}
        >
          <TextWidget
            text={headline.title}
            maxLines={2}
            truncate="END"
            style={{
              fontSize: 16,
              fontWeight: '700',
              color: '#111827',
            }}
          />
          <TextWidget
            text={
              isStaleOrOffline
                ? `Bukan data terkini • ${summary.updatedAtDisplay}`
                : `Diperbarui: ${summary.updatedAtDisplay}`
            }
            style={{
              fontSize: 11,
              color: isStaleOrOffline ? '#78350F' : '#4B5563',
              marginTop: 3,
            }}
          />
        </FlexWidget>

        <FlexWidget
          clickAction="PLAY_AUDIO"
          clickActionData={{ regionId: summary.regionId }}
          accessibilityLabel="Putar ringkasan suara"
          style={{
            width: 44,
            height: 44,
            borderRadius: 22,
            backgroundColor: '#005C55',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <SvgWidget svg={SPEAKER_SVG} style={{ width: 20, height: 20 }} />
        </FlexWidget>
      </FlexWidget>

      {/* Footer Attribution Line (Mandatory MAGMA Rule) */}
      <FlexWidget
        style={{
          width: 'match_parent',
          borderTopWidth: 1,
          borderTopColor: '#D1D5DB',
          paddingTop: 6,
        }}
      >
        <TextWidget
          text="MAGMA Indonesia, PVMBG • Bukan kanal peringatan resmi PVMBG."
          maxLines={2}
          truncate="END"
          style={{
            fontSize: 10,
            color: '#4B5563',
          }}
        />
      </FlexWidget>
    </FlexWidget>
  );
}
