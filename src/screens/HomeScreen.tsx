import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import Svg, {Path, Circle} from 'react-native-svg';
import {Colors, Typography, Spacing, BorderRadius, Shadows} from '../theme';
import {colonies} from '../data/mockData';
import ColonyCard from '../components/ColonyCard';
import FAB from '../components/FAB';
import PlotBookLogo from '../components/PlotBookLogo';

interface HomeScreenProps {
  onColonyPress: (colonyId: string) => void;
  onAddColony: () => void;
  onProfilePress?: () => void;
}

const HomeScreen: React.FC<HomeScreenProps> = ({
  onColonyPress,
  onAddColony,
  onProfilePress,
}) => {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, {paddingTop: insets.top}]}>
      {/* Top Bar */}
      <View style={styles.topBar}>
        <View style={styles.logoContainer}>
          <PlotBookLogo size={36} />
          <Text style={styles.logoText}>PlotBook</Text>
        </View>
        <TouchableOpacity
          style={styles.avatarButton}
          onPress={onProfilePress}
          activeOpacity={0.7}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>RS</Text>
          </View>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        {/* Section Header */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Your Colonies</Text>
          <View style={styles.countBadge}>
            <Text style={styles.countText}>{colonies.length} colonies</Text>
          </View>
        </View>

        {/* Colony Cards */}
        {colonies.length > 0 ? (
          colonies.map(colony => (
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
