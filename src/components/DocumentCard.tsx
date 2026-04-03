import React from 'react';
import {View, Text, TouchableOpacity, StyleSheet} from 'react-native';
import Svg, {Path, Rect} from 'react-native-svg';
import {Colors, Typography, BorderRadius, Spacing, Shadows} from '../theme';
import {PlotDocument} from '../types/types';

interface DocumentCardProps {
  document: PlotDocument;
  onPress?: () => void;
}

const getTypeLabel = (type: string): string => {
  switch (type) {
    case 'sale_deed':
      return 'Sale Deed';
    case 'noc':
      return 'NOC';
    case 'registry':
      return 'Registry';
    case 'agreement':
      return 'Agreement';
    default:
      return 'Other';
  }
};

const DocumentCard: React.FC<DocumentCardProps> = ({document, onPress}) => {
  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      activeOpacity={0.7}>
      <View style={styles.iconContainer}>
        <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
          <Path
            d="M14 2H6C5.46957 2 4.96086 2.21071 4.58579 2.58579C4.21071 2.96086 4 3.46957 4 4V20C4 20.5304 4.21071 21.0391 4.58579 21.4142C4.96086 21.7893 5.46957 22 6 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V8L14 2Z"
            stroke={Colors.primary}
            strokeWidth={1.5}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="M14 2V8H20"
            stroke={Colors.primary}
            strokeWidth={1.5}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="M8 13H16M8 17H13"
            stroke={Colors.primary}
            strokeWidth={1.5}
            strokeLinecap="round"
          />
        </Svg>
      </View>

      <View style={styles.content}>
        <Text style={styles.name} numberOfLines={1}>
          {document.name}
        </Text>
        <Text style={styles.meta}>
          {document.uploadDate} · {document.uploadedBy}
        </Text>
      </View>

      <View style={styles.typeBadge}>
        <Text style={styles.typeText}>{getTypeLabel(document.type)}</Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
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
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.primaryFaded,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  content: {
    flex: 1,
  },
  name: {
    ...Typography.label,
  },
  meta: {
    ...Typography.caption,
    marginTop: 2,
  },
  typeBadge: {
    backgroundColor: Colors.background,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
  },
  typeText: {
    ...Typography.badge,
    color: Colors.textSecondary,
  },
});

export default DocumentCard;
