import React from 'react';
import {View, Text, TouchableOpacity, StyleSheet} from 'react-native';
import Svg, {Path, Circle} from 'react-native-svg';
import {Colors, Typography, BorderRadius, Shadows, Spacing} from '../theme';
import {Colony} from '../types/types';

interface ColonyCardProps {
  colony: Colony;
  onPress: () => void;
}

const ColonyCard: React.FC<ColonyCardProps> = ({colony, onPress}) => {
  // const soldPercent =
    colony.totalPlots > 0
      ? Math.round((colony.soldPlots / colony.totalPlots) * 100)
      : 0;

  const availablePlots = colony.totalPlots - colony.soldPlots;

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      activeOpacity={0.7}>
      <View style={styles.header}>
        <Text style={styles.name}>{colony.name}</Text>
        <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
          <Path
            d="M9 18L15 12L9 6"
            stroke={Colors.textTertiary}
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      </View>

      <View style={styles.locationRow}>
        <Svg width={14} height={14} viewBox="0 0 24 24" fill="none">
          <Circle
            cx={12}
            cy={10}
            r={3}
            stroke={Colors.textSecondary}
            strokeWidth={1.5}
          />
          <Path
            d="M12 2C7.58 2 4 5.58 4 10C4 15.54 12 22 12 22C12 22 20 15.54 20 10C20 5.58 16.42 2 12 2Z"
            stroke={Colors.textSecondary}
            strokeWidth={1.5}
          />
        </Svg>
        <Text style={styles.location}>{colony.location}</Text>
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statPill}>
          <Text style={styles.statText}>{colony.totalPlots} plots</Text>
        </View>
        <View style={[styles.statPill, styles.soldPill]}>
          <Text style={[styles.statText, styles.soldText]}>Sold</Text>
          <Text style={[styles.statValue, styles.soldText]}>
            {colony.soldPlots}
          </Text>
        </View>
        <View style={[styles.statPill, styles.pendingPill]}>
          <Text style={[styles.statText, styles.pendingText]}>Pending</Text>
          <Text style={[styles.statValue, styles.pendingText]}>
            {colony.pendingRegistry}
          </Text>
        </View>
      </View>

      {/* Progress bar */}
      <View style={styles.progressContainer}>
        <View style={styles.progressTrack}>
          <View
            style={[
              styles.progressSold,
              {flex: colony.soldPlots},
            ]}
          />
          <View
            style={[
              styles.progressPending,
              {flex: colony.pendingRegistry},
            ]}
          />
          <View
            style={[
              styles.progressAvailable,
              {flex: availablePlots > 0 ? availablePlots : 0},
            ]}
          />
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
    ...Shadows.card,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  name: {
    ...Typography.h3,
    flex: 1,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: Spacing.xs,
    gap: Spacing.xs,
  },
  location: {
    ...Typography.bodySmall,
  },
  statsRow: {
    flexDirection: 'row',
    marginTop: Spacing.md,
    gap: Spacing.sm,
    flexWrap: 'wrap',
  },
  statPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background,
    paddingHorizontal: Spacing.sm + 2,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    gap: Spacing.xs,
  },
  soldPill: {
    backgroundColor: Colors.plotSoldFill,
    borderWidth: 1,
    borderColor: Colors.plotSoldBorder,
  },
  pendingPill: {
    backgroundColor: Colors.plotPendingFill,
    borderWidth: 1,
    borderColor: Colors.plotPendingBorder,
  },
  statText: {
    ...Typography.badge,
    color: Colors.textSecondary,
  },
  statValue: {
    ...Typography.badge,
  },
  soldText: {
    color: Colors.danger,
  },
  pendingText: {
    color: Colors.warning,
  },
  progressContainer: {
    marginTop: Spacing.md,
  },
  progressTrack: {
    height: 4,
    borderRadius: 2,
    flexDirection: 'row',
    overflow: 'hidden',
    backgroundColor: Colors.borderLight,
  },
  progressSold: {
    backgroundColor: Colors.primary,
    borderRadius: 2,
  },
  progressPending: {
    backgroundColor: Colors.warning,
  },
  progressAvailable: {
    backgroundColor: Colors.borderLight,
  },
});

export default ColonyCard;
