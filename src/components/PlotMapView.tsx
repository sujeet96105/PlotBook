import React, {useCallback} from 'react';
import {View, Text, StyleSheet, Platform} from 'react-native';
import MapView, {Polygon, Marker, PROVIDER_GOOGLE} from 'react-native-maps';
import {Colors, Typography, Spacing, BorderRadius} from '../theme';
import {Plot, Coordinate} from '../types/types';
import {getPlotStatusColors, PlotStatus} from '../theme/colors';
import {
  getPolygonCenter,
  getRegionForCoordinates,
  calculateEdgeLength,
  getEdgeMidpoint,
} from '../utils/mapUtils';

interface PlotMapViewProps {
  plots: Plot[];
  centerCoordinate: Coordinate;
  onPlotPress?: (plot: Plot) => void;
  selectedPlotId?: string | null;
  showMeasurements?: boolean;
  style?: any;
}

const PlotMapView: React.FC<PlotMapViewProps> = ({
  plots,
  centerCoordinate,
  onPlotPress,
  selectedPlotId,
  showMeasurements = true,
  style,
}) => {
  // Calculate region to fit all plots
  const allCoords = plots.flatMap(p => p.boundaryCoordinates);
  const region =
    allCoords.length > 0
      ? getRegionForCoordinates(allCoords)
      : {
          ...centerCoordinate,
          latitudeDelta: 0.005,
          longitudeDelta: 0.005,
        };

  const getPlotColors = useCallback((status: PlotStatus) => {
    return getPlotStatusColors(status);
  }, []);

  return (
    <View style={[styles.container, style]}>
      <MapView
        style={styles.map}
        provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
        initialRegion={region}
        mapType="standard"
        showsCompass
        showsScale
        rotateEnabled={false}>
        {plots.map(plot => {
          const colors = getPlotColors(plot.status);
          const center = getPolygonCenter(plot.boundaryCoordinates);
          const isSelected = selectedPlotId === plot.id;

          return (
            <React.Fragment key={plot.id}>
              {/* Plot polygon */}
              <Polygon
                coordinates={plot.boundaryCoordinates}
                fillColor={colors.mapFill}
                strokeColor={isSelected ? Colors.primaryDark : colors.mapStroke}
                strokeWidth={isSelected ? 3 : 2}
                tappable
                onPress={() => onPlotPress?.(plot)}
              />

              {/* Plot label marker */}
              <Marker
                coordinate={center}
                anchor={{x: 0.5, y: 0.5}}
                tracksViewChanges={false}
                onPress={() => onPlotPress?.(plot)}>
                <View style={[
                  styles.plotLabel,
                  isSelected && styles.plotLabelSelected,
                ]}>
                  <Text style={[
                    styles.plotLabelText,
                    isSelected && styles.plotLabelTextSelected,
                  ]}>
                    {plot.plotNumber}
                  </Text>
                  <Text style={[
                    styles.plotAreaText,
                    isSelected && styles.plotAreaTextSelected,
                  ]}>
                    {plot.areaSqFt.toLocaleString()} ft²
                  </Text>
                </View>
              </Marker>

              {/* Edge measurements */}
              {showMeasurements &&
                isSelected &&
                plot.boundaryCoordinates.map((coord, idx) => {
                  const nextCoord =
                    plot.boundaryCoordinates[
                      (idx + 1) % plot.boundaryCoordinates.length
                    ];
                  const midpoint = getEdgeMidpoint(coord, nextCoord);
                  const length = calculateEdgeLength(coord, nextCoord);

                  return (
                    <Marker
                      key={`edge-${plot.id}-${idx}`}
                      coordinate={midpoint}
                      anchor={{x: 0.5, y: 0.5}}
                      tracksViewChanges={false}>
                      <View style={styles.measurementBadge}>
                        <Text style={styles.measurementText}>
                          {length} ft
                        </Text>
                      </View>
                    </Marker>
                  );
                })}
            </React.Fragment>
          );
        })}
      </MapView>

      {/* Legend */}
      <View style={styles.legend}>
        {[
          {status: 'available' as PlotStatus, label: 'Available'},
          {status: 'sold' as PlotStatus, label: 'Sold'},
          {status: 'pending' as PlotStatus, label: 'Pending'},
          {status: 'done' as PlotStatus, label: 'Done'},
        ].map(item => {
          const colors = getPlotColors(item.status);
          return (
            <View key={item.status} style={styles.legendItem}>
              <View
                style={[
                  styles.legendDot,
                  {backgroundColor: colors.mapStroke},
                ]}
              />
              <Text style={styles.legendText}>{item.label}</Text>
            </View>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    flex: 1,
  },
  plotLabel: {
    backgroundColor: 'rgba(255,255,255,0.92)',
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 4,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  plotLabelSelected: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primaryDark,
  },
  plotLabelText: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  plotLabelTextSelected: {
    color: Colors.white,
  },
  plotAreaText: {
    fontSize: 8,
    color: Colors.textSecondary,
  },
  plotAreaTextSelected: {
    color: 'rgba(255,255,255,0.8)',
  },
  measurementBadge: {
    backgroundColor: Colors.primaryDark,
    paddingHorizontal: 4,
    paddingVertical: 2,
    borderRadius: 3,
  },
  measurementText: {
    fontSize: 8,
    fontWeight: '600',
    color: Colors.white,
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'center',
    backgroundColor: Colors.surface,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    gap: Spacing.lg,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 2,
  },
  legendText: {
    ...Typography.badge,
    color: Colors.textSecondary,
  },
});

export default PlotMapView;
