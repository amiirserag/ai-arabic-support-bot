import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '../../constants/colors';
import { Layout } from '../../constants/layout';
import { TierBadge } from '../../components/ui/TierBadge';
import { GlowCard } from '../../components/ui/GlowCard';
import { Member } from '../../types';
import { supabase } from '../../services/supabase';
import { formatSpend, TIER_COLORS } from '../../services/loyalty';

type SearchType = 'phone' | 'name' | 'member_number';

interface Props {
  navigation: any;
  route?: { params?: { memberId?: string } };
}

export function MemberLookupScreen({ navigation, route }: Props) {
  const [searchType, setSearchType] = useState<SearchType>('phone');
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Member[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);

  const handleSearch = async () => {
    if (!query.trim()) return;
    setLoading(true);
    setResults([]);

    let queryBuilder = supabase.from('members').select('*');

    if (searchType === 'phone') {
      queryBuilder = queryBuilder.ilike('phone', `%${query}%`);
    } else if (searchType === 'name') {
      queryBuilder = queryBuilder.ilike('full_name', `%${query}%`);
    } else {
      queryBuilder = queryBuilder.ilike('member_number', `%${query}%`);
    }

    const { data, error } = await queryBuilder.limit(10);
    setLoading(false);

    if (error) {
      Alert.alert('Error', 'Search failed. Please try again.');
      return;
    }

    setResults((data ?? []) as Member[]);
  };

  const placeholders: Record<SearchType, string> = {
    phone: '+971 50 XXX XXXX',
    name: 'Member name...',
    member_number: 'T777XXXXXX',
  };

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#0A0A0A', '#111118']} style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.back}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Member Lookup</Text>

        {/* Search Type Toggle */}
        <View style={styles.tabs}>
          {(['phone', 'name', 'member_number'] as SearchType[]).map((type) => (
            <TouchableOpacity
              key={type}
              style={[styles.tab, searchType === type && styles.tabActive]}
              onPress={() => {
                setSearchType(type);
                setQuery('');
                setResults([]);
              }}
            >
              <Text style={[styles.tabText, searchType === type && styles.tabTextActive]}>
                {type === 'member_number' ? 'ID' : type.charAt(0).toUpperCase() + type.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Search Input */}
        <View style={styles.searchRow}>
          <TextInput
            style={styles.searchInput}
            value={query}
            onChangeText={setQuery}
            placeholder={placeholders[searchType]}
            placeholderTextColor={Colors.gray500}
            returnKeyType="search"
            onSubmitEditing={handleSearch}
            autoCapitalize="none"
            keyboardType={searchType === 'phone' ? 'phone-pad' : 'default'}
          />
          <TouchableOpacity
            style={styles.searchBtn}
            onPress={handleSearch}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color={Colors.white} size="small" />
            ) : (
              <Text style={styles.searchBtnText}>Search</Text>
            )}
          </TouchableOpacity>
        </View>
      </LinearGradient>

      <ScrollView
        contentContainerStyle={styles.resultsList}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {results.length === 0 && !loading && query.length > 0 && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>🔍</Text>
            <Text style={styles.emptyTitle}>No members found</Text>
            <Text style={styles.emptySubtitle}>Try a different search term.</Text>
          </View>
        )}

        {results.map((member) => (
          <TouchableOpacity
            key={member.id}
            onPress={() => setSelectedMember(selectedMember?.id === member.id ? null : member)}
          >
            <GlowCard
              glowColor={selectedMember?.id === member.id ? TIER_COLORS[member.tier] : 'transparent'}
              style={styles.resultCard}
            >
              <View style={styles.resultRow}>
                <View style={styles.resultAvatar}>
                  <Text style={styles.resultAvatarText}>
                    {member.full_name.charAt(0)}
                  </Text>
                </View>
                <View style={styles.resultInfo}>
                  <Text style={styles.resultName}>{member.full_name}</Text>
                  <Text style={styles.resultMeta}>
                    {member.member_number} · {member.phone}
                  </Text>
                  <TierBadge tier={member.tier} size="sm" />
                </View>
                <Text style={styles.chevron}>
                  {selectedMember?.id === member.id ? '▼' : '›'}
                </Text>
              </View>

              {/* Expanded details */}
              {selectedMember?.id === member.id && (
                <View style={styles.expanded}>
                  <View style={styles.expandedStats}>
                    <ExpandedStat label="Total Spend" value={formatSpend(member.total_spend)} />
                    <ExpandedStat label="Points" value={member.total_points.toLocaleString()} />
                    <ExpandedStat label="Credits" value={`${member.arcade_credits}`} />
                    <ExpandedStat label="Visits" value={`${member.visit_count}`} />
                  </View>

                  {/* Quick staff actions */}
                  <View style={styles.expandedActions}>
                    <TouchableOpacity
                      style={styles.quickAction}
                      onPress={() =>
                        Alert.alert(
                          'Add Spend',
                          'Choose amount:',
                          [
                            { text: 'Cancel', style: 'cancel' },
                            { text: 'AED 100', onPress: () => Alert.alert('Done', 'AED 100 spend recorded.') },
                            { text: 'AED 250', onPress: () => Alert.alert('Done', 'AED 250 spend recorded.') },
                            { text: 'AED 500', onPress: () => Alert.alert('Done', 'AED 500 spend recorded.') },
                          ]
                        )
                      }
                    >
                      <Text style={styles.quickActionText}>+ Add Spend</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.quickAction}
                      onPress={() => Alert.alert('Redeem', 'Select reward from member\'s available rewards.')}
                    >
                      <Text style={styles.quickActionText}>🎁 Redeem</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.quickAction}
                      onPress={() => Alert.alert('Credits', '100 arcade credits will be added to this member.')}
                    >
                      <Text style={styles.quickActionText}>🕹️ Credits</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}
            </GlowCard>
          </TouchableOpacity>
        ))}

        <View style={{ height: 100 }} />
      </ScrollView>
    </View>
  );
}

