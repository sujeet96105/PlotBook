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
import { updateColony } from '../data/dbHelpers';
import { Colony } from '../types/types';
import BottomSheet from './BottomSheet';

interface EditColonySheetProps {
    visible: boolean;
    onClose: () => void;
    colony: Colony;
    onSaved?: () => void;
}

const EditColonySheet: React.FC<EditColonySheetProps> = ({
    visible,
    onClose,
    colony,
    onSaved,
}) => {
    const [name, setName] = useState(colony.name);
    const [location, setLocation] = useState(colony.location);
    const [totalArea, setTotalArea] = useState(
        colony.totalArea ? colony.totalArea.toString() : '',
    );
    const [description, setDescription] = useState(colony.description || '');
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (visible) {
            setName(colony.name);
            setLocation(colony.location);
            setTotalArea(colony.totalArea ? colony.totalArea.toString() : '');
            setDescription(colony.description || '');
        }
    }, [visible, colony]);

    const handleSave = async () => {
        if (!name.trim() || !location.trim()) {
            Alert.alert('Error', 'Colony name and location are required.');
            return;
        }

        try {
            setSaving(true);
            await updateColony(colony.id, {
                name: name.trim(),
                location: location.trim(),
                totalArea: totalArea ? parseFloat(totalArea) : undefined,
                description: description.trim() || undefined,
            });
            onClose();
            onSaved?.();
        } catch (error) {
            console.error('[EditColony] Failed:', error);
            Alert.alert('Error', 'Failed to update colony. Please try again.');
        } finally {
            setSaving(false);
        }
    };

    const isValid = name.trim().length > 0 && location.trim().length > 0;

    return (
        <BottomSheet visible={visible} onClose={onClose} height={500}>
            <View style={styles.container}>
                <Text style={styles.title}>Edit Colony Details</Text>

                <Text style={styles.label}>Colony Name *</Text>
                <TextInput
                    style={styles.input}
                    placeholder="e.g., Shri Ganesh Colony"
                    placeholderTextColor={Colors.textTertiary}
                    value={name}
                    onChangeText={setName}
                />

                <Text style={styles.label}>Location *</Text>
                <TextInput
                    style={styles.input}
                    placeholder="e.g., Jaipur, Rajasthan"
                    placeholderTextColor={Colors.textTertiary}
                    value={location}
                    onChangeText={setLocation}
                />

                <Text style={styles.label}>Total Area (optional)</Text>
                <TextInput
                    style={styles.input}
                    placeholder="Total Area"
                    placeholderTextColor={Colors.textTertiary}
                    keyboardType="numeric"
                    value={totalArea}
                    onChangeText={setTotalArea}
                />

                <Text style={styles.label}>Description</Text>
                <TextInput
                    style={[styles.input, styles.addressInput]}
                    placeholder="Brief description"
                    placeholderTextColor={Colors.textTertiary}
                    value={description}
                    onChangeText={setDescription}
                    multiline
                    numberOfLines={3}
                    textAlignVertical="top"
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
    addressInput: {
        minHeight: 80,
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

export default EditColonySheet;
