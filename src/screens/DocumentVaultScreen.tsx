import React, { useState, useMemo, useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '../theme';
import { getDocuments } from '../data/dbHelpers';
import { PlotDocument } from '../types/types';
import DocumentCard from '../components/DocumentCard';
import FilterPills from '../components/FilterPills';
import FAB from '../components/FAB';
import BottomSheet from '../components/BottomSheet';

const DOC_FILTERS = ['All', 'Sale Deed', 'NOC', 'Registry', 'Other'];
const DOC_TYPE_MAP: Record<string, string> = {
  'Sale Deed': 'sale_deed',
  NOC: 'noc',
  Registry: 'registry',
  Other: 'other',
};

const DocumentVaultScreen: React.FC = () => {
  const insets = useSafeAreaInsets();
  const [activeFilter, setActiveFilter] = useState(0);
  const [showUploadSheet, setShowUploadSheet] = useState(false);
  const [docName, setDocName] = useState('');
  const [docType, setDocType] = useState('sale_deed');
  const [allDocs, setAllDocs] = useState<PlotDocument[]>([]);
  const [_loading, setLoading] = useState(true);

  const loadDocs = useCallback(async () => {
    try {
      setLoading(true);
      const docs = await getDocuments();
      setAllDocs(docs);
    } catch (error) {
      console.error('[DocumentVault] Failed to load:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => { loadDocs(); }, [loadDocs]),
  );

  const filteredDocs = useMemo(() => {
    if (activeFilter === 0) { return allDocs; }
    const filterLabel = DOC_FILTERS[activeFilter];
    const filterType = DOC_TYPE_MAP[filterLabel];
    if (!filterType) { return allDocs; }
    return allDocs.filter(d => d.type === filterType);
  }, [activeFilter, allDocs]);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Documents</Text>
      </View>

      <FilterPills
        filters={DOC_FILTERS}
        activeFilter={activeFilter}
        onFilterChange={setActiveFilter}
      />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        {filteredDocs.map(doc => (
          <DocumentCard key={doc.id} document={doc} />
        ))}

        {filteredDocs.length === 0 && (
          <View style={styles.emptyState}>
            <Svg width={64} height={64} viewBox="0 0 24 24" fill="none">
              <Path
                d="M14 2H6C5.46957 2 4.96086 2.21071 4.58579 2.58579C4.21071 2.96086 4 3.46957 4 4V20C4 20.5304 4.21071 21.0391 4.58579 21.4142C4.96086 21.7893 5.46957 22 6 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V8L14 2Z"
                stroke={Colors.textTertiary}
                strokeWidth={1.5}
                strokeLinecap="round"
              />
              <Path
                d="M14 2V8H20"
                stroke={Colors.textTertiary}
                strokeWidth={1.5}
                strokeLinecap="round"
              />
            </Svg>
            <Text style={styles.emptyText}>No documents found</Text>
          </View>
        )}
      </ScrollView>

      <FAB onPress={() => setShowUploadSheet(true)} />

      {/* Upload Bottom Sheet */}
      <BottomSheet
        visible={showUploadSheet}
        onClose={() => setShowUploadSheet(false)}
        height={380}>
        <View style={styles.uploadContent}>
          <Text style={styles.uploadTitle}>Upload Document</Text>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Document Name</Text>
            <TextInput
              style={styles.textInput}
              placeholder="e.g., Sale Deed - Plot A-1"
              placeholderTextColor={Colors.textTertiary}
              value={docName}
              onChangeText={setDocName}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Document Type</Text>
            <View style={styles.typeOptions}>
              {['sale_deed', 'noc', 'registry', 'agreement', 'other'].map(
                type => (
                  <TouchableOpacity
                    key={type}
                    style={[
                      styles.typeChip,
                      docType === type && styles.typeChipActive,
                    ]}
                    onPress={() => setDocType(type)}
                    activeOpacity={0.7}>
                    <Text
                      style={[
                        styles.typeChipText,
                        docType === type && styles.typeChipTextActive,
                      ]}>
                      {type
                        .split('_')
                        .map(w => w.charAt(0).toUpperCase() + w.slice(1))
                        .join(' ')}
                    </Text>
                  </TouchableOpacity>
                ),
              )}
            </View>
          </View>

          <TouchableOpacity style={styles.filePickerButton} activeOpacity={0.7}>
            <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
              <Path
                d="M21 15V19C21 20.1 20.1 21 19 21H5C3.9 21 3 20.1 3 19V15"
                stroke={Colors.primary}
                strokeWidth={1.5}
                strokeLinecap="round"
              />
              <Path
                d="M17 8L12 3L7 8"
                stroke={Colors.primary}
                strokeWidth={1.5}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <Path
                d="M12 3V15"
                stroke={Colors.primary}
                strokeWidth={1.5}
                strokeLinecap="round"
              />
            </Svg>
            <Text style={styles.filePickerText}>Choose File</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.uploadButton, !docName && styles.uploadButtonDisabled]}
            disabled={!docName}
            activeOpacity={0.8}>
            <Text style={styles.uploadButtonText}>Upload</Text>
          </TouchableOpacity>
        </View>
      </BottomSheet>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
    alignItems: 'center',
  },
  headerTitle: {
    ...Typography.h2,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: 100,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: Spacing.massive * 2,
    gap: Spacing.md,
  },
  emptyText: {
    ...Typography.bodySecondary,
  },
  uploadContent: {
    gap: Spacing.lg,
  },
  uploadTitle: {
    ...Typography.h2,
    textAlign: 'center',
  },
  inputGroup: {
    gap: Spacing.sm,
  },
  inputLabel: {
    ...Typography.label,
  },
  textInput: {
    backgroundColor: Colors.background,
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    ...Typography.input,
  },
  typeOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  typeChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  typeChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  typeChipText: {
    ...Typography.badge,
    color: Colors.textSecondary,
  },
  typeChipTextActive: {
    color: Colors.white,
  },
  filePickerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 1.5,
    borderColor: Colors.primary,
    borderStyle: 'dashed',
  },
  filePickerText: {
    ...Typography.label,
    color: Colors.primary,
  },
  uploadButton: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.md,
    paddingVertical: Spacing.lg,
    alignItems: 'center',
    ...Shadows.card,
  },
  uploadButtonDisabled: {
    backgroundColor: Colors.disabled,
  },
  uploadButtonText: {
    ...Typography.button,
    color: Colors.white,
  },
});

export default DocumentVaultScreen;
