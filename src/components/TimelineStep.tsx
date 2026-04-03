import React from 'react';
import {View, Text, TouchableOpacity, StyleSheet} from 'react-native';
import {Colors, Typography, Spacing} from '../theme';
import {RegistryStep} from '../types/types';

interface TimelineStepProps {
  step: RegistryStep;
  isLast: boolean;
  onPress?: () => void;
}

const TimelineStep: React.FC<TimelineStepProps> = ({step, isLast, onPress}) => {
  const getCircleStyle = () => {
    switch (step.status) {
      case 'done':
        return styles.circleDone;
      case 'in_progress':
        return styles.circleInProgress;
      default:
        return styles.circlePending;
    }
  };

  const getCircleContent = () => {
    switch (step.status) {
      case 'done':
        return <Text style={styles.checkmark}>✓</Text>;
      case 'in_progress':
        return <View style={styles.innerDot} />;
      default:
        return null;
    }
  };

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={onPress}
      activeOpacity={0.7}
      disabled={!onPress}>
      {/* Timeline column */}
      <View style={styles.timelineColumn}>
        <View style={[styles.circle, getCircleStyle()]}>
          {getCircleContent()}
        </View>
        {!isLast && (
          <View
            style={[
              styles.connector,
              step.status === 'done'
                ? styles.connectorDone
                : styles.connectorPending,
            ]}
          />
        )}
      </View>

      {/* Content column */}
      <View style={styles.contentColumn}>
        <Text
          style={[
            styles.stepName,
            step.status === 'done' && styles.stepNameDone,
            step.status === 'in_progress' && styles.stepNameActive,
          ]}>
          {step.name}
        </Text>
        {step.completedDate && (
          <Text style={styles.date}>{step.completedDate}</Text>
        )}
        {step.status === 'in_progress' && (
          <View style={styles.inProgressBadge}>
            <Text style={styles.inProgressText}>In Progress</Text>
          </View>
        )}
        {step.notes && <Text style={styles.notes}>{step.notes}</Text>}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    minHeight: 72,
  },
  timelineColumn: {
    width: 40,
    alignItems: 'center',
  },
  circle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  circleDone: {
    backgroundColor: Colors.success,
  },
  circleInProgress: {
    backgroundColor: Colors.surface,
    borderWidth: 2.5,
    borderColor: Colors.primary,
  },
  circlePending: {
    backgroundColor: Colors.surface,
    borderWidth: 2,
    borderColor: Colors.border,
  },
  innerDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.primary,
  },
  checkmark: {
    color: Colors.white,
    fontSize: 14,
    fontWeight: '700',
  },
  connector: {
    width: 2,
    flex: 1,
    marginVertical: 2,
  },
  connectorDone: {
    backgroundColor: Colors.success,
  },
  connectorPending: {
    backgroundColor: Colors.border,
  },
  contentColumn: {
    flex: 1,
    paddingLeft: Spacing.md,
    paddingBottom: Spacing.xl,
  },
  stepName: {
    ...Typography.label,
    color: Colors.textTertiary,
  },
  stepNameDone: {
    color: Colors.textPrimary,
  },
  stepNameActive: {
    color: Colors.primary,
  },
  date: {
    ...Typography.caption,
    marginTop: 2,
  },
  inProgressBadge: {
    backgroundColor: Colors.primaryFaded,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: 4,
    alignSelf: 'flex-start',
    marginTop: Spacing.xs,
  },
  inProgressText: {
    ...Typography.badge,
    color: Colors.primary,
  },
  notes: {
    ...Typography.bodySmall,
    marginTop: Spacing.xs,
    fontStyle: 'italic',
  },
});

export default TimelineStep;
