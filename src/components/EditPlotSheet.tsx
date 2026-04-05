import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    Alert,
    ActivityIndicator,
    ScrollView,
} from 'react-native';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '../theme';
import Svg, { Path } from 'react-native-svg';
import { updatePlotWithBuyer, getBuyerById } from '../data/dbHelpers';
import { Plot, PlotStatusType, Buyer } from '../types/types';
import BottomSheet from './BottomSheet';

interface EditPlotSheetProps {
    visible: boolean;
    onClose: () => void;
    plot: Plot;
    onSaved?: () => void;
}

const STATUS_OPTIONS: { label: string; value: PlotStatusType }[] = [
    { label: 'Available', value: 'available' },
    { label: 'Sold', value: 'sold' },
    { label: 'Registry Pending', value: 'registry_pending' },
    { label: 'Registry Done', value: 'registry_done' },
];

const EditPlotSheet: React.FC<EditPlotSheetProps> = ({
    visible,
    onClose,
    plot,
    onSaved,
}) => {
    const [plotNumber, setPlotNumber] = useState(plot.plotNumber);
    const [areaSqFt, setAreaSqFt] = useState(plot.areaSqFt.toString());
    const [status, setStatus] = useState<PlotStatusType>(plot.status);
    const [length, setLength] = useState('');
    const [width, setWidth] = useState('');
    const [buyerName, setBuyerName] = useState('');
    const [buyerPhone, setBuyerPhone] = useState('');
    const [saving, setSaving] = useState(false);
    const [loadingBuyer, setLoadingBuyer] = useState(false);

    useEffect(() => {
        if (visible && plot) {
            setPlotNumber(plot.plotNumber);
            setAreaSqFt(plot.areaSqFt.toString());
            setStatus(plot.status);

            // Parse dimensions if they exist (e.g., "50 x 20")
            if (plot.dimensions) {
                const parts = plot.dimensions.split('x').map(p => p.trim());
                if (parts.length === 2) {
                    setLength(parts[0]);
                    setWidth(parts[1]);
                } else {
                    setLength('');
                    setWidth('');
                }
            } else {
                setLength('');
                setWidth('');
            }

            // Fetch buyer info if it exists
            if (plot.buyerId) {
                setLoadingBuyer(true);
                getBuyerById(plot.buyerId).then(b => {
                    if (b) {
                        setBuyerName(b.name);
                        setBuyerPhone(b.phone);
                    }
                }).finally(() => setLoadingBuyer(false));
            } else {
                setBuyerName('');
                setBuyerPhone('');
            }
        }
    }, [visible, plot]);

    // Auto-calculate area when dimensions change
    useEffect(() => {
        const l = parseFloat(length);
        const w = parseFloat(width);
        if (!isNaN(l) && !isNaN(w)) {
            setAreaSqFt((l * w).toString());
        }
    }, [length, width]);

    const handleSave = async () => {
        if (!plotNumber.trim()) {
            Alert.alert('Error', 'Plot number is required.');
            return;
        }

        if (!areaSqFt.trim() || isNaN(Number(areaSqFt))) {
            Alert.alert('Error', 'Valid area is required.');
            return;
        }

        try {
            setSaving(true);
            const dims = length && width ? `${length} x ${width}` : plot.dimensions;

            await updatePlotWithBuyer(plot.id, {
                plotNumber: plotNumber.trim(),
                areaSqFt: parseFloat(areaSqFt),
                status: status,
                dimensions: dims,
            }, (status !== 'available' && buyerName) ? {
                name: buyerName.trim(),
                phone: buyerPhone.trim(),
            } : undefined);

            onClose();
            onSaved?.();
        } catch (error) {
            console.error('[EditPlot] Failed:', error);
            Alert.alert('Error', 'Failed to update plot. Please try again.');
        } finally {
            setSaving(false);
        }
    };

    const isValid = plotNumber.trim().length > 0 && areaSqFt.trim().length > 0;

    return (
        <BottomSheet visible={visible} onClose={onClose} height={650}>
            <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
                <Text style={styles.title}>Edit Plot {plot.plotNumber}</Text>

                <View style={styles.row}>
                    <View style={styles.flex1}>
                        <Text style={styles.label}>Plot Number *</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="e.g., A-12"
                            placeholderTextColor={Colors.textTertiary}
                            value={plotNumber}
                            onChangeText={setPlotNumber}
                        />
                    </View>
                    <View style={styles.flex1}>
                        <Text style={styles.label}>Area (sq.ft) *</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="1000"
                            placeholderTextColor={Colors.textTertiary}
                            keyboardType="numeric"
                            value={areaSqFt}
                            onChangeText={setAreaSqFt}
                        />
                    </View>
                </View>

                <View style={styles.row}>
                    <View style={styles.flex1}>
                        <Text style={styles.label}>Length (ft)</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="50"
                            placeholderTextColor={Colors.textTertiary}
                            keyboardType="numeric"
                            value={length}
                            onChangeText={setLength}
                        />
                    </View>
                    <View style={styles.flex1}>
                        <Text style={styles.label}>Width (ft)</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="20"
                            placeholderTextColor={Colors.textTertiary}
                            keyboardType="numeric"
                            value={width}
                            onChangeText={setWidth}
                        />
                    </View>
                </View>

                <Text style={styles.label}>Status</Text>
                <View style={styles.statusRow}>
                    {STATUS_OPTIONS.map(opt => {
                        const isActive = status === opt.value;
                        return (
                            <TouchableOpacity
                                key={opt.value}
                                style={[
                                    styles.statusOption,
                                    isActive && styles.statusOptionActive,
                                ]}
                                onPress={() => setStatus(opt.value)}
                                activeOpacity={0.7}>
                                <View style={styles.statusInner}>
                                    {isActive && (
                                        <Svg width={14} height={14} viewBox="0 0 24 24" fill="none">
                                            <Path d="M20 6L9 17L4 12" stroke={Colors.primary} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
                                        </Svg>
                                    )}
                                    <Text
                                        style={[
                                            styles.statusOptionText,
                                            isActive && styles.statusOptionTextActive,
                                        ]}>
                                        {opt.label}
                                    </Text>
                                </View>
                            </TouchableOpacity>
                        );
                    })}
                </View>

                {(status !== 'available') && (
                    <View style={styles.buyerSection}>
                        <Text style={styles.sectionTitle}>Buyer Information</Text>
                        {loadingBuyer ? (
                            <ActivityIndicator size="small" color={Colors.primary} />
                        ) : (
                            <>
                                <View style={styles.fieldGroup}>
                                    <Text style={styles.label}>Buyer Name</Text>
                                    <TextInput
                                        style={styles.input}
                                        placeholder="Full Name"
                                        placeholderTextColor={Colors.textTertiary}
                                        value={buyerName}
                                        onChangeText={setBuyerName}
                                    />
                                </View>
                                <View style={styles.fieldGroup}>
                                    <Text style={styles.label}>Contact Number</Text>
                                    <TextInput
                                        style={styles.input}
                                        placeholder="Phone Number"
                                        placeholderTextColor={Colors.textTertiary}
                                        keyboardType="phone-pad"
                                        value={buyerPhone}
                                        onChangeText={setBuyerPhone}
                                    />
                                </View>
                            </>
                        )}
                    </View>
                )}

                <TouchableOpacity
                    style={[styles.saveBtn, !isValid && styles.saveBtnDisabled]}
                    onPress={handleSave}
                    disabled={!isValid || saving}
                    activeOpacity={0.7}>
                    {saving ? (
                        <ActivityIndicator color={Colors.white} size="small" />
                    ) : (
                        <Text style={styles.saveBtnText}>Save Changes</Text>
                    )}
                </TouchableOpacity>
            </ScrollView>
        </BottomSheet>
    );
};

