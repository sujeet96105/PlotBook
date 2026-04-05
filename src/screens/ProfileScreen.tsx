import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '../theme';
import PlotBookLogo from '../components/PlotBookLogo';

interface Props {
  onLogout: () => void;
}

// Temporary user until AuthContext is implemented in Phase 5
const currentUser = { name: 'User', phone: '—', initials: 'U' };

const ProfileScreen: React.FC<Props> = ({ onLogout }) => {
  const insets = useSafeAreaInsets();

  const menuItems = [
    { icon: 'M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 0 1-3.46 0', label: 'Notifications' },
    { icon: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z', label: 'Privacy & Security' },
    { icon: 'M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22ZM12 16V12M12 8H12.01', label: 'Help & Support' },
  ];

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Profile</Text>
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* User Card */}
        <View style={styles.userCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{currentUser.initials}</Text>
          </View>
          <View style={styles.userInfo}>
            <Text style={styles.userName}>{currentUser.name}</Text>
            <Text style={styles.userPhone}>{currentUser.phone}</Text>
          </View>
        </View>

        {/* Menu Items */}
        {menuItems.map(item => (
          <TouchableOpacity key={item.label} style={styles.menuItem} activeOpacity={0.7}>
            <View style={styles.menuIcon}>
              <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
                <Path d={item.icon} stroke={Colors.textSecondary} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
              </Svg>
            </View>
            <Text style={styles.menuLabel}>{item.label}</Text>
            <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
              <Path d="M9 18L15 12L9 6" stroke={Colors.textTertiary} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
            </Svg>
          </TouchableOpacity>
        ))}

        {/* Logout */}
        <TouchableOpacity style={styles.logoutBtn} onPress={onLogout} activeOpacity={0.7}>
          <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
            <Path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9" stroke={Colors.primary} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
          </Svg>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>

        {/* Footer */}
        <View style={styles.footer}>
          <PlotBookLogo size={32} color={Colors.border} />
          <Text style={styles.footerName}>PlotBook</Text>
          <Text style={styles.footerVersion}>Version 1.0</Text>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { paddingHorizontal: Spacing.xl, paddingVertical: Spacing.md, backgroundColor: Colors.surface, borderBottomWidth: 1, borderBottomColor: Colors.borderLight, alignItems: 'center' },
  headerTitle: { ...Typography.h2 },
  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: Spacing.xl, paddingTop: Spacing.xl, paddingBottom: Spacing.massive },
  userCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surface, borderRadius: BorderRadius.lg, padding: Spacing.lg, gap: Spacing.md, ...Shadows.card, borderWidth: 1, borderColor: Colors.borderLight, marginBottom: Spacing.xxl },
  avatar: { width: 52, height: 52, borderRadius: 26, backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center' },
  avatarText: { ...Typography.h3, color: Colors.white },
  userInfo: { flex: 1 },
  userName: { ...Typography.h3 },
  userPhone: { ...Typography.bodySecondary, marginTop: 2 },
  menuItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: Spacing.lg, borderBottomWidth: 1, borderBottomColor: Colors.borderLight },
  menuIcon: { width: 32, marginRight: Spacing.md },
  menuLabel: { ...Typography.body, flex: 1 },
  logoutBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.sm, marginTop: Spacing.xxl, paddingVertical: Spacing.lg, borderRadius: BorderRadius.md, borderWidth: 1.5, borderColor: Colors.primary },
  logoutText: { ...Typography.button, color: Colors.primary },
  footer: { alignItems: 'center', marginTop: Spacing.xxl, gap: Spacing.xs },
  footerName: { ...Typography.label, color: Colors.textTertiary },
  footerVersion: { ...Typography.caption },
});

export default ProfileScreen;
