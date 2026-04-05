import React, { useState, useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path, Circle } from 'react-native-svg';
import { Colors, Typography, Spacing, BorderRadius } from '../theme';
import { getColonies } from '../data/dbHelpers';
import { Colony } from '../types/types';
import ColonyCard from '../components/ColonyCard';
import FAB from '../components/FAB';
import PlotBookLogo from '../components/PlotBookLogo';
import { useAuth } from '../data/AuthContext';

interface HomeScreenProps {
  onColonyPress: (colonyId: string) => void;
  onAddColony: () => void;
  onProfilePress?: () => void;
  onDebugPress?: () => void;
}

const HomeScreen: React.FC<HomeScreenProps> = ({
  onColonyPress,
  onAddColony,
  onProfilePress,
  onDebugPress,
}) => {
  const insets = useSafeAreaInsets();
  const [localColonies, setLocalColonies] = useState<Colony[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  const loadColonies = useCallback(async () => {
    try {
      setLoading(true);
      const fetchedColonies = await getColonies();
      setLocalColonies(fetchedColonies);
    } catch (error) {
      console.error('[HomeScreen] Failed to load colonies:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadColonies();
    }, [loadColonies]),
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Top Bar */}
      <View style={styles.topBar}>
        <View style={styles.logoContainer}>
          <PlotBookLogo size={36} />
          <Text style={styles.logoText}>PlotBook</Text>
        </View>
        <View style={styles.headerRight}>
          {__DEV__ && onDebugPress && (
            <TouchableOpacity
              style={styles.debugButton}
              onPress={onDebugPress}
              activeOpacity={0.7}>
              <Text style={styles.debugButtonText}>🗄️</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={styles.avatarButton}
            onPress={onProfilePress}
            activeOpacity={0.7}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{user?.initials || 'U'}</Text>
            </View>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        {loading ? (
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: 100 }}>
            <ActivityIndicator size="large" color={Colors.primary} />
          </View>
        ) : (
          <>
            {/* Section Header */}
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Your Colonies</Text>
              <View style={styles.countBadge}>
                <Text style={styles.countText}>{localColonies.length} colonies</Text>
              </View>
            </View>

            {/* Colony Cards */}
            {localColonies.length > 0 ? (
              localColonies.map(colony => (
                <ColonyCard
                  key={colony.id}
                  colony={colony}
                  onPress={() => onColonyPress(colony.id)}
                />
              ))
            ) : (
              <View style={styles.emptyState}>
                <Svg width={120} height={120} viewBox="0 0 120 120" fill="none">
                  <Circle cx={60} cy={60} r={55} fill={Colors.primaryFaded} />
                  <Path
                    d="M60 30L30 55H40V85H80V55H90L60 30Z"
                    fill={Colors.primary}
                    opacity={0.6}
                  />
                  <Path
                    d="M50 70H55V85H50V70Z"
                    fill={Colors.background}
                  />
                  <Path
                    d="M62 60H72V70H62V60Z"
                    fill={Colors.background}
                  />
                </Svg>
                <Text style={styles.emptyTitle}>No colonies yet</Text>
                <Text style={styles.emptySubtext}>
                  Add your first colony to start managing plots
                </Text>
                <TouchableOpacity
                  style={styles.emptyButton}
                  onPress={onAddColony}
                  activeOpacity={0.8}>
                  <Text style={styles.emptyButtonText}>Add Colony</Text>
                </TouchableOpacity>
              </View>
            )}
          </>
        )}
      </ScrollView>

      <FAB onPress={onAddColony} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  logoText: {
    ...Typography.h3,
    color: Colors.primary,
    fontSize: 20,
    letterSpacing: -0.3,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  debugButton: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 18,
    backgroundColor: Colors.primaryFaded,
  },
  debugButtonText: {
    fontSize: 16,
  },
  avatarButton: {},
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    ...Typography.labelSmall,
    color: Colors.white,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.xl,
    paddingBottom: 100,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  sectionTitle: {
    ...Typography.h2,
  },
  countBadge: {
    backgroundColor: Colors.surface,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  countText: {
    ...Typography.badge,
    color: Colors.textSecondary,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.massive * 2,
  },
  emptyTitle: {
    ...Typography.h3,
    marginTop: Spacing.xl,
  },
  emptySubtext: {
    ...Typography.bodySecondary,
    marginTop: Spacing.sm,
    textAlign: 'center',
  },
  emptyButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.xxl,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    marginTop: Spacing.xl,
  },
  emptyButtonText: {
    ...Typography.button,
    color: Colors.white,
  },
});

export default HomeScreen;
