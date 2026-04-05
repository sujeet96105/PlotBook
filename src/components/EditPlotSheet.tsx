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
import { Colors, Typography, Spacing, BorderRadius } from '../theme';
import { updatePlot } from '../data/dbHelpers';
import { Plot, PlotStatusType } from '../types/types';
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
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (visible && plot) {
            setPlotNumber(plot.plotNumber);
            setAreaSqFt(plot.areaSqFt.toString());
            setStatus(plot.status);
        }
    }, [visible, plot]);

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
            await updatePlot(plot.id, {
                plotNumber: plotNumber.trim(),
                areaSqFt: parseFloat(areaSqFt),
                status: status,
            });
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
        <BottomSheet visible={visible} onClose={onClose} height={460}>
            <View style={styles.container}>
                <Text style={styles.title}>Edit Plot Details</Text>

                <Text style={styles.label}>Plot Number *</Text>
                <TextInput
                    style={styles.input}
                    placeholder="e.g., A-12"
                    placeholderTextColor={Colors.textTertiary}
                    value={plotNumber}
                    onChangeText={setPlotNumber}
                />

                <Text style={styles.label}>Area (sq.ft) *</Text>
                <TextInput
                    style={styles.input}
                    placeholder="e.g., 1000"
                    placeholderTextColor={Colors.textTertiary}
                    keyboardType="numeric"
                    value={areaSqFt}
                    onChangeText={setAreaSqFt}
                />

                <Text style={styles.label}>Status</Text>
                <View style={styles.statusRow}>
                    {STATUS_OPTIONS.map(opt => (
                        <TouchableOpacity
                            key={opt.value}
                            style={[
                                styles.statusOption,
                                status === opt.value && styles.statusOptionActive,
                            ]}
                            onPress={() => setStatus(opt.value)}
                            activeOpacity={0.7}>
                            <Text
                                style={[
                                    styles.statusOptionText,
                                    status === opt.value && styles.statusOptionTextActive,
                                ]}>
                                {opt.label}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>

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
            </View>
        </BottomSheet>
    );
};

const styles = StyleSheet.create({
    container: {
        gap: Spacing.md,
        paddingBottom: Spacing.lg,
    },
    title: {
        ...Typography.h2,
        textAlign: 'center',
        marginBottom: Spacing.sm,
    },
    label: {
        ...Typography.label,
    },
    input: {
        borderWidth: 1.5,
        borderColor: Colors.border,
        borderRadius: BorderRadius.md,
        paddingHorizontal: Spacing.lg,
        paddingVertical: Spacing.md,
        ...Typography.input,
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
        borderWidth: 1.5,
        borderColor: Colors.border,
        backgroundColor: Colors.surface,
    },
    statusOptionActive: {
        borderColor: Colors.primary,
        backgroundColor: Colors.primaryFaded,
    },
    statusOptionText: {
        ...Typography.bodySmall,
        color: Colors.textSecondary,
    },
    statusOptionTextActive: {
        color: Colors.primary,
        fontWeight: '600',
    },
    saveBtn: {
        backgroundColor: Colors.primary,
        borderRadius: BorderRadius.md,
        paddingVertical: Spacing.lg,
        alignItems: 'center',
        marginTop: Spacing.md,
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
