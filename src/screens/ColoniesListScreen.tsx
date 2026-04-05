import React, { useState, useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import {
    View,
    Text,
    ScrollView,
    StyleSheet,
    ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, Typography, Spacing } from '../theme';
import { getColonies } from '../data/dbHelpers';
import { Colony } from '../types/types';
import ColonyCard from '../components/ColonyCard';

interface Props {
    onColonyPress: (colonyId: string) => void;
}

const ColoniesListScreen: React.FC<Props> = ({ onColonyPress }) => {
    const insets = useSafeAreaInsets();
    const [colonies, setColonies] = useState<Colony[]>([]);
    const [loading, setLoading] = useState(true);

    const loadColonies = useCallback(async () => {
        try {
            setLoading(true);
            const fetchedColonies = await getColonies();
            setColonies(fetchedColonies);
        } catch (error) {
            console.error('[ColoniesList] Failed to load colonies:', error);
        } finally {
            setLoading(false);
        }
    }, []);

    useFocusEffect(
        useCallback(() => {
            loadColonies();
        }, [loadColonies]),
    );

    return (
        <View style={[styles.container, { paddingTop: insets.top }]}>
            <View style={styles.header}>
                <Text style={styles.headerTitle}>All Colonies</Text>
                <Text style={styles.headerSubtitle}>{colonies.length} total</Text>
            </View>

            {loading ? (
                <View style={styles.centerContainer}>
                    <ActivityIndicator size="large" color={Colors.primary} />
                </View>
            ) : (
                <ScrollView
                    style={styles.scrollView}
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}>
                    {colonies.length > 0 ? (
                        colonies.map(colony => (
                            <ColonyCard
                                key={colony.id}
                                colony={colony}
                                onPress={() => onColonyPress(colony.id)}
                            />
                        ))
                    ) : (
                        <View style={styles.centerContainer}>
                            <Text style={styles.emptyTitle}>No colonies found.</Text>
                        </View>
                    )}
                </ScrollView>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    header: {
        paddingHorizontal: Spacing.lg,
        paddingVertical: Spacing.md,
        backgroundColor: Colors.surface,
        borderBottomWidth: 1,
        borderBottomColor: Colors.borderLight,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    headerTitle: {
        ...Typography.h2,
    },
    headerSubtitle: {
        ...Typography.bodySecondary,
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        paddingHorizontal: Spacing.lg,
        paddingTop: Spacing.md,
        paddingBottom: Spacing.massive,
    },
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    emptyTitle: {
        ...Typography.bodySecondary,
        marginTop: Spacing.md,
    },
});

export default ColoniesListScreen;
