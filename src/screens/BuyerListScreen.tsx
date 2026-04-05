import React, { useState, useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import {
    View,
    Text,
    ScrollView,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
    Linking,
    Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '../theme';
import { getBuyers, deleteBuyer } from '../data/dbHelpers';
import { Buyer } from '../types/types';
import FAB from '../components/FAB';
import AddBuyerSheet from '../components/AddBuyerSheet';
import EditBuyerSheet from '../components/EditBuyerSheet';

const BuyerListScreen: React.FC = () => {
    const insets = useSafeAreaInsets();
    const [buyers, setBuyers] = useState<Buyer[]>([]);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);
    const [showAddSheet, setShowAddSheet] = useState(false);
    const [showEditSheet, setShowEditSheet] = useState(false);
    const [selectedBuyer, setSelectedBuyer] = useState<Buyer | null>(null);

    const loadBuyers = useCallback(async () => {
        try {
            setLoading(true);
            const data = await getBuyers();
            setBuyers(data);
        } catch (error) {
            console.error('[BuyerList] Failed to load:', error);
        } finally {
            setLoading(false);
        }
    }, []);

    useFocusEffect(
        useCallback(() => { loadBuyers(); }, [loadBuyers]),
    );

    const filteredBuyers = buyers.filter(
        b =>
            b.name.toLowerCase().includes(search.toLowerCase()) ||
            b.phone.includes(search),
    );

    const getInitials = (name: string) =>
        name
            .split(' ')
            .map(w => w[0])
            .join('')
            .toUpperCase()
            .slice(0, 2);

    const handleCall = (phone: string) => {
        Linking.openURL(`tel:${phone.replace(/\s/g, '')}`);
    };

    const handleDelete = (buyer: Buyer) => {
        Alert.alert(
            'Delete Buyer',
            `Are you sure you want to delete ${buyer.name}? This will not delete their plots, but references may be broken.`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await deleteBuyer(buyer.id);
                            loadBuyers(); // Refresh list
                        } catch (error) {
                            console.error('[BuyerList] Failed to delete', error);
                            Alert.alert('Error', 'Failed to delete buyer.');
                        }
                    },
                },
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

    return (
        <View style={[styles.container, { paddingTop: insets.top }]}>
            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Buyers</Text>
                <Text style={styles.headerCount}>{buyers.length} total</Text>
            </View>

            {/* Search */}
            <View style={styles.searchContainer}>
                <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
                    <Path
                        d="M21 21L16.65 16.65M19 11C19 15.4183 15.4183 19 11 19C6.58172 19 3 15.4183 3 11C3 6.58172 6.58172 3 11 3C15.4183 3 19 6.58172 19 11Z"
                        stroke={Colors.textTertiary}
                        strokeWidth={1.5}
                        strokeLinecap="round"
                    />
                </Svg>
                <TextInput
                    style={styles.searchInput}
                    placeholder="Search by name or phone..."
                    placeholderTextColor={Colors.textTertiary}
                    value={search}
                    onChangeText={setSearch}
                />
            </View>

            <ScrollView
                style={styles.scroll}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}>
                {filteredBuyers.length > 0 ? (
                    filteredBuyers.map(buyer => (
                        <View key={buyer.id} style={styles.buyerCard}>
                            <View style={styles.buyerAvatar}>
                                <Text style={styles.avatarText}>{getInitials(buyer.name)}</Text>
                            </View>
                            <View style={styles.buyerInfo}>
                                <Text style={styles.buyerName}>{buyer.name}</Text>
                                <Text style={styles.buyerPhone}>{buyer.phone}</Text>
                                {buyer.address ? (
                                    <Text style={styles.buyerAddress} numberOfLines={1}>
                                        {buyer.address}
                                    </Text>
                                ) : null}
                            </View>
                            <View style={styles.actionsRow}>
                                <TouchableOpacity
                                    style={styles.actionBtn}
                                    onPress={() => {
                                        setSelectedBuyer(buyer);
                                        setShowEditSheet(true);
                                    }}
                                    activeOpacity={0.7}>
                                    <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
                                        <Path d="M11 4H4C3.46957 4 2.96086 4.21071 2.58579 4.58579C2.21071 4.96086 2 5.46957 2 6V20C2 20.5304 2.21071 21.0391 2.58579 21.4142C2.96086 21.7893 3.46957 22 4 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V13" stroke={Colors.primary} strokeWidth={1.5} strokeLinecap="round" />
                                        <Path d="M18.5 2.5C18.89 2.11 19.42 1.89 19.97 1.89C20.52 1.89 21.05 2.11 21.44 2.5C21.83 2.89 22.05 3.42 22.05 3.97C22.05 4.52 21.83 5.05 21.44 5.44L12 14.88L8 15.88L9 11.88L18.5 2.5Z" stroke={Colors.primary} strokeWidth={1.5} strokeLinecap="round" />
                                    </Svg>
                                </TouchableOpacity>

                                <TouchableOpacity
                                    style={styles.actionBtnError}
                                    onPress={() => handleDelete(buyer)}
                                    activeOpacity={0.7}>
                                    <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
                                        <Path d="M3 6H5H21" stroke={Colors.error} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
                                        <Path d="M19 6V20C19 20.5304 18.7893 21.0391 18.4142 21.4142C18.0391 21.7893 17.5304 22 17 22H7C6.46957 22 5.96086 21.7893 5.58579 21.4142C5.21071 21.0391 5 20.5304 5 20V6M8 6V4C8 3.46957 8.21071 2.96086 8.58579 2.58579C8.96086 2.21071 9.46957 2 10 2H14C14.5304 2 15.0391 2.21071 15.4142 2.58579C15.7893 2.96086 16 3.46957 16 4V6" stroke={Colors.error} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
                                    </Svg>
                                </TouchableOpacity>

                                <TouchableOpacity
                                    style={styles.callBtn}
                                    onPress={() => handleCall(buyer.phone)}
                                    activeOpacity={0.7}>
                                    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
                                        <Path
                                            d="M22 16.92V19.92C22 20.4704 21.7893 20.9996 21.4142 21.3747C21.0391 21.7498 20.5099 21.9605 19.96 21.96C16.4289 21.5856 13.0519 20.3359 10.13 18.33C7.41972 16.5014 5.14949 14.2312 3.32 11.52C1.30653 8.58421 0.057 5.19071 -0.31 1.64C-0.31 1.09 -0.0999997 0.561 0.275 0.186C0.65 -0.189 1.18 -0.4 1.73 -0.4H4.73C5.71 -0.4 6.55 0.32 6.67 1.29C6.79 2.34 7.03 3.37 7.38 4.36C7.66 5.14 7.45 6.01 6.83 6.59L5.55 7.88C7.22 10.8 9.57 13.15 12.49 14.82L13.78 13.54C14.36 12.92 15.23 12.71 16.01 12.99C17 13.34 18.03 13.58 19.08 13.7C20.06 13.82 20.78 14.67 20.78 15.65V16.92H22Z"
                                            stroke={Colors.primary}
                                            strokeWidth={1.5}
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                        />
                                    </Svg>
                                </TouchableOpacity>
                            </View>
                        </View>
                    ))
                ) : (
                    <View style={styles.emptyState}>
                        <Svg width={64} height={64} viewBox="0 0 24 24" fill="none">
                            <Path
                                d="M20 21V19C20 16.7909 18.2091 15 16 15H8C5.79086 15 4 16.7909 4 19V21M16 7C16 9.20914 14.2091 11 12 11C9.79086 11 8 9.20914 8 7C8 4.79086 9.79086 3 12 3C14.2091 3 16 4.79086 16 7Z"
                                stroke={Colors.textTertiary}
                                strokeWidth={1.5}
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                        </Svg>
                        <Text style={styles.emptyTitle}>
                            {buyers.length === 0 ? 'No buyers yet' : 'No matches'}
                        </Text>
                        <Text style={styles.emptySubtitle}>
                            {buyers.length === 0
                                ? 'Tap + to add your first buyer.'
                                : 'Try a different search term.'}
                        </Text>
                    </View>
                )}
            </ScrollView>

            <FAB onPress={() => setShowAddSheet(true)} />
            <AddBuyerSheet
                visible={showAddSheet}
                onClose={() => setShowAddSheet(false)}
                onBuyerAdded={() => loadBuyers()}
            />

            <EditBuyerSheet
                visible={showEditSheet}
                onClose={() => {
                    setShowEditSheet(false);
                    setSelectedBuyer(null);
                }}
                buyer={selectedBuyer}
                onSaved={() => loadBuyers()}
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
        justifyContent: 'space-between',
        paddingHorizontal: Spacing.lg,
        paddingVertical: Spacing.md,
        backgroundColor: Colors.surface,
        borderBottomWidth: 1,
        borderBottomColor: Colors.borderLight,
    },
    headerTitle: {
        ...Typography.h2,
    },
    headerCount: {
        ...Typography.bodySecondary,
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginHorizontal: Spacing.lg,
        marginTop: Spacing.md,
        paddingHorizontal: Spacing.md,
        backgroundColor: Colors.surface,
        borderRadius: BorderRadius.md,
        borderWidth: 1,
        borderColor: Colors.borderLight,
        gap: Spacing.sm,
    },
    searchInput: {
        flex: 1,
        ...Typography.input,
        paddingVertical: Spacing.sm,
    },
    scroll: {
        flex: 1,
    },
    scrollContent: {
        paddingHorizontal: Spacing.lg,
        paddingTop: Spacing.md,
        paddingBottom: 100,
    },
    buyerCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.surface,
        borderRadius: BorderRadius.lg,
        padding: Spacing.md,
        marginBottom: Spacing.sm,
        ...Shadows.card,
        borderWidth: 1,
        borderColor: Colors.borderLight,
    },
    buyerAvatar: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: Colors.primaryFaded,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: Spacing.md,
    },
    avatarText: {
        ...Typography.label,
        color: Colors.primary,
    },
    buyerInfo: {
        flex: 1,
    },
    buyerName: {
        ...Typography.label,
    },
    buyerPhone: {
        ...Typography.bodySecondary,
        marginTop: 2,
    },
    buyerAddress: {
        ...Typography.caption,
        marginTop: 2,
    },
    actionsRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.sm,
    },
    actionBtn: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: Colors.surfaceDark,
        alignItems: 'center',
        justifyContent: 'center',
    },
    actionBtnError: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: Colors.error + '1A',
        alignItems: 'center',
        justifyContent: 'center',
    },
    callBtn: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: Colors.primaryFaded,
        alignItems: 'center',
        justifyContent: 'center',
    },
    emptyState: {
        alignItems: 'center',
        paddingVertical: Spacing.massive,
        gap: Spacing.md,
    },
    emptyTitle: {
        ...Typography.h3,
    },
    emptySubtitle: {
        ...Typography.bodySecondary,
        textAlign: 'center',
    },
});

export default BuyerListScreen;
