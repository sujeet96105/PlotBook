import React, {useState} from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  TextInput, StyleSheet, Alert,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import Svg, {Path} from 'react-native-svg';
import {Colors, Typography, Spacing, BorderRadius, Shadows} from '../theme';
import {getColony, getColonyPartners} from '../data/mockData';
import PartnerCard from '../components/PartnerCard';
import BottomSheet from '../components/BottomSheet';

interface Props {
  colonyId: string;
  onBack: () => void;
}

const PartnerManagementScreen: React.FC<Props> = ({colonyId, onBack}) => {
  const insets = useSafeAreaInsets();
  const colony = getColony(colonyId);
  const partners = getColonyPartners(colonyId);
  const [showAddSheet, setShowAddSheet] = useState(false);
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<'partner' | 'viewer'>('partner');

  const handleInvite = () => {
    if (!phone) return;
    Alert.alert('Invite Sent', `Invitation sent to +91 ${phone}`);
    setShowAddSheet(false);
    setPhone('');
  };

  return (
    <View style={[styles.container, {paddingTop: insets.top}]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
            <Path d="M15 18L9 12L15 6" stroke={Colors.textPrimary} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
          </Svg>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Partners{colony ? ` — ${colony.name}` : ''}</Text>
        <View style={{width: 40}} />
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {partners.length > 0 ? (
          partners.map(p => (
            <PartnerCard key={p.id} partner={p} onPress={() => Alert.alert(p.name, `Role: ${p.role}`)} />
          ))
        ) : (
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>No partners yet</Text>
            <Text style={styles.emptySub}>Add someone to collaborate.</Text>
          </View>
        )}

        <TouchableOpacity style={styles.addCard} onPress={() => setShowAddSheet(true)} activeOpacity={0.7}>
          <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
            <Path d="M12 5V19M5 12H19" stroke={Colors.primary} strokeWidth={2} strokeLinecap="round" />
          </Svg>
          <Text style={styles.addText}>Add Partner</Text>
        </TouchableOpacity>
      </ScrollView>

      <BottomSheet visible={showAddSheet} onClose={() => setShowAddSheet(false)} height={320}>
        <View style={styles.sheetContent}>
          <Text style={styles.sheetTitle}>Add Partner</Text>
          <Text style={styles.label}>Phone Number</Text>
          <View style={styles.phoneRow}>
            <View style={styles.prefix}><Text style={styles.prefixText}>+91</Text></View>
            <TextInput style={styles.phoneInput} placeholder="Phone number" placeholderTextColor={Colors.textTertiary} keyboardType="phone-pad" maxLength={10} value={phone} onChangeText={setPhone} />
          </View>
          <Text style={styles.label}>Role</Text>
          <View style={styles.roleRow}>
            {(['partner', 'viewer'] as const).map(r => (
              <TouchableOpacity key={r} style={[styles.roleChip, role === r && styles.roleActive]} onPress={() => setRole(r)}>
                <Text style={[styles.roleText, role === r && styles.roleTextActive]}>{r.charAt(0).toUpperCase() + r.slice(1)}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <TouchableOpacity style={[styles.inviteBtn, phone.length < 10 && styles.inviteBtnOff]} onPress={handleInvite} disabled={phone.length < 10}>
            <Text style={styles.inviteBtnText}>Send Invite</Text>
          </TouchableOpacity>
        </View>
      </BottomSheet>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: Colors.background},
  header: {flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md, backgroundColor: Colors.surface, borderBottomWidth: 1, borderBottomColor: Colors.borderLight},
  backBtn: {width: 40, height: 40, alignItems: 'center', justifyContent: 'center'},
  headerTitle: {...Typography.h3, flex: 1, textAlign: 'center'},
  scroll: {flex: 1},
  scrollContent: {paddingHorizontal: Spacing.lg, paddingTop: Spacing.lg, paddingBottom: Spacing.massive},
  empty: {alignItems: 'center', paddingVertical: Spacing.massive, gap: Spacing.sm},
  emptyTitle: {...Typography.h3},
  emptySub: {...Typography.bodySecondary, textAlign: 'center'},
  addCard: {flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.surface, borderRadius: BorderRadius.lg, padding: Spacing.lg, borderWidth: 1.5, borderColor: Colors.primary, borderStyle: 'dashed', gap: Spacing.sm, marginTop: Spacing.md},
  addText: {...Typography.label, color: Colors.primary},
  sheetContent: {gap: Spacing.lg},
  sheetTitle: {...Typography.h2, textAlign: 'center'},
  label: {...Typography.label},
  phoneRow: {flexDirection: 'row', borderWidth: 1.5, borderColor: Colors.border, borderRadius: BorderRadius.md, overflow: 'hidden'},
  prefix: {backgroundColor: Colors.background, paddingHorizontal: Spacing.lg, justifyContent: 'center', borderRightWidth: 1, borderRightColor: Colors.border},
  prefixText: {...Typography.label, color: Colors.textSecondary},
  phoneInput: {flex: 1, ...Typography.input, paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md},
  roleRow: {flexDirection: 'row', gap: Spacing.md},
  roleChip: {flex: 1, alignItems: 'center', paddingVertical: Spacing.md, borderRadius: BorderRadius.md, borderWidth: 1.5, borderColor: Colors.border},
  roleActive: {borderColor: Colors.primary, backgroundColor: Colors.primaryFaded},
  roleText: {...Typography.label, color: Colors.textSecondary},
  roleTextActive: {color: Colors.primary},
  inviteBtn: {backgroundColor: Colors.primary, borderRadius: BorderRadius.md, paddingVertical: Spacing.lg, alignItems: 'center'},
  inviteBtnOff: {backgroundColor: Colors.disabled},
  inviteBtnText: {...Typography.button, color: Colors.white},
});

export default PartnerManagementScreen;