function ExpandedStat({ label, value }: { label: string; value: string }) {
  return (
    <View style={expandStyles.stat}>
      <Text style={expandStyles.value}>{value}</Text>
      <Text style={expandStyles.label}>{label}</Text>
    </View>
  );
}

const expandStyles = StyleSheet.create({
  stat: { alignItems: 'center', flex: 1 },
  value: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.white,
  },
  label: {
    fontSize: 10,
    color: Colors.gray500,
    textTransform: 'uppercase',
    letterSpacing: 0.3,
    marginTop: 2,
  },
});

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.darkBg },
  header: {
    paddingTop: 60,
    paddingHorizontal: Layout.screenPaddingH,
    paddingBottom: 16,
  },
  back: { marginBottom: 12 },
  backText: { color: Colors.gray300, fontSize: 15, fontWeight: '500' },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: Colors.white,
    marginBottom: 16,
  },
  tabs: {
    flexDirection: 'row',
    backgroundColor: Colors.gray800,
    borderRadius: Layout.buttonRadius,
    padding: 4,
    marginBottom: 12,
  },
  tab: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 8,
  },
  tabActive: { backgroundColor: Colors.neonPink },
  tabText: { fontSize: 13, fontWeight: '600', color: Colors.gray400 },
  tabTextActive: { color: Colors.white },
  searchRow: {
    flexDirection: 'row',
    gap: 10,
  },
  searchInput: {
    flex: 1,
    backgroundColor: Colors.gray800,
    borderRadius: Layout.buttonRadius,
    borderWidth: 1,
    borderColor: Colors.gray700,
    paddingHorizontal: 14,
    paddingVertical: 14,
    color: Colors.white,
    fontSize: 15,
  },
  searchBtn: {
    backgroundColor: Colors.neonPink,
    borderRadius: Layout.buttonRadius,
    paddingHorizontal: 20,
    justifyContent: 'center',
  },
  searchBtnText: {
    color: Colors.white,
    fontSize: 14,
    fontWeight: '700',
  },
  resultsList: {
    padding: Layout.screenPaddingH,
    gap: 10,
  },
  resultCard: {},
  resultRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  resultAvatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: Colors.gray700,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  resultAvatarText: {
    fontSize: 20,
    fontWeight: '900',
    color: Colors.white,
  },
  resultInfo: { flex: 1, gap: 4 },
  resultName: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.white,
  },
  resultMeta: {
    fontSize: 12,
    color: Colors.gray400,
  },
  chevron: {
    fontSize: 18,
    color: Colors.gray500,
  },
  expanded: {
    marginTop: 14,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: Colors.gray700,
    gap: 14,
  },
  expandedStats: {
    flexDirection: 'row',
  },
  expandedActions: {
    flexDirection: 'row',
    gap: 8,
  },
  quickAction: {
    flex: 1,
    backgroundColor: Colors.gray700,
    borderRadius: 8,
    padding: 10,
    alignItems: 'center',
  },
  quickActionText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.white,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
    gap: 12,
  },
  emptyIcon: { fontSize: 40 },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.white,
  },
  emptySubtitle: {
    fontSize: 13,
    color: Colors.gray400,
  },
});
