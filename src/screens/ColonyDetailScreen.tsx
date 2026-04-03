import React, {useState, useMemo} from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import Svg, {Path} from 'react-native-svg';
import {Colors, Typography, Spacing, BorderRadius, Shadows} from '../theme';
import {
  getColony,
  getColonyPlots,
  getColonyPartners,
  getBuyer,
} from '../data/mockData';
import TabBar from '../components/TabBar';
import PlotCard from '../components/PlotCard';
import FilterPills from '../components/FilterPills';
import PartnerCard from '../components/PartnerCard';
import BottomSheet from '../components/BottomSheet';
import StatusBadge from '../components/StatusBadge';
import PlotMapView from '../components/PlotMapView';
import {Plot} from '../types/types';

interface ColonyDetailScreenProps {
  colonyId: string;
  onBack: () => void;
  onPlotPress: (plotId: string) => void;
  onPartnerManagement: () => void;
}

const FILTERS = ['All', 'Available', 'Sold', 'Pending', 'Done'];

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

  const colony = getColony(colonyId);
  const allPlots = getColonyPlots(colonyId);
  const partners = getColonyPartners(colonyId);

  const filteredPlots = useMemo(() => {
    let result = allPlots;

    // Filter by status
    if (activeFilter > 0) {
      const statusMap = ['', 'available', 'sold', 'pending', 'done'];
      result = result.filter(p => p.status === statusMap[activeFilter]);
    }

    // Filter by search
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        p =>
          p.plotNumber.toLowerCase().includes(query) ||
          (p.buyerId && getBuyer(p.buyerId)?.name.toLowerCase().includes(query)),
      );
    }

    return result;
  }, [allPlots, activeFilter, searchQuery]);

  const handlePlotPressOnMap = (plot: Plot) => {
    setSelectedPlot(plot);
    setShowBottomSheet(true);
  };

  if (!colony) {
    return (
      <View style={styles.container}>
        <Text>Colony not found</Text>
      </View>
    );
  }

  const renderMapTab = () => (
    <View style={styles.mapContainer}>
      <PlotMapView
        plots={allPlots}
        centerCoordinate={colony.centerCoordinate}
        onPlotPress={handlePlotPressOnMap}
        selectedPlotId={selectedPlot?.id}
        showMeasurements
      />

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
                  {getBuyer(selectedPlot.buyerId)?.name || 'Unknown'}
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
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {colony.name}
          </Text>
          <Text style={styles.headerSubtitle}>{colony.location}</Text>
        </View>
        <View style={{width: 40}} />
      </View>

      <TabBar
        tabs={['Map', 'Plots', 'Partners']}
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />

      {activeTab === 0 && renderMapTab()}
      {activeTab === 1 && renderPlotsTab()}
      {activeTab === 2 && renderPartnersTab()}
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
    marginTop: 1,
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
