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
import { getBuyers, createAllotment, createBuyer } from '../data/dbHelpers';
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
    const [isAddingNew, setIsAddingNew] = useState(false);
    const [newName, setNewName] = useState('');
    const [newPhone, setNewPhone] = useState('');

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
            setIsAddingNew(false);
            setNewName('');
            setNewPhone('');
        }
    }, [visible, loadBuyers]);

    const filteredBuyers = buyers.filter(
        b =>
            b.name.toLowerCase().includes(search.toLowerCase()) ||
            b.phone.includes(search),
    );

    const handleAllot = async () => {
        if (!isAddingNew && !selectedBuyer) {
            Alert.alert('Error', 'Please select a buyer.');
            return;
        }
        if (isAddingNew && (!newName.trim() || !newPhone.trim())) {
            Alert.alert('Error', 'Name and Phone are required for a new buyer.');
            return;
        }
        if (!allotmentDate) {
            Alert.alert('Error', 'Please enter allotment date.');
            return;
        }

        try {
            setSaving(true);

            let finalBuyerId = selectedBuyer?.id;
            let finalBuyerName = selectedBuyer?.name;

            // 1) If adding new, create buyer first (via updatePlotWithBuyer logic or direct call)
            // Actually, I'll just use the existing createAllotment helper,
            // but first I'll need to create the buyer if it's new.
            if (isAddingNew) {
                // Check if buyer with phone already exists first
                const existing = buyers.find(b => b.phone === newPhone.trim());
                if (existing) {
                    finalBuyerId = existing.id;
                    finalBuyerName = existing.name;
                } else {
                    finalBuyerId = await createBuyer({ name: newName.trim(), phone: newPhone.trim() });
                    finalBuyerName = newName.trim();
                }
            }

            if (!finalBuyerId) throw new Error('Buyer ID missing');

            await createAllotment(plotId, finalBuyerId, allotmentDate, notes || undefined);

            Alert.alert(
                'Plot Allotted',
                `Plot has been allotted to ${finalBuyerName}. Registry progress tracking has been initiated.`,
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

                {/* Buyer List */}
                {isAddingNew ? (
                    <View style={styles.newBuyerForm}>
                        <View style={styles.newBuyerHeader}>
                            <Text style={styles.formSubtitle}>New Buyer Details</Text>
                            <TouchableOpacity onPress={() => setIsAddingNew(false)}>
                                <Text style={styles.cancelText}>Cancel</Text>
                            </TouchableOpacity>
                        </View>
                        <TextInput
                            style={styles.input}
                            placeholder="Full Name"
                            placeholderTextColor={Colors.textTertiary}
                            value={newName}
                            onChangeText={setNewName}
                        />
                        <TextInput
                            style={styles.input}
                            placeholder="Phone Number"
                            placeholderTextColor={Colors.textTertiary}
                            keyboardType="phone-pad"
                            value={newPhone}
                            onChangeText={setNewPhone}
                        />
                    </View>
                ) : (
                    <>
                        <View style={styles.buyerHeader}>
                            <Text style={styles.label}>Select Buyer *</Text>
                            <TouchableOpacity onPress={() => { setIsAddingNew(true); setSelectedBuyer(null); }}>
                                <Text style={styles.addNewText}>+ Add New</Text>
                            </TouchableOpacity>
                        </View>
                        <TextInput
                            style={styles.searchInput}
                            placeholder="Search by name or phone..."
                            placeholderTextColor={Colors.textTertiary}
                            value={search}
                            onChangeText={setSearch}
                        />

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
                                        ? 'No buyers yet.'
                                        : 'No matching buyers.'}
                                </Text>
                                <TouchableOpacity
                                    style={styles.emptyAddBtn}
                                    onPress={() => { setIsAddingNew(true); setNewName(search); }}
                                >
                                    <Text style={styles.emptyAddText}>Add "{search || 'New Buyer'}"</Text>
                                </TouchableOpacity>
                            </View>
                        )}
                    </>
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
                    style={[styles.allotBtn, !(selectedBuyer || isAddingNew) && styles.allotBtnDisabled]}
                    onPress={handleAllot}
                    disabled={!(selectedBuyer || isAddingNew) || saving}
                    activeOpacity={0.7}>
                    {saving ? (
                        <ActivityIndicator color={Colors.white} size="small" />
                    ) : (
                        <Text style={styles.allotBtnText}>
                            {isAddingNew
                                ? (newName ? `Allot to ${newName}` : 'Enter Buyer Details')
                                : selectedBuyer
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
    buyerHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    addNewText: {
        ...Typography.labelSmall,
        color: Colors.primary,
        fontWeight: 'bold',
    },
    newBuyerForm: {
        gap: Spacing.sm,
        paddingBottom: Spacing.sm,
    },
    newBuyerHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    formSubtitle: {
        ...Typography.label,
        color: Colors.textSecondary,
    },
    cancelText: {
        ...Typography.labelSmall,
        color: Colors.error,
    },
    emptyAddBtn: {
        marginTop: Spacing.sm,
        backgroundColor: Colors.primaryFaded,
        paddingHorizontal: Spacing.lg,
        paddingVertical: Spacing.xs,
        borderRadius: BorderRadius.sm,
    },
    emptyAddText: {
        ...Typography.labelSmall,
        color: Colors.primary,
        fontWeight: 'bold',
    },
});

export default AllotPlotSheet;
