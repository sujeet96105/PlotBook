import React from 'react';
import {ScrollView, Text, TouchableOpacity, StyleSheet} from 'react-native';
import {Colors, Typography, Spacing, BorderRadius} from '../theme';

interface FilterPillsProps {
  filters: string[];
  activeFilter: number;
  onFilterChange: (index: number) => void;
}

const FilterPills: React.FC<FilterPillsProps> = ({
  filters,
  activeFilter,
  onFilterChange,
}) => {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={{flexGrow: 0}}
      contentContainerStyle={styles.container}>
      {filters.map((filter, index) => (
        <TouchableOpacity
          key={filter}
          style={[styles.pill, activeFilter === index && styles.pillActive]}
          onPress={() => onFilterChange(index)}
          activeOpacity={0.7}>
          <Text
            style={[
              styles.pillText,
              activeFilter === index && styles.pillTextActive,
            ]}>
            {filter}
          </Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    gap: Spacing.sm,
    alignItems: 'center',
  },
  pill: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  pillActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  pillText: {
    ...Typography.labelSmall,
    color: Colors.textSecondary,
  },
  pillTextActive: {
    color: Colors.white,
  },
});

export default FilterPills;
