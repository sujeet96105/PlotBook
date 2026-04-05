import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    Alert,
    ActivityIndicator,
} from 'react-native';
import { Colors, Typography, Spacing, BorderRadius } from '../theme';
import { createBuyer } from '../data/dbHelpers';
import BottomSheet from './BottomSheet';

interface AddBuyerSheetProps {
    visible: boolean;
    onClose: () => void;
    onBuyerAdded?: (buyerId: string) => void;
}

const AddBuyerSheet: React.FC<AddBuyerSheetProps> = ({
    visible,
    onClose,
    onBuyerAdded,
}) => {
    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');
    const [address, setAddress] = useState('');
    const [saving, setSaving] = useState(false);

    const resetForm = () => {
        setName('');
        setPhone('');
        setAddress('');
    };

    const handleSave = async () => {
        if (!name.trim()) {
            Alert.alert('Error', 'Buyer name is required.');
            return;
        }
        if (!phone.trim() || phone.trim().length < 10) {
            Alert.alert('Error', 'Enter a valid 10-digit phone number.');
            return;
        }

        try {
            setSaving(true);
            const buyerId = await createBuyer({
                name: name.trim(),
                phone: phone.trim(),
                address: address.trim() || undefined,
            });
            resetForm();
            onClose();
            onBuyerAdded?.(buyerId);
        } catch (error) {
            console.error('[AddBuyer] Failed:', error);
            Alert.alert('Error', 'Failed to add buyer. Please try again.');
        } finally {
            setSaving(false);
        }
    };

    const isValid = name.trim().length > 0 && phone.trim().length >= 10;

    return (
        <BottomSheet visible={visible} onClose={onClose} height={420}>
            <View style={styles.container}>
                <Text style={styles.title}>Add New Buyer</Text>

                <Text style={styles.label}>Name *</Text>
                <TextInput
                    style={styles.input}
                    placeholder="Buyer's full name"
                    placeholderTextColor={Colors.textTertiary}
                    value={name}
                    onChangeText={setName}
                    autoCapitalize="words"
                />

                <Text style={styles.label}>Phone *</Text>
                <View style={styles.phoneRow}>
                    <View style={styles.prefix}>
                        <Text style={styles.prefixText}>+91</Text>
                    </View>
                    <TextInput
                        style={styles.phoneInput}
                        placeholder="Phone number"
                        placeholderTextColor={Colors.textTertiary}
                        keyboardType="phone-pad"
                        maxLength={10}
                        value={phone}
                        onChangeText={setPhone}
                    />
                </View>

                <Text style={styles.label}>Address</Text>
                <TextInput
                    style={[styles.input, styles.addressInput]}
                    placeholder="Address (optional)"
                    placeholderTextColor={Colors.textTertiary}
                    value={address}
                    onChangeText={setAddress}
                    multiline
                    numberOfLines={2}
                />

                <TouchableOpacity
                    style={[styles.saveBtn, !isValid && styles.saveBtnDisabled]}
                    onPress={handleSave}
                    disabled={!isValid || saving}
                    activeOpacity={0.7}>
                    {saving ? (
                        <ActivityIndicator color={Colors.white} size="small" />
                    ) : (
                        <Text style={styles.saveBtnText}>Add Buyer</Text>
                    )}
                </TouchableOpacity>
            </View>
        </BottomSheet>
    );
};

const styles = StyleSheet.create({
    container: {
        gap: Spacing.md,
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
    phoneRow: {
        flexDirection: 'row',
        borderWidth: 1.5,
        borderColor: Colors.border,
        borderRadius: BorderRadius.md,
        overflow: 'hidden',
    },
    prefix: {
        backgroundColor: Colors.background,
        paddingHorizontal: Spacing.lg,
        justifyContent: 'center',
        borderRightWidth: 1,
        borderRightColor: Colors.border,
    },
    prefixText: {
        ...Typography.label,
        color: Colors.textSecondary,
    },
    phoneInput: {
        flex: 1,
        ...Typography.input,
        paddingHorizontal: Spacing.lg,
        paddingVertical: Spacing.md,
    },
    addressInput: {
        minHeight: 60,
        textAlignVertical: 'top',
    },
    saveBtn: {
        backgroundColor: Colors.primary,
        borderRadius: BorderRadius.md,
        paddingVertical: Spacing.lg,
        alignItems: 'center',
        marginTop: Spacing.sm,
    },
    saveBtnDisabled: {
        backgroundColor: Colors.disabled,
    },
    saveBtnText: {
        ...Typography.button,
        color: Colors.white,
    },
});

export default AddBuyerSheet;
