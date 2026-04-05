import React, { useState, useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '../theme';
import {
  getPlotById,
  getBuyerById,
  getAllotmentByPlot,
  getRegistryProgress,
  updateRegistryStep,
  checkAndUpdateRegistryCompletion,
} from '../data/dbHelpers';
import ProgressRing from '../components/ProgressRing';
import TimelineStep from '../components/TimelineStep';
import { Plot, Buyer, RegistryStep } from '../types/types';

interface RegistryProgressScreenProps {
  plotId: string;
  colonyId: string;
  onBack: () => void;
}

const RegistryProgressScreen: React.FC<RegistryProgressScreenProps> = ({
  plotId,
  onBack,
}) => {
  const insets = useSafeAreaInsets();
  const [plot, setPlot] = useState<Plot | null>(null);
  const [buyer, setBuyer] = useState<Buyer | null>(null);
  const [registrySteps, setRegistrySteps] = useState<RegistryStep[]>([]);
  const [allotmentId, setAllotmentId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const p = await getPlotById(plotId);
      setPlot(p);

      if (p?.buyerId) {
        const b = await getBuyerById(p.buyerId);
        setBuyer(b);
      }

      const allotment = await getAllotmentByPlot(plotId);
      if (allotment) {
        setAllotmentId(allotment.id);
        const steps = await getRegistryProgress(allotment.id);
        setRegistrySteps(steps);
      }
    } catch (error) {
      console.error('[RegistryProgress] Failed to load:', error);
    } finally {
      setLoading(false);
    }
  }, [plotId]);

  useFocusEffect(
    useCallback(() => { loadData(); }, [loadData]),
  );

  const completedSteps = registrySteps.filter(s => s.status === 'done').length;
  const totalSteps = registrySteps.length || 5;
  const progress = totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0;

  const handleMarkDone = () => {
    const nextStep = registrySteps.find(
      s => s.status === 'pending' || s.status === 'in_progress',
    );
    if (!nextStep || !allotmentId) return;

    Alert.alert(
      'Mark Step Done',
      `Mark "${nextStep.name}" as completed?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Done',
          style: 'default',
          onPress: async () => {
            try {
              await updateRegistryStep(nextStep.id, 'done');
              await checkAndUpdateRegistryCompletion(allotmentId);
              await loadData(); // Reload to reflect changes
            } catch (error) {
              console.error('[RegistryProgress] Failed to mark step done:', error);
              Alert.alert('Error', 'Failed to update step. Please try again.');
            }
          },
        },
      ],
    );
  };

  if (loading) {
    return (
      <View style={[styles.container, { paddingTop: insets.top, justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  if (!plot) {
    return (
      <View style={styles.container}>
        <Text>Plot not found</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
            <Path
              d="M15 18L9 12L15 6"
              stroke={Colors.textPrimary}
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </Svg>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Registry — {plot.plotNumber}</Text>
        <ProgressRing progress={progress} size={44} strokeWidth={5} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        {/* Buyer Card */}
        {buyer && (
          <View style={styles.buyerCard}>
            <View style={styles.buyerAvatar}>
              <Text style={styles.buyerAvatarText}>
                {buyer.name
                  .split(' ')
                  .map(n => n[0])
                  .join('')
                  .toUpperCase()}
              </Text>
            </View>
            <View style={styles.buyerInfo}>
              <Text style={styles.buyerName}>{buyer.name}</Text>
              <Text style={styles.buyerPhone}>{buyer.phone}</Text>
            </View>
          </View>
        )}

        {/* Progress Summary */}
        <View style={styles.summaryCard}>
          <View style={styles.summaryRow}>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryValue}>{completedSteps}</Text>
              <Text style={styles.summaryLabel}>Completed</Text>
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryItem}>
              <Text style={styles.summaryValue}>
                {totalSteps - completedSteps}
              </Text>
              <Text style={styles.summaryLabel}>Remaining</Text>
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryItem}>
              <Text style={[styles.summaryValue, { color: Colors.primary }]}>
                {progress}%
              </Text>
              <Text style={styles.summaryLabel}>Progress</Text>
            </View>
          </View>
        </View>

        {/* Timeline */}
        <View style={styles.timelineContainer}>
          <Text style={styles.timelineTitle}>Registry Steps</Text>
          {registrySteps.map((step, index) => (
            <TimelineStep
              key={step.id}
              step={step}
              isLast={index === registrySteps.length - 1}
              onPress={() => {
                Alert.alert(step.name, `Status: ${step.status}`, [
                  { text: 'OK' },
                ]);
              }}
            />
          ))}
        </View>
      </ScrollView>

      {/* Sticky Bottom Button */}
      <View style={[styles.bottomBar, { paddingBottom: insets.bottom + Spacing.md }]}>
        <TouchableOpacity
          style={styles.markDoneButton}
          onPress={handleMarkDone}
          activeOpacity={0.8}>
          <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
            <Path
              d="M20 6L9 17L4 12"
              stroke={Colors.white}
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </Svg>
          <Text style={styles.markDoneText}>Mark Next Step Done</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    ...Typography.h3,
    flex: 1,
    textAlign: 'center',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.lg,
    paddingBottom: 100,
  },
  buyerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
    gap: Spacing.md,
    ...Shadows.card,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  buyerAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buyerAvatarText: {
    ...Typography.label,
    color: Colors.white,
    fontSize: 16,
  },
  buyerInfo: {
    flex: 1,
  },
  buyerName: {
    ...Typography.label,
    fontSize: 16,
  },
  buyerPhone: {
    ...Typography.bodySecondary,
    marginTop: 2,
  },
  summaryCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.xl,
    ...Shadows.card,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  summaryItem: {
    flex: 1,
    alignItems: 'center',
    gap: Spacing.xs,
  },
  summaryDivider: {
    width: 1,
    height: 36,
    backgroundColor: Colors.border,
  },
  summaryValue: {
    ...Typography.h2,
    fontSize: 24,
  },
  summaryLabel: {
    ...Typography.caption,
  },
  timelineContainer: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    ...Shadows.card,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  timelineTitle: {
    ...Typography.h3,
    fontSize: 16,
    marginBottom: Spacing.lg,
  },
  bottomBar: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  markDoneButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.md,
    paddingVertical: Spacing.lg,
    ...Shadows.card,
  },
  markDoneText: {
    ...Typography.button,
    color: Colors.white,
  },
});

export default RegistryProgressScreen;
