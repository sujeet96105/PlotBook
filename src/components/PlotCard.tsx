import React from 'react';
import {View, Text, TouchableOpacity, StyleSheet} from 'react-native';
import Svg, {Path} from 'react-native-svg';
import {Colors, Typography, BorderRadius, Spacing, Shadows} from '../theme';
import {Plot} from '../types/types';
import {buyers} from '../data/mockData';
import StatusBadge from './StatusBadge';

interface PlotCardProps {
  plot: Plot;
  onPress: () => void;
}

const PlotCard: React.FC<PlotCardProps> = ({plot, onPress}) => {
  const buyer = plot.buyerId ? buyers[plot.buyerId] : null;

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      activeOpacity={0.7}>
      <View style={styles.leftSection}>
        <View style={styles.plotNumberContainer}>
          <Text style={styles.plotNumber}>{plot.plotNumber}</Text>
        </View>
      </View>

      <View style={styles.centerSection}>
        <Text style={styles.plotLabel}>Plot {plot.plotNumber}</Text>
        {buyer ? (
          <Text style={styles.buyerName}>{buyer.name}</Text>
        ) : (
          <Text style={styles.available}>Available</Text>
        )}
        <Text style={styles.area}>{plot.areaSqFt.toLocaleString()} sq.ft</Text>
      </View>

      <View style={styles.rightSection}>
        <StatusBadge status={plot.status} compact />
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
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    ...Shadows.card,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  leftSection: {
    marginRight: Spacing.md,
  },
  plotNumberContainer: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.primaryFaded,
    alignItems: 'center',
    justifyContent: 'center',
  },
  plotNumber: {
    ...Typography.labelSmall,
    color: Colors.primary,
  },
  centerSection: {
    flex: 1,
  },
  plotLabel: {
    ...Typography.label,
  },
  buyerName: {
    ...Typography.bodySecondary,
    marginTop: 2,
  },
  available: {
    ...Typography.bodySmall,
    color: Colors.success,
    marginTop: 2,
  },
  area: {
    ...Typography.caption,
    marginTop: 2,
  },
  rightSection: {
    alignItems: 'flex-end',
    gap: Spacing.sm,
  },
});

export default PlotCard;
