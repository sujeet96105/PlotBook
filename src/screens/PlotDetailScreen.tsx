import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Linking,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import Svg, {Path, Circle} from 'react-native-svg';
import {Colors, Typography, Spacing, BorderRadius, Shadows} from '../theme';
import {getPlot, getBuyer, getColony} from '../data/mockData';
import StatusBadge from '../components/StatusBadge';

interface PlotDetailScreenProps {
  plotId: string;
  colonyId: string;
  onBack: () => void;
  onRegistryPress: () => void;
}

const PlotDetailScreen: React.FC<PlotDetailScreenProps> = ({
  plotId,
  colonyId,
  onBack,
  onRegistryPress,
}) => {
  const insets = useSafeAreaInsets();
  const plot = getPlot(plotId);
  const colony = getColony(colonyId);
  const buyer = plot?.buyerId ? getBuyer(plot.buyerId) : null;

  if (!plot || !colony) {
    return (
      <View style={styles.container}>
        <Text>Plot not found</Text>
      </View>
    );
  }

  const registrySteps = plot.registrySteps || [];
  const completedSteps = registrySteps.filter(s => s.status === 'done').length;
  const totalSteps = registrySteps.length || 5;
  const registryProgress = Math.round((completedSteps / totalSteps) * 100);

  const handleCall = (phoneNumber: string) => {
    Linking.openURL(`tel:${phoneNumber.replace(/\s/g, '')}`);
  };

  return (
    <View style={[styles.container, {paddingTop: insets.top}]}>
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
        <Text style={styles.headerTitle}>Plot {plot.plotNumber}</Text>
        <StatusBadge status={plot.status} compact />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        {/* Plot Info Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Plot Information</Text>
          <View style={styles.infoGrid}>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Plot Number</Text>
              <Text style={styles.infoValue}>{plot.plotNumber}</Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Area</Text>
              <Text style={styles.infoValue}>
                {plot.areaSqFt.toLocaleString()} sq.ft
              </Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Colony</Text>
              <Text style={styles.infoValue}>{colony.name}</Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Status</Text>
              <StatusBadge status={plot.status} compact />
            </View>
          </View>
        </View>

        {/* Buyer Info Card */}
        {buyer && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Buyer Information</Text>
            <View style={styles.buyerInfo}>
              <View style={styles.buyerAvatar}>
                <Text style={styles.buyerAvatarText}>
                  {buyer.name
                    .split(' ')
                    .map(n => n[0])
                    .join('')
                    .toUpperCase()}
                </Text>
              </View>
              <View style={styles.buyerDetails}>
                <Text style={styles.buyerName}>{buyer.name}</Text>
                <TouchableOpacity
                  style={styles.phoneRow}
                  onPress={() => handleCall(buyer.phone)}>
                  <Svg width={14} height={14} viewBox="0 0 24 24" fill="none">
                    <Path
                      d="M22 16.92V19.92C22 20.48 21.56 20.93 21 20.97C20.5 21 20.02 21 19.5 20.97C10.15 20.42 2.58 12.85 2.03 3.5C2 2.98 2 2.5 2.03 2C2.07 1.44 2.52 1 3.08 1H6.08C6.58 1 7.01 1.37 7.08 1.87C7.18 2.68 7.35 3.47 7.6 4.23L5.79 6.04C7.23 8.68 9.32 10.77 11.96 12.21L13.77 10.4C14.53 10.65 15.32 10.82 16.13 10.92C16.63 10.99 17 11.42 17 11.92V14.92"
                      stroke={Colors.primary}
                      strokeWidth={1.5}
                      fill="none"
                    />
                  </Svg>
                  <Text style={styles.phoneText}>{buyer.phone}</Text>
                </TouchableOpacity>
                {buyer.address && (
                  <Text style={styles.addressText}>{buyer.address}</Text>
                )}
                {plot.allotmentDate && (
                  <Text style={styles.dateText}>
                    Allotted: {plot.allotmentDate}
                  </Text>
                )}
              </View>
            </View>
          </View>
        )}

        {/* Registry Progress Card */}
        {registrySteps.length > 0 && (
          <TouchableOpacity
            style={styles.card}
            onPress={onRegistryPress}
            activeOpacity={0.7}>
            <View style={styles.registryHeader}>
              <Text style={styles.cardTitle}>Registry Progress</Text>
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
            <View style={styles.registryProgress}>
              <View style={styles.progressBarTrack}>
                <View
                  style={[
                    styles.progressBarFill,
                    {width: `${registryProgress}%`},
                  ]}
                />
              </View>
              <Text style={styles.progressText}>
                {completedSteps}/{totalSteps} steps · {registryProgress}%
              </Text>
            </View>
          </TouchableOpacity>
        )}

        {/* Documents Card */}
        {plot.documents && plot.documents.length > 0 && (
          <View style={styles.card}>
            <View style={styles.sectionHeader}>
              <Text style={styles.cardTitle}>Documents</Text>
              <Text style={styles.viewAllText}>View all</Text>
            </View>
            <View style={styles.docRow}>
              {plot.documents.slice(0, 3).map(doc => (
                <View key={doc.id} style={styles.docThumb}>
                  <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
                    <Path
                      d="M14 2H6C5.46957 2 4.96086 2.21071 4.58579 2.58579C4.21071 2.96086 4 3.46957 4 4V20C4 20.5304 4.21071 21.0391 4.58579 21.4142C4.96086 21.7893 5.46957 22 6 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V8L14 2Z"
                      stroke={Colors.primary}
                      strokeWidth={1.5}
                      strokeLinecap="round"
                    />
                    <Path
                      d="M14 2V8H20"
                      stroke={Colors.primary}
                      strokeWidth={1.5}
                      strokeLinecap="round"
                    />
                  </Svg>
                  <Text style={styles.docName} numberOfLines={1}>
                    {doc.name}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Notes Card */}
        {plot.notes && plot.notes.length > 0 && (
          <View style={styles.card}>
            <View style={styles.sectionHeader}>
              <Text style={styles.cardTitle}>Notes</Text>
              <Text style={styles.viewAllText}>View all</Text>
            </View>
            {plot.notes.slice(0, 2).map(note => (
              <View key={note.id} style={styles.noteItem}>
                <Text style={styles.noteText}>{note.text}</Text>
                <Text style={styles.noteMeta}>
                  {note.date} · {note.author}
                </Text>
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      {/* Bottom Actions */}
      <View style={[styles.bottomActions, {paddingBottom: insets.bottom + Spacing.md}]}>
        <TouchableOpacity
          style={styles.editButton}
          activeOpacity={0.7}>
          <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
            <Path
              d="M11 4H4C3.46957 4 2.96086 4.21071 2.58579 4.58579C2.21071 4.96086 2 5.46957 2 6V20C2 20.5304 2.21071 21.0391 2.58579 21.4142C2.96086 21.7893 3.46957 22 4 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V13"
              stroke={Colors.primary}
              strokeWidth={1.5}
              strokeLinecap="round"
            />
            <Path
              d="M18.5 2.5C18.89 2.11 19.42 1.89 19.97 1.89C20.52 1.89 21.05 2.11 21.44 2.5C21.83 2.89 22.05 3.42 22.05 3.97C22.05 4.52 21.83 5.05 21.44 5.44L12 14.88L8 15.88L9 11.88L18.5 2.5Z"
              stroke={Colors.primary}
              strokeWidth={1.5}
              strokeLinecap="round"
            />
          </Svg>
          <Text style={styles.editButtonText}>Edit</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.noteButton}
          activeOpacity={0.7}>
          <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
            <Path
              d="M12 5V19M5 12H19"
              stroke={Colors.white}
              strokeWidth={2}
              strokeLinecap="round"
            />
          </Svg>
          <Text style={styles.noteButtonText}>Add Note</Text>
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
  card: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
    ...Shadows.card,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  cardTitle: {
    ...Typography.h3,
    fontSize: 16,
    marginBottom: Spacing.md,
  },
  infoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.lg,
  },
  infoItem: {
    width: '45%',
    gap: Spacing.xs,
  },
  infoLabel: {
    ...Typography.caption,
  },
  infoValue: {
    ...Typography.label,
  },
  buyerInfo: {
    flexDirection: 'row',
    gap: Spacing.md,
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
  },
  buyerDetails: {
    flex: 1,
  },
  buyerName: {
    ...Typography.label,
    fontSize: 16,
  },
  phoneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    marginTop: Spacing.xs,
  },
  phoneText: {
    ...Typography.body,
    color: Colors.primary,
  },
  addressText: {
    ...Typography.bodySmall,
    marginTop: 2,
  },
  dateText: {
    ...Typography.caption,
    marginTop: Spacing.xs,
  },
  registryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  registryProgress: {
    gap: Spacing.sm,
  },
  progressBarTrack: {
    height: 6,
    backgroundColor: Colors.borderLight,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: Colors.primary,
    borderRadius: 3,
  },
  progressText: {
    ...Typography.bodySmall,
    color: Colors.primary,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  viewAllText: {
    ...Typography.labelSmall,
    color: Colors.primary,
    marginBottom: Spacing.md,
  },
  docRow: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  docThumb: {
    alignItems: 'center',
    gap: Spacing.xs,
    backgroundColor: Colors.primaryFaded,
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    width: 80,
  },
  docName: {
    ...Typography.badge,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  noteItem: {
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  noteText: {
    ...Typography.body,
  },
  noteMeta: {
    ...Typography.caption,
    marginTop: Spacing.xs,
  },
  bottomActions: {
    flexDirection: 'row',
    gap: Spacing.md,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  editButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 1.5,
    borderColor: Colors.primary,
  },
  editButtonText: {
    ...Typography.button,
    color: Colors.primary,
  },
  noteButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.primary,
  },
  noteButtonText: {
    ...Typography.button,
    color: Colors.white,
  },
});

export default PlotDetailScreen;