const styles = StyleSheet.create({
    container: {
        gap: Spacing.md,
        paddingBottom: Spacing.massive,
        paddingHorizontal: 2,
    },
    title: {
        ...Typography.h2,
        textAlign: 'center',
        marginBottom: Spacing.sm,
    },
    row: {
        flexDirection: 'row',
        gap: Spacing.md,
    },
    flex1: {
        flex: 1,
    },
    label: {
        ...Typography.labelSmall,
        color: Colors.textSecondary,
        marginBottom: 4,
    },
    input: {
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: BorderRadius.md,
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.sm,
        ...Typography.body,
        backgroundColor: Colors.surface,
    },
    statusRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: Spacing.sm,
    },
    statusOption: {
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.sm,
        borderRadius: BorderRadius.pill,
        borderWidth: 1,
        borderColor: Colors.border,
        backgroundColor: Colors.surface,
    },
    statusInner: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    statusOptionActive: {
        borderColor: Colors.primary,
        backgroundColor: Colors.primaryFaded,
    },
    statusOptionText: {
        ...Typography.badge,
        color: Colors.textSecondary,
    },
    statusOptionTextActive: {
        color: Colors.primary,
        fontWeight: '700',
    },
    buyerSection: {
        marginTop: Spacing.md,
        padding: Spacing.md,
        backgroundColor: Colors.surfaceDark,
        borderRadius: BorderRadius.lg,
        gap: Spacing.sm,
    },
    sectionTitle: {
        ...Typography.label,
        color: Colors.primary,
        marginBottom: Spacing.xs,
    },
    fieldGroup: {
        gap: 2,
    },
    saveBtn: {
        backgroundColor: Colors.primary,
        borderRadius: BorderRadius.md,
        paddingVertical: Spacing.md,
        alignItems: 'center',
        marginTop: Spacing.lg,
        ...Shadows.card,
    },
    saveBtnDisabled: {
        backgroundColor: Colors.disabled,
    },
    saveBtnText: {
        ...Typography.button,
        color: Colors.white,
    },
});

export default EditPlotSheet;
