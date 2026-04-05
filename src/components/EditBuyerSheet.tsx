import React, { useState, useEffect } from 'react';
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
import { updateBuyer } from '../data/dbHelpers';
import { Buyer } from '../types/types';
import BottomSheet from './BottomSheet';

interface EditBuyerSheetProps {
    visible: boolean;
    onClose: () => void;
    buyer: Buyer | null;
    onSaved?: () => void;
}

const EditBuyerSheet: React.FC<EditBuyerSheetProps> = ({
    visible,
    onClose,
    buyer,
    onSaved,
}) => {
    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');
    const [address, setAddress] = useState('');
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (visible && buyer) {
            setName(buyer.name);
            setPhone(buyer.phone);
            setAddress(buyer.address || '');
        }
    }, [visible, buyer]);

    const handleSave = async () => {
        if (!buyer) return;

        if (!name.trim()) {
            Alert.alert('Error', 'Buyer name is required.');
            return;
        }
        if (!phone.trim()) {
            Alert.alert('Error', 'Phone number is required.');
            return;
        }

        try {
            setSaving(true);
            await updateBuyer(buyer.id, {
                name: name.trim(),
                phone: phone.trim(),
                address: address.trim() || undefined,
            });
            onClose();
            onSaved?.();
        } catch (error) {
            console.error('[EditBuyer] Failed:', error);
            Alert.alert('Error', 'Failed to update buyer. Please try again.');
        } finally {
            setSaving(false);
        }
    };

    const isValid = name.trim().length > 0 && phone.trim().length >= 10;

    return (
        <BottomSheet visible={visible} onClose={onClose} height={420}>
            <View style={styles.container}>
                <Text style={styles.title}>Edit Buyer Details</Text>

                <Text style={styles.label}>Full Name *</Text>
                <TextInput
                    style={styles.input}
                    placeholder="e.g., Jane Smith"
                    placeholderTextColor={Colors.textTertiary}
                    value={name}
                    onChangeText={setName}
                />

                <Text style={styles.label}>Phone Number *</Text>
                <TextInput
                    style={styles.input}
                    placeholder="e.g., 9876543210"
                    placeholderTextColor={Colors.textTertiary}
                    keyboardType="phone-pad"
                    value={phone}
                    onChangeText={setPhone}
                    maxLength={15}
                />

                <Text style={styles.label}>Address (optional)</Text>
                <TextInput
                    style={styles.input}
                    placeholder="e.g., 456 Elm St, Local"
                    placeholderTextColor={Colors.textTertiary}
                    value={address}
                    onChangeText={setAddress}
                />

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

export default EditBuyerSheet;
