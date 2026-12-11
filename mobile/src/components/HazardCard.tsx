import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Radii, Spacing, Typography } from '../theme/tokens';
import { HazardCardData } from '../types/geohazard';

interface HazardCardProps {
  hazard: HazardCardData;
  onPress: (hazard: HazardCardData) => void;
}

function getCategoryIcon(
  category: HazardCardData['category']
): keyof typeof MaterialCommunityIcons.glyphMap {
  switch (category) {
    case 'ground_movement':
      return 'landslide';
    case 'volcano':
      return 'terrain';
    case 'earthquake':
      return 'pulse';
  }
}

export const HazardCard: React.FC<HazardCardProps> = ({ hazard, onPress }) => {
  const isHighlighted = hazard.hasNewInfo;

  return (
    <Pressable
      onPress={() => onPress(hazard)}
      style={({ pressed }) => [
        styles.card,
        isHighlighted ? styles.cardWarning : styles.cardElevated,
        pressed && styles.pressed,
      ]}
      accessibilityRole="button"
      accessibilityLabel={`${hazard.categoryLabel}: ${hazard.title}. Ketuk untuk melihat detail informasi.`}
    >
      <View style={styles.headerRow}>
        <View
          style={[
            styles.categoryPill,
            isHighlighted ? styles.categoryPillWarning : styles.categoryPillDefault,
          ]}
        >
          <MaterialCommunityIcons
            name={getCategoryIcon(hazard.category)}
            size={15}
            color={
              isHighlighted
                ? Colors.light.onWarningContainer
                : Colors.light.onSurfaceVariant
            }
          />
          <Text
            style={[
              styles.categoryLabel,
              isHighlighted ? styles.textOnWarning : styles.textVariant,
            ]}
          >
            {hazard.categoryLabel}
          </Text>
        </View>

        <View style={styles.rightHeader}>
          {hazard.badgeText ? (
            <Text style={styles.badgeText}>{hazard.badgeText}</Text>
          ) : null}
          <MaterialCommunityIcons
            name="chevron-right"
            size={18}
            color={
              isHighlighted
                ? Colors.light.onWarningContainer
                : Colors.light.outline
            }
          />
        </View>
      </View>

      <View style={styles.body}>
        <Text
          style={[
            styles.title,
            isHighlighted ? styles.textOnWarning : styles.textDefault,
          ]}
        >
          {hazard.title}
        </Text>
        <Text
          style={[
            styles.description,
            isHighlighted ? styles.textOnWarning : styles.textVariant,
          ]}
        >
          {hazard.shortDescription}
        </Text>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Colors.light.outlineVariant,
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  cardWarning: {
    backgroundColor: Colors.light.warningContainer,
  },
  cardElevated: {
    backgroundColor: Colors.light.surfaceContainerLowest,
  },
  pressed: {
    opacity: 0.9,
    transform: [{ scale: 0.992 }],
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  categoryPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: Radii.full,
  },
  categoryPillWarning: {
    backgroundColor: Colors.light.surfaceContainerLowest,
  },
  categoryPillDefault: {
    backgroundColor: Colors.light.surfaceContainerLow,
  },
  categoryLabel: {
    ...Typography.labelSm,
  },
  rightHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  badgeText: {
    ...Typography.labelSm,
    color: Colors.light.onWarningContainer,
  },
  body: {
    gap: Spacing.xs,
  },
  title: {
    ...Typography.titleLg,
  },
  description: {
    ...Typography.bodyMd,
  },
  textOnWarning: {
    color: Colors.light.onWarningContainer,
  },
  textDefault: {
    color: Colors.light.onSurface,
  },
  textVariant: {
    color: Colors.light.onSurfaceVariant,
  },
});
