import React, { useState, useMemo, useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '../theme';
import {
  getColonyById,
  getPlotsByColony,
  getPartnersByColony,
  getBuyerById,
  deleteColony,
} from '../data/dbHelpers';
import TabBar from '../components/TabBar';
import PlotCard from '../components/PlotCard';
import FilterPills from '../components/FilterPills';
import PartnerCard from '../components/PartnerCard';
import BottomSheet from '../components/BottomSheet';
import StatusBadge from '../components/StatusBadge';
import PlotMapView from '../components/PlotMapView';
import { BlueprintMapView } from '../components/BlueprintMapView';
import EditColonySheet from '../components/EditColonySheet';
import { Colony, Plot, Partner, Buyer } from '../types/types';

interface ColonyDetailScreenProps {
  colonyId: string;
  onBack: () => void;
  onPlotPress: (plotId: string) => void;
  onPartnerManagement: () => void;
}

const FILTERS = ['All', 'Available', 'Sold', 'Registry Pending', 'Registry Done'];

const ColonyDetailScreen: React.FC<ColonyDetailScreenProps> = ({
  colonyId,
  onBack,
  onPlotPress,
  onPartnerManagement,
}) => {
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState(0);
  const [activeFilter, setActiveFilter] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPlot, setSelectedPlot] = useState<Plot | null>(null);
  const [showBottomSheet, setShowBottomSheet] = useState(false);
  const [showEditSheet, setShowEditSheet] = useState(false);

  const [colony, setColony] = useState<Colony | null>(null);
  const [allPlots, setAllPlots] = useState<Plot[]>([]);
  const [partners, setPartners] = useState<Partner[]>([]);
  const [buyersMap, setBuyersMap] = useState<Record<string, Buyer>>({});
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const [c, p, pt] = await Promise.all([
        getColonyById(colonyId),
        getPlotsByColony(colonyId),
        getPartnersByColony(colonyId),
      ]);
      setColony(c);
      setAllPlots(p);
      setPartners(pt);

      // Pre-fetch buyer info for plots that have buyers
      const buyerIds = [...new Set(p.filter(pl => pl.buyerId).map(pl => pl.buyerId!))];
      const buyers: Record<string, Buyer> = {};
      for (const bid of buyerIds) {
        const buyer = await getBuyerById(bid);
        if (buyer) buyers[bid] = buyer;
      }
      setBuyersMap(buyers);
    } catch (error) {
      console.error('[ColonyDetail] Failed to load:', error);
    } finally {
      setLoading(false);
    }
  }, [colonyId]);

  useFocusEffect(
    useCallback(() => { loadData(); }, [loadData]),
  );

  const filteredPlots = useMemo(() => {
    let result = allPlots;

    // Filter by status
    if (activeFilter > 0) {
      const statusMap = ['', 'available', 'sold', 'registry_pending', 'registry_done'];
      result = result.filter(p => p.status === statusMap[activeFilter]);
    }

    // Filter by search
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        p =>
          p.plotNumber.toLowerCase().includes(query) ||
          (p.buyerId && buyersMap[p.buyerId]?.name.toLowerCase().includes(query)),
      );
    }

    return result;
  }, [allPlots, activeFilter, searchQuery, buyersMap]);

  const handlePlotPressOnMap = (plot: Plot) => {
    setSelectedPlot(plot);
    setShowBottomSheet(true);
  };

  const handleDeleteColony = () => {
    Alert.alert(
      'Delete Colony',
      `Are you sure you want to delete "${colony?.name}"? All associated plots and data will be permanently removed.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteColony(colonyId);
              onBack(); // navigate back
            } catch (e) {
              console.error('[ColonyDetail] Failed to delete', e);
              Alert.alert('Error', 'Failed to delete colony.');
            }
          }
        }
      ]
    );
  };

  if (loading) {
    return (
      <View style={[styles.container, { paddingTop: insets.top, justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  if (!colony) {
    return (
      <View style={styles.container}>
        <Text>Colony not found</Text>
      </View>
    );
  }

  const renderMapTab = () => (
    <View style={styles.mapContainer}>
      {colony.blueprintUrl ? (
        <BlueprintMapView
          imageUrl={colony.blueprintUrl}
          imageWidth={colony.blueprintWidth || 1000}
          imageHeight={colony.blueprintHeight || 1000}
          plots={allPlots}
          onPlotPress={handlePlotPressOnMap}
        />
      ) : (
        <PlotMapView
          plots={allPlots}
          centerCoordinate={colony.centerCoordinate}
          onPlotPress={handlePlotPressOnMap}
          selectedPlotId={selectedPlot?.id}
          showMeasurements
        />
      )}

      {/* Plot Bottom Sheet */}
      <BottomSheet
        visible={showBottomSheet}
        onClose={() => {
          setShowBottomSheet(false);
          setSelectedPlot(null);
        }}
        height={280}>
        {selectedPlot && (
          <View style={styles.sheetContent}>
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>
                Plot {selectedPlot.plotNumber}
              </Text>
              <StatusBadge status={selectedPlot.status} />
            </View>

            <View style={styles.sheetInfoRow}>
              <View style={styles.sheetInfoItem}>
                <Text style={styles.sheetInfoLabel}>Area</Text>
                <Text style={styles.sheetInfoValue}>
                  {selectedPlot.areaSqFt.toLocaleString()} sq.ft
                </Text>
              </View>
              <View style={styles.sheetInfoItem}>
                <Text style={styles.sheetInfoLabel}>Status</Text>
                <Text style={styles.sheetInfoValue}>
                  {selectedPlot.status.charAt(0).toUpperCase() +
                    selectedPlot.status.slice(1)}
                </Text>
              </View>
            </View>

            {selectedPlot.buyerId && (
              <View style={styles.sheetBuyerRow}>
                <Text style={styles.sheetInfoLabel}>Buyer</Text>
                <Text style={styles.sheetInfoValue}>
                  {buyersMap[selectedPlot.buyerId]?.name || 'Unknown'}
                </Text>
              </View>
            )}

            <TouchableOpacity
              style={styles.viewDetailsButton}
              onPress={() => {
                setShowBottomSheet(false);
                onPlotPress(selectedPlot.id);
              }}
              activeOpacity={0.8}>
              <Text style={styles.viewDetailsText}>View Details</Text>
            </TouchableOpacity>
          </View>
        )}
      </BottomSheet>
    </View>
  );

  const renderPlotsTab = () => (
    <View style={styles.plotsContainer}>
      {/* Search */}
      <View style={styles.searchContainer}>
        <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
          <Path
            d="M21 21L16.5 16.5M19 11C19 15.4183 15.4183 19 11 19C6.58172 19 3 15.4183 3 11C3 6.58172 6.58172 3 11 3C15.4183 3 19 6.58172 19 11Z"
            stroke={Colors.textTertiary}
            strokeWidth={1.5}
            strokeLinecap="round"
          />
        </Svg>
        <TextInput
          style={styles.searchInput}
          placeholder="Search plots or buyers..."
          placeholderTextColor={Colors.textTertiary}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      <FilterPills
        filters={FILTERS}
        activeFilter={activeFilter}
        onFilterChange={setActiveFilter}
      />

      <ScrollView
        style={styles.plotsList}
        contentContainerStyle={styles.plotsListContent}
        showsVerticalScrollIndicator={false}>
        {filteredPlots.map(plot => (
          <PlotCard
            key={plot.id}
            plot={plot}
            onPress={() => onPlotPress(plot.id)}
            buyerName={plot.buyerId ? buyersMap[plot.buyerId]?.name : undefined}
          />
        ))}
        {filteredPlots.length === 0 && (
          <View style={styles.emptyList}>
            <Text style={styles.emptyListText}>No plots found</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );

  const renderPartnersTab = () => (
    <ScrollView
      style={styles.partnersContainer}
      contentContainerStyle={styles.partnersContent}
      showsVerticalScrollIndicator={false}>
      {partners.map(partner => (
        <PartnerCard key={partner.id} partner={partner} />
      ))}

      <TouchableOpacity
        style={styles.addPartnerCard}
        onPress={onPartnerManagement}
        activeOpacity={0.7}>
        <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
          <Path
            d="M12 5V19M5 12H19"
            stroke={Colors.primary}
            strokeWidth={2}
            strokeLinecap="round"
          />
        </Svg>
        <Text style={styles.addPartnerText}>Manage Partners</Text>
      </TouchableOpacity>
    </ScrollView>
  );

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
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {colony.name}
          </Text>
          <Text style={styles.headerSubtitle}>{colony.location}</Text>
        </View>
        <View style={styles.headerActions}>
          <TouchableOpacity onPress={() => setShowEditSheet(true)} style={styles.actionButton}>
            <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
              <Path d="M11 4H4C3.46957 4 2.96086 4.21071 2.58579 4.58579C2.21071 4.96086 2 5.46957 2 6V20C2 20.5304 2.21071 21.0391 2.58579 21.4142C2.96086 21.7893 3.46957 22 4 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V13" stroke={Colors.primary} strokeWidth={1.5} strokeLinecap="round" />
              <Path d="M18.5 2.5C18.89 2.11 19.42 1.89 19.97 1.89C20.52 1.89 21.05 2.11 21.44 2.5C21.83 2.89 22.05 3.42 22.05 3.97C22.05 4.52 21.83 5.05 21.44 5.44L12 14.88L8 15.88L9 11.88L18.5 2.5Z" stroke={Colors.primary} strokeWidth={1.5} strokeLinecap="round" />
            </Svg>
          </TouchableOpacity>
          <TouchableOpacity onPress={handleDeleteColony} style={styles.actionButton}>
            <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
              <Path d="M3 6H5H21" stroke={Colors.error} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
              <Path d="M19 6V20C19 20.5304 18.7893 21.0391 18.4142 21.4142C18.0391 21.7893 17.5304 22 17 22H7C6.46957 22 5.96086 21.7893 5.58579 21.4142C5.21071 21.0391 5 20.5304 5 20V6M8 6V4C8 3.46957 8.21071 2.96086 8.58579 2.58579C8.96086 2.21071 9.46957 2 10 2H14C14.5304 2 15.0391 2.21071 15.4142 2.58579C15.7893 2.96086 16 3.46957 16 4V6" stroke={Colors.error} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
            </Svg>
          </TouchableOpacity>
        </View>
      </View>

      <TabBar
        tabs={['Map', 'Plots', 'Partners']}
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />

      {activeTab === 0 && renderMapTab()}
      {activeTab === 1 && renderPlotsTab()}
      {activeTab === 2 && renderPartnersTab()}

      <EditColonySheet
        visible={showEditSheet}
        onClose={() => setShowEditSheet(false)}
        colony={colony}
        onSaved={loadData}
      />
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
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    backgroundColor: Colors.surface,
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    ...Typography.h3,
  },
  headerSubtitle: {
    ...Typography.caption,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    width: 60,
    justifyContent: 'flex-end',
    gap: Spacing.xs,
  },
  actionButton: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surfaceDark,
    borderRadius: BorderRadius.sm,
  },
  mapContainer: {
    flex: 1,
  },
  sheetContent: {
    gap: Spacing.lg,
  },
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sheetTitle: {
    ...Typography.h2,
  },
  sheetInfoRow: {
    flexDirection: 'row',
    gap: Spacing.xxl,
  },
  sheetInfoItem: {
    gap: 2,
  },
  sheetInfoLabel: {
    ...Typography.caption,
  },
  sheetInfoValue: {
    ...Typography.label,
  },
  sheetBuyerRow: {
    gap: 2,
  },
  viewDetailsButton: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.md,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    ...Shadows.card,
  },
  viewDetailsText: {
    ...Typography.button,
    color: Colors.white,
  },
  plotsContainer: {
    flex: 1,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    marginHorizontal: Spacing.lg,
    marginTop: Spacing.md,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: Spacing.sm,
  },
  searchInput: {
    flex: 1,
    ...Typography.body,
    paddingVertical: Spacing.md,
  },
  plotsList: {
    flex: 1,
  },
  plotsListContent: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.xxl,
  },
  emptyList: {
    alignItems: 'center',
    paddingVertical: Spacing.massive,
  },
  emptyListText: {
    ...Typography.bodySecondary,
  },
  partnersContainer: {
    flex: 1,
  },
  partnersContent: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.xxl,
  },
  addPartnerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    borderWidth: 1.5,
    borderColor: Colors.primary,
    borderStyle: 'dashed',
    gap: Spacing.sm,
    marginTop: Spacing.sm,
  },
  addPartnerText: {
    ...Typography.label,
    color: Colors.primary,
  },
});

export default ColonyDetailScreen;
