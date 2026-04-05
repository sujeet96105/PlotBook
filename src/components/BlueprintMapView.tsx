import React, { useRef, useState } from 'react';
import { View, StyleSheet, PanResponder, Animated, Dimensions } from 'react-native';
import Svg, { Polygon, Image as SvgImage, Text as SvgText, G } from 'react-native-svg';
import { Plot } from '../types/types';
import { Colors } from '../theme/colors';

interface BlueprintMapViewProps {
    imageUrl: string;
    imageWidth: number;
    imageHeight: number;
    plots: Plot[];
    onPlotPress?: (plot: Plot) => void;
}

export const BlueprintMapView: React.FC<BlueprintMapViewProps> = ({
    imageUrl,
    imageWidth,
    imageHeight,
    plots,
    onPlotPress,
}) => {
    // Basic panning and zooming state using standard Animated
    const pan = useRef(new Animated.ValueXY()).current;
    const scale = useRef(new Animated.Value(1)).current;

    const [currentScale, setCurrentScale] = useState(1);
    const lastScale = useRef(1);

    const screenWidth = Dimensions.get('window').width;

    const panResponder = useRef(
        PanResponder.create({
            onStartShouldSetPanResponder: () => false,
            onMoveShouldSetPanResponder: (evt, gestureState) =>
                Math.abs(gestureState.dx) > 5 || Math.abs(gestureState.dy) > 5 || evt.nativeEvent.touches.length > 1,
            onPanResponderGrant: () => {
                pan.setOffset({
                    x: (pan.x as any)._value,
                    y: (pan.y as any)._value,
                });
                pan.setValue({ x: 0, y: 0 });
            },
            onPanResponderMove: (evt, gestureState) => {
                // Determine if it's a pan or a pinch (rudimentary)
                if (evt.nativeEvent.touches.length === 2) {
                    // Pinch Zoom basic math
                    const touch1 = evt.nativeEvent.touches[0];
                    const touch2 = evt.nativeEvent.touches[1];
                    const distance = Math.sqrt(
                        Math.pow(touch2.locationX - touch1.locationX, 2) +
                        Math.pow(touch2.locationY - touch1.locationY, 2)
                    );

                    // Not super robust without a starting reference, but serves as a placeholder.
                    // A true robust solution recommends react-native-gesture-handler.
                } else if (evt.nativeEvent.touches.length === 1) {
                    pan.setValue({ x: gestureState.dx, y: gestureState.dy });
                }
            },
            onPanResponderRelease: (evt, gestureState) => {
                pan.flattenOffset();
                lastScale.current = currentScale;

                // Debug: Log if it was a tiny movement (potental tap)
                if (Math.abs(gestureState.dx) < 2 && Math.abs(gestureState.dy) < 2) {
                    console.log('[BlueprintMapView] Potential tap detected by PanResponder');
                }
            },
        })
    ).current;

    const renderPlot = (plot: Plot) => {
        if (!plot.boundaryCoordinates || plot.boundaryCoordinates.length === 0) return null;

        // Map { x, y } coordinates to SVG points string
        const points = plot.boundaryCoordinates
            .map(coord => `${(coord.x ?? coord.latitude) ?? 0},${(coord.y ?? coord.longitude) ?? 0}`)
            .join(' ');

        if (!points) return null;

        // Determine colors based on status
        let fillColor = 'rgba(74, 189, 136, 0.4)'; // available
        let strokeColor = Colors.success;
        if (plot.status === 'sold') {
            fillColor = 'rgba(239, 68, 68, 0.4)';
            strokeColor = Colors.error;
        } else if (plot.status === 'registry_pending') {
            fillColor = 'rgba(245, 158, 11, 0.4)';
            strokeColor = Colors.warning;
        } else if (plot.status === 'registry_done') {
            fillColor = 'rgba(16, 185, 129, 0.4)';
            strokeColor = '#10B981';
        }

        // Calculate center for text label roughly
        let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
        plot.boundaryCoordinates.forEach(c => {
            const cx = (c.x ?? c.latitude ?? 0);
            const cy = (c.y ?? c.longitude ?? 0);
            if (cx < minX) minX = cx;
            if (cx > maxX) maxX = cx;
            if (cy < minY) minY = cy;
            if (cy > maxY) maxY = cy;
        });
        const centerX = (minX + maxX) / 2;
        const centerY = (minY + maxY) / 2;

        return (
            <G key={plot.id} pointerEvents="auto">
                <Polygon
                    points={points}
                    fill={fillColor}
                    stroke={strokeColor}
                    strokeWidth="2"
                    onPress={() => {
                        console.log('[BlueprintMapView] Polygon pressed for plot:', plot.plotNumber);
                        onPlotPress && onPlotPress(plot);
                    }}
                />
                <SvgText
                    x={centerX}
                    y={centerY}
                    fill="#111"
                    fontSize="18"
                    fontWeight="bold"
                    textAnchor="middle"
                    alignmentBaseline="middle"
                >
                    {plot.plotNumber}
                </SvgText>
            </G>
        );
    };

    return (
        <View style={styles.container}>
            <Animated.View
                style={[
                    styles.mapCanvas,
                    {
                        transform: [
                            { translateX: pan.x },
                            { translateY: pan.y },
                            { scale: scale },
                        ],
                    },
                ]}
                {...panResponder.panHandlers}
            >
                <Svg width={screenWidth} height={(screenWidth / imageWidth) * imageHeight} viewBox={`0 0 ${imageWidth} ${imageHeight}`}>
                    <SvgImage
                        href={imageUrl.startsWith('file://') || imageUrl.startsWith('http') || imageUrl.startsWith('content://') ? { uri: imageUrl } : { uri: `file://${imageUrl}` }}
                        width="100%"
                        height="100%"
                        preserveAspectRatio="xMidYMid slice"
                        pointerEvents="none"
                    />
                    {plots.map(renderPlot)}
                </Svg>
            </Animated.View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#CFD8DC', // blueprint grey background
        overflow: 'hidden',
    },
    mapCanvas: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
});
