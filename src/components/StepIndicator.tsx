import React from 'react';
import {View, Text, StyleSheet} from 'react-native';
import {Colors, Typography, Spacing} from '../theme';

interface StepIndicatorProps {
  currentStep: number;
  totalSteps: number;
  labels: string[];
}

const StepIndicator: React.FC<StepIndicatorProps> = ({
  currentStep,
  totalSteps,
  labels,
}) => {
  return (
    <View style={styles.container}>
      {Array(totalSteps)
        .fill(0)
        .map((_, index) => (
          <React.Fragment key={index}>
            <View style={styles.stepItem}>
              <View
                style={[
                  styles.circle,
                  index < currentStep
                    ? styles.circleDone
                    : index === currentStep
                    ? styles.circleCurrent
                    : styles.circleUpcoming,
                ]}>
                {index < currentStep ? (
                  <Text style={styles.checkmark}>✓</Text>
                ) : (
                  <Text
                    style={[
                      styles.stepNumber,
                      index === currentStep
                        ? styles.stepNumberCurrent
                        : styles.stepNumberUpcoming,
                    ]}>
                    {index + 1}
                  </Text>
                )}
              </View>
              <Text
                style={[
                  styles.label,
                  index <= currentStep
                    ? styles.labelActive
                    : styles.labelInactive,
                ]}
                numberOfLines={1}>
                {labels[index]}
              </Text>
            </View>
            {index < totalSteps - 1 && (
              <View
                style={[
                  styles.connector,
                  index < currentStep
                    ? styles.connectorDone
                    : styles.connectorUpcoming,
                ]}
              />
            )}
          </React.Fragment>
        ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.lg,
  },
  stepItem: {
    alignItems: 'center',
    gap: Spacing.xs,
  },
  circle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circleDone: {
    backgroundColor: Colors.primary,
  },
  circleCurrent: {
    backgroundColor: Colors.primary,
  },
  circleUpcoming: {
    backgroundColor: Colors.borderLight,
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  checkmark: {
    ...Typography.labelSmall,
    color: Colors.white,
    fontSize: 14,
  },
  stepNumber: {
    ...Typography.labelSmall,
  },
  stepNumberCurrent: {
    color: Colors.white,
  },
  stepNumberUpcoming: {
    color: Colors.textTertiary,
  },
  label: {
    ...Typography.badge,
    maxWidth: 70,
    textAlign: 'center',
  },
  labelActive: {
    color: Colors.primary,
  },
  labelInactive: {
    color: Colors.textTertiary,
  },
  connector: {
    height: 2,
    flex: 1,
    marginBottom: 20,
    marginHorizontal: Spacing.xs,
  },
  connectorDone: {
    backgroundColor: Colors.primary,
  },
  connectorUpcoming: {
    backgroundColor: Colors.border,
  },
});

export default StepIndicator;
