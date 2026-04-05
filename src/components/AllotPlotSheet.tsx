import React, { useState, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    Alert,
    ActivityIndicator,
    FlatList,
} from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Colors, Typography, Spacing, BorderRadius } from '../theme';
import { getBuyers, createAllotment } from '../data/dbHelpers';
import { Buyer } from '../types/types';
import BottomSheet from './BottomSheet';

interface AllotPlotSheetProps {
    visible: boolean;
    onClose: () => void;
    plotId: string;
    onAllotted?: () => void;
}

const AllotPlotSheet: React.FC<AllotPlotSheetProps> = ({
    visible,
    onClose,
    plotId,
    onAllotted,
}) => {
    const [buyers, setBuyers] = useState<Buyer[]>([]);
    const [selectedBuyer, setSelectedBuyer] = useState<Buyer | null>(null);
    const [search, setSearch] = useState('');
    const [allotmentDate, setAllotmentDate] = useState('');
    const [notes, setNotes] = useState('');
    const [saving, setSaving] = useState(false);
    const [loading, setLoading] = useState(true);

    // Default date to today
    useEffect(() => {
        const today = new Date();
        const formatted = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
        setAllotmentDate(formatted);
    }, [visible]);

    const loadBuyers = useCallback(async () => {
        try {
            setLoading(true);
            const allBuyers = await getBuyers();
            setBuyers(allBuyers);
        } catch (error) {
            console.error('[AllotPlot] Failed to load buyers:', error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        if (visible) {
            loadBuyers();
            setSelectedBuyer(null);
            setSearch('');
            setNotes('');
        }
    }, [visible, loadBuyers]);

    const filteredBuyers = buyers.filter(
        b =>
            b.name.toLowerCase().includes(search.toLowerCase()) ||
            b.phone.includes(search),
    );

    const handleAllot = async () => {
        if (!selectedBuyer) {
            Alert.alert('Error', 'Please select a buyer.');
            return;
        }
        if (!allotmentDate) {
            Alert.alert('Error', 'Please enter allotment date.');
            return;
        }

        try {
            setSaving(true);
            await createAllotment(plotId, selectedBuyer.id, allotmentDate, notes || undefined);
            Alert.alert(
                'Plot Allotted',
                `Plot has been allotted to ${selectedBuyer.name}. Registry progress tracking has been initiated.`,
            );
            onClose();
            onAllotted?.();
        } catch (error) {
            console.error('[AllotPlot] Failed:', error);
            Alert.alert('Error', 'Failed to allot plot. Please try again.');
        } finally {
            setSaving(false);
        }
    };

    const renderBuyerItem = ({ item }: { item: Buyer }) => {
        const isSelected = selectedBuyer?.id === item.id;
        return (
            <TouchableOpacity
                style={[styles.buyerItem, isSelected && styles.buyerItemSelected]}
                onPress={() => setSelectedBuyer(item)}
                activeOpacity={0.7}>
                <View style={[styles.buyerAvatar, isSelected && styles.buyerAvatarSelected]}>
                    <Text style={[styles.buyerInitials, isSelected && styles.buyerInitialsSelected]}>
                        {item.name
                            .split(' ')
                            .map(w => w[0])
                            .join('')
                            .toUpperCase()
                            .slice(0, 2)}
                    </Text>
                </View>
                <View style={styles.buyerInfo}>
                    <Text style={[styles.buyerName, isSelected && styles.buyerNameSelected]}>
                        {item.name}
                    </Text>
                    <Text style={styles.buyerPhone}>{item.phone}</Text>
                </View>
                {isSelected && (
                    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
                        <Path
                            d="M20 6L9 17L4 12"
                            stroke={Colors.primary}
                            strokeWidth={2.5}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                    </Svg>
                )}
            </TouchableOpacity>
        );
    };

    return (
        <BottomSheet visible={visible} onClose={onClose} height={520}>
            <View style={styles.container}>
                <Text style={styles.title}>Allot This Plot</Text>

                {/* Buyer Search */}
                <Text style={styles.label}>Select Buyer *</Text>
                <TextInput
                    style={styles.searchInput}
                    placeholder="Search by name or phone..."
                    placeholderTextColor={Colors.textTertiary}
                    value={search}
                    onChangeText={setSearch}
                />

                {/* Buyer List */}
                {loading ? (
                    <ActivityIndicator
                        size="small"
                        color={Colors.primary}
                        style={styles.loader}
                    />
                ) : filteredBuyers.length > 0 ? (
                    <FlatList
                        data={filteredBuyers}
                        renderItem={renderBuyerItem}
                        keyExtractor={item => item.id}
                        style={styles.buyerList}
                        showsVerticalScrollIndicator={false}
                        nestedScrollEnabled
                    />
                ) : (
                    <View style={styles.emptyBuyers}>
                        <Text style={styles.emptyText}>
                            {buyers.length === 0
                                ? 'No buyers yet. Add a buyer first.'
                                : 'No buyers match your search.'}
                        </Text>
                    </View>
                )}

                {/* Date */}
                <Text style={styles.label}>Allotment Date</Text>
                <TextInput
                    style={styles.input}
                    placeholder="YYYY-MM-DD"
                    placeholderTextColor={Colors.textTertiary}
                    value={allotmentDate}
                    onChangeText={setAllotmentDate}
                />

                {/* Notes */}
                <Text style={styles.label}>Notes</Text>
                <TextInput
                    style={[styles.input, styles.notesInput]}
                    placeholder="Optional notes..."
                    placeholderTextColor={Colors.textTertiary}
                    value={notes}
                    onChangeText={setNotes}
                    multiline
                />

                {/* Submit */}
                <TouchableOpacity
                    style={[styles.allotBtn, !selectedBuyer && styles.allotBtnDisabled]}
                    onPress={handleAllot}
                    disabled={!selectedBuyer || saving}
                    activeOpacity={0.7}>
                    {saving ? (
                        <ActivityIndicator color={Colors.white} size="small" />
                    ) : (
                        <Text style={styles.allotBtnText}>
                            {selectedBuyer
                                ? `Allot to ${selectedBuyer.name}`
                                : 'Select a Buyer'}
                        </Text>
                    )}
                </TouchableOpacity>
            </View>
        </BottomSheet>
    );
};

const styles = StyleSheet.create({
    container: {
        gap: Spacing.sm,
        paddingBottom: Spacing.lg,
    },
    title: {
        ...Typography.h2,
        textAlign: 'center',
        marginBottom: Spacing.xs,
    },
    label: {
        ...Typography.label,
    },
    searchInput: {
        borderWidth: 1.5,
        borderColor: Colors.border,
        borderRadius: BorderRadius.md,
        paddingHorizontal: Spacing.lg,
        paddingVertical: Spacing.sm,
        ...Typography.input,
    },
    buyerList: {
        maxHeight: 140,
        borderWidth: 1,
        borderColor: Colors.borderLight,
        borderRadius: BorderRadius.md,
    },
    buyerItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.sm,
        borderBottomWidth: 1,
        borderBottomColor: Colors.borderLight,
    },
    buyerItemSelected: {
        backgroundColor: Colors.primaryFaded,
    },
    buyerAvatar: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: Colors.background,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: Spacing.sm,
    },
    buyerAvatarSelected: {
        backgroundColor: Colors.primary,
    },
    buyerInitials: {
        ...Typography.labelSmall,
        color: Colors.textSecondary,
    },
    buyerInitialsSelected: {
        color: Colors.white,
    },
    buyerInfo: {
        flex: 1,
    },
    buyerName: {
        ...Typography.label,
    },
    buyerNameSelected: {
        color: Colors.primary,
    },
    buyerPhone: {
        ...Typography.caption,
    },
    emptyBuyers: {
        paddingVertical: Spacing.md,
        alignItems: 'center',
    },
    emptyText: {
        ...Typography.bodySecondary,
        textAlign: 'center',
    },
    loader: {
        paddingVertical: Spacing.md,
    },
    input: {
        borderWidth: 1.5,
        borderColor: Colors.border,
        borderRadius: BorderRadius.md,
        paddingHorizontal: Spacing.lg,
        paddingVertical: Spacing.sm,
        ...Typography.input,
    },
    notesInput: {
        minHeight: 50,
        textAlignVertical: 'top',
    },
    allotBtn: {
        backgroundColor: Colors.primary,
        borderRadius: BorderRadius.md,
        paddingVertical: Spacing.lg,
        alignItems: 'center',
        marginTop: Spacing.xs,
    },
    allotBtnDisabled: {
        backgroundColor: Colors.disabled,
    },
    allotBtnText: {
        ...Typography.button,
        color: Colors.white,
    },
});

export default AllotPlotSheet;
