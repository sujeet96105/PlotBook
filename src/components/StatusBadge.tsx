import React from 'react';
import {View, Text, StyleSheet} from 'react-native';
import {Colors, Typography, BorderRadius, Spacing} from '../theme';
import {PlotStatusType} from '../types/types';
import {getPlotStatusColors} from '../theme/colors';

interface StatusBadgeProps {
  status: PlotStatusType;
  compact?: boolean;
}

const StatusBadge: React.FC<StatusBadgeProps> = ({status, compact = false}) => {
  const colors = getPlotStatusColors(status);

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: colors.fill,
          borderColor: colors.border,
        },
        compact && styles.badgeCompact,
      ]}>
      <View style={[styles.dot, {backgroundColor: colors.border}]} />
      <Text
        style={[
          styles.label,
          {color: colors.border},
          compact && styles.labelCompact,
        ]}>
        {colors.label}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.sm + 2,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    gap: Spacing.xs + 1,
  },
  badgeCompact: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  label: {
    ...Typography.badge,
  },
  labelCompact: {
    fontSize: 10,
  },
});

export default StatusBadge;
