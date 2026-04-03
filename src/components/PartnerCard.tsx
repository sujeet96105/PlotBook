import React from 'react';
import {View, Text, TouchableOpacity, StyleSheet} from 'react-native';
import Svg, {Path} from 'react-native-svg';
import {Colors, Typography, BorderRadius, Spacing, Shadows} from '../theme';
import {Partner} from '../types/types';

interface PartnerCardProps {
  partner: Partner;
  onPress?: () => void;
}

const getRoleBadgeStyle = (role: string) => {
  switch (role) {
    case 'owner':
      return {bg: Colors.primaryFaded, text: Colors.primary};
    case 'partner':
      return {bg: Colors.plotAvailableFill, text: Colors.success};
    case 'viewer':
      return {bg: Colors.background, text: Colors.textSecondary};
    default:
      return {bg: Colors.background, text: Colors.textSecondary};
  }
};

const PartnerCard: React.FC<PartnerCardProps> = ({partner, onPress}) => {
  const roleStyle = getRoleBadgeStyle(partner.role);

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      activeOpacity={0.7}>
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>{partner.initials}</Text>
      </View>

      <View style={styles.content}>
        <Text style={styles.name}>{partner.name}</Text>
        <Text style={styles.phone}>{partner.phone}</Text>
      </View>

      <View style={[styles.roleBadge, {backgroundColor: roleStyle.bg}]}>
        <Text style={[styles.roleText, {color: roleStyle.text}]}>
          {partner.role.charAt(0).toUpperCase() + partner.role.slice(1)}
        </Text>
      </View>

      <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
        <Path
          d="M9 18L15 12L9 6"
          stroke={Colors.textTertiary}
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>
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
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  avatarText: {
    ...Typography.label,
    color: Colors.white,
  },
  content: {
    flex: 1,
  },
  name: {
    ...Typography.label,
  },
  phone: {
    ...Typography.caption,
    marginTop: 2,
  },
  roleBadge: {
    paddingHorizontal: Spacing.sm + 2,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    marginRight: Spacing.sm,
  },
  roleText: {
    ...Typography.badge,
  },
});

export default PartnerCard;
