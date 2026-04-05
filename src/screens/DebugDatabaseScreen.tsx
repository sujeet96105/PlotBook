import React, {useState, useEffect, useCallback} from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Alert,
  RefreshControl,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import Svg, {Path} from 'react-native-svg';
import {Colors, Typography, Spacing, BorderRadius, Shadows} from '../theme';
import {db} from '../data/database';

interface DebugDatabaseScreenProps {
  onBack: () => void;
}

interface TableInfo {
  name: string;
  rowCount: number;
}

interface TableData {
  columns: string[];
  rows: Record<string, any>[];
}

const DebugDatabaseScreen: React.FC<DebugDatabaseScreenProps> = ({onBack}) => {
  const insets = useSafeAreaInsets();
  const [tables, setTables] = useState<TableInfo[]>([]);
  const [selectedTable, setSelectedTable] = useState<string | null>(null);
  const [tableData, setTableData] = useState<TableData | null>(null);
  const [loading, setLoading] = useState(true);
  const [tableLoading, setTableLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  // Raw query
  const [rawQuery, setRawQuery] = useState('');
  const [queryResult, setQueryResult] = useState<TableData | null>(null);
  const [queryError, setQueryError] = useState<string | null>(null);
  const [queryTime, setQueryTime] = useState<number | null>(null);
  const [showQueryBox, setShowQueryBox] = useState(false);

  // DB info
  const [dbVersion, setDbVersion] = useState('');
  const [journalMode, setJournalMode] = useState('');

  const loadDatabaseInfo = useCallback(async () => {
    try {
      // Get SQLite version
      const versionResult = await db.execute('SELECT sqlite_version() as version');
      if (versionResult.rows && versionResult.rows.length > 0) {
        setDbVersion((versionResult.rows as any)[0].version || 'Unknown');
      }

      // Get journal mode
      const journalResult = await db.execute('PRAGMA journal_mode');
      if (journalResult.rows && journalResult.rows.length > 0) {
        setJournalMode((journalResult.rows as any)[0].journal_mode || 'Unknown');
      }
    } catch (err) {
      console.error('[Debug] Failed to load DB info:', err);
    }
  }, []);

  const loadTables = useCallback(async () => {
    try {
      const result = await db.execute(
        "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name ASC",
      );

      const tableNames: string[] = (result.rows as any[])?.map(
        (row: any) => row.name,
      ) || [];

      // Get row count for each table
      const tableInfos: TableInfo[] = [];
      for (const name of tableNames) {
        try {
          const countResult = await db.execute(
            `SELECT COUNT(*) as cnt FROM "${name}"`,
          );
          const count =
            countResult.rows && (countResult.rows as any[]).length > 0
              ? (countResult.rows as any)[0].cnt
              : 0;
          tableInfos.push({name, rowCount: count});
        } catch {
          tableInfos.push({name, rowCount: -1});
        }
      }

      setTables(tableInfos);
    } catch (err) {
      console.error('[Debug] Failed to load tables:', err);
      Alert.alert('Error', 'Failed to load database tables.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadDatabaseInfo();
    loadTables();
  }, [loadDatabaseInfo, loadTables]);

  const handleRefresh = useCallback(() => {
    setRefreshing(true);
    setSelectedTable(null);
    setTableData(null);
    setQueryResult(null);
    setQueryError(null);
    loadDatabaseInfo();
    loadTables();
  }, [loadDatabaseInfo, loadTables]);

  const loadTableData = useCallback(async (tableName: string) => {
    setTableLoading(true);
    setSelectedTable(tableName);
    setTableData(null);

    try {
      // Get column info
      const pragmaResult = await db.execute(
        `PRAGMA table_info("${tableName}")`,
      );
      const columns: string[] =
        (pragmaResult.rows as any[])?.map((row: any) => row.name) || [];

      // Get data (limit 200 rows for safety)
      const dataResult = await db.execute(
        `SELECT * FROM "${tableName}" ORDER BY ROWID DESC LIMIT 200`,
      );
      const rows: Record<string, any>[] = (dataResult.rows as any[]) || [];

      setTableData({columns, rows});
    } catch (err: any) {
      console.error(`[Debug] Failed to load data for ${tableName}:`, err);
      Alert.alert('Error', `Failed to load table data: ${err.message}`);
    } finally {
      setTableLoading(false);
    }
  }, []);

  const handleRunQuery = useCallback(async () => {
    if (!rawQuery.trim()) return;
    setQueryResult(null);
    setQueryError(null);
    setQueryTime(null);

    const start = Date.now();
    try {
      const result = await db.execute(rawQuery.trim());
      const elapsed = Date.now() - start;
      setQueryTime(elapsed);

      if (result.rows && (result.rows as any[]).length > 0) {
        const rows = result.rows as any[];
        const columns = Object.keys(rows[0]);
        setQueryResult({columns, rows});
      } else {
        setQueryResult({
          columns: ['Result'],
          rows: [
            {
              Result: `Query OK. Rows affected: ${result.rowsAffected ?? 0}`,
            },
          ],
        });
      }
      // Reload tables in case something changed
      loadTables();
    } catch (err: any) {
      setQueryTime(Date.now() - start);
      setQueryError(err.message || 'Unknown error');
    }
  }, [rawQuery, loadTables]);

  const handleDeleteAllRows = useCallback(
    async (tableName: string) => {
      Alert.alert(
        'Delete All Rows',
        `Are you sure you want to delete ALL rows from "${tableName}"? This cannot be undone.`,
        [
          {text: 'Cancel', style: 'cancel'},
          {
            text: 'Delete All',
            style: 'destructive',
            onPress: async () => {
              try {
                await db.execute(`DELETE FROM "${tableName}"`);
                Alert.alert('Done', `All rows deleted from "${tableName}".`);
                loadTables();
                if (selectedTable === tableName) {
                  loadTableData(tableName);
                }
              } catch (err: any) {
                Alert.alert('Error', err.message);
              }
            },
          },
        ],
      );
    },
    [selectedTable, loadTables, loadTableData],
  );

  // ─── Table Icon ─────────────────────────────────────────────────
  const TableIcon = () => (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
      <Path
        d="M3 5C3 3.89543 3.89543 3 5 3H19C20.1046 3 21 3.89543 21 5V19C21 20.1046 20.1046 21 19 21H5C3.89543 21 3 20.1046 3 19V5Z"
        stroke={Colors.primary}
        strokeWidth={1.5}
      />
      <Path d="M3 9H21" stroke={Colors.primary} strokeWidth={1.5} />
      <Path d="M3 15H21" stroke={Colors.primary} strokeWidth={1.5} />
      <Path d="M9 3V21" stroke={Colors.primary} strokeWidth={1.5} />
    </Svg>
  );

  // ─── Render Data Table ────────────────────────────────────────
  const renderDataTable = (data: TableData, label?: string) => (
    <View style={styles.dataTableContainer}>
      {label && <Text style={styles.dataTableLabel}>{label}</Text>}
      {data.rows.length === 0 ? (
        <View style={styles.emptyTable}>
          <Text style={styles.emptyTableText}>No rows found</Text>
        </View>
      ) : (
        <ScrollView horizontal showsHorizontalScrollIndicator>
          <View>
            {/* Header Row */}
            <View style={styles.tableHeaderRow}>
              {data.columns.map((col, i) => (
                <View key={i} style={styles.tableHeaderCell}>
                  <Text style={styles.tableHeaderText} numberOfLines={1}>
                    {col}
                  </Text>
                </View>
              ))}
            </View>
            {/* Data Rows */}
            {data.rows.map((row, rowIdx) => (
              <View
                key={rowIdx}
                style={[
                  styles.tableRow,
                  rowIdx % 2 === 0 ? styles.tableRowEven : styles.tableRowOdd,
                ]}>
                {data.columns.map((col, colIdx) => {
                  const val = row[col];
                  const displayVal =
                    val === null
                      ? 'NULL'
                      : val === undefined
                        ? '—'
                        : String(val);
                  const isNull = val === null;
                  return (
                    <View key={colIdx} style={styles.tableCell}>
                      <Text
                        style={[
                          styles.tableCellText,
                          isNull && styles.tableCellNull,
                        ]}
                        numberOfLines={2}>
                        {displayVal}
                      </Text>
                    </View>
                  );
                })}
              </View>
            ))}
          </View>
        </ScrollView>
      )}
      <Text style={styles.rowCountFooter}>
        {data.rows.length} row{data.rows.length !== 1 ? 's' : ''} returned
        {data.rows.length >= 200 ? ' (limited to 200)' : ''}
      </Text>
    </View>
  );

  // ─── Main Render ──────────────────────────────────────────────
  return (
    <View style={[styles.container, {paddingTop: insets.top}]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
            <Path
              d="M15 18L9 12L15 6"
              stroke={Colors.textPrimary}
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </Svg>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>🗄️ Database Debug</Text>
        <TouchableOpacity onPress={handleRefresh} style={styles.refreshButton}>
          <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
            <Path
              d="M1 4V10H7"
              stroke={Colors.primary}
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <Path
              d="M3.51 15C4.15839 16.8404 5.38734 18.4202 7.01166 19.5014C8.63598 20.5826 10.5677 21.1066 12.5157 20.9945C14.4637 20.8824 16.3226 20.1402 17.8121 18.8798C19.3017 17.6193 20.3413 15.909 20.773 14.0064C21.2048 12.1037 21.0053 10.1119 20.2037 8.33111C19.4021 6.55029 18.0421 5.07288 16.3321 4.12733C14.6222 3.18178 12.6524 2.81992 10.7197 3.09717C8.78707 3.37441 6.99459 4.27557 5.64 5.64L1 10"
              stroke={Colors.primary}
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </Svg>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={Colors.primary}
            colors={[Colors.primary]}
          />
        }>
        {/* DB Info Card */}
        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Database</Text>
            <Text style={styles.infoValue}>plotbook.db</Text>
          </View>
          <View style={styles.infoDivider} />
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>SQLite Version</Text>
            <Text style={styles.infoValue}>{dbVersion || '...'}</Text>
          </View>
          <View style={styles.infoDivider} />
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Journal Mode</Text>
            <View style={styles.journalBadge}>
              <Text style={styles.journalBadgeText}>
                {journalMode.toUpperCase() || '...'}
              </Text>
            </View>
          </View>
          <View style={styles.infoDivider} />
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Tables</Text>
            <Text style={styles.infoValue}>{tables.length}</Text>
          </View>
          <View style={styles.infoDivider} />
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Total Rows</Text>
            <Text style={styles.infoValue}>
              {tables.reduce(
                (sum, t) => sum + (t.rowCount >= 0 ? t.rowCount : 0),
                0,
              )}
            </Text>
          </View>
        </View>

        {/* Raw SQL Query */}
        <TouchableOpacity
          style={styles.sectionToggle}
          onPress={() => setShowQueryBox(!showQueryBox)}
          activeOpacity={0.7}>
          <View style={styles.sectionToggleLeft}>
            <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
              <Path
                d="M13 2L3 14H12L11 22L21 10H12L13 2Z"
                stroke={Colors.warning}
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </Svg>
            <Text style={styles.sectionToggleText}>Raw SQL Query</Text>
          </View>
          <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
            <Path
              d={showQueryBox ? 'M18 15L12 9L6 15' : 'M6 9L12 15L18 9'}
              stroke={Colors.textSecondary}
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </Svg>
        </TouchableOpacity>

        {showQueryBox && (
          <View style={styles.queryBox}>
            <TextInput
              style={styles.queryInput}
              placeholder="SELECT * FROM colonies LIMIT 10"
              placeholderTextColor={Colors.textTertiary}
              value={rawQuery}
              onChangeText={setRawQuery}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
              autoCapitalize="none"
              autoCorrect={false}
            />
            <TouchableOpacity
              style={[
                styles.runQueryButton,
                !rawQuery.trim() && styles.runQueryButtonDisabled,
              ]}
              onPress={handleRunQuery}
              disabled={!rawQuery.trim()}
              activeOpacity={0.8}>
              <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
                <Path
                  d="M5 3L19 12L5 21V3Z"
                  fill={Colors.white}
                  stroke={Colors.white}
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </Svg>
              <Text style={styles.runQueryText}>Execute</Text>
            </TouchableOpacity>

            {queryTime !== null && (
              <Text style={styles.queryTimestamp}>
                Executed in {queryTime}ms
              </Text>
            )}

            {queryError && (
              <View style={styles.queryErrorBox}>
                <Text style={styles.queryErrorText}>❌ {queryError}</Text>
              </View>
            )}

            {queryResult && renderDataTable(queryResult, 'Query Result')}
          </View>
        )}

        {/* Tables Section */}
        <Text style={styles.sectionTitle}>Tables</Text>

        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={Colors.primary} />
            <Text style={styles.loadingText}>Loading tables...</Text>
          </View>
        ) : tables.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateText}>
              No tables found in database.
            </Text>
          </View>
        ) : (
          tables.map(table => (
            <View key={table.name}>
              <TouchableOpacity
                style={[
                  styles.tableCard,
                  selectedTable === table.name && styles.tableCardSelected,
                ]}
                onPress={() => {
                  if (selectedTable === table.name) {
                    setSelectedTable(null);
                    setTableData(null);
                  } else {
                    loadTableData(table.name);
                  }
                }}
                onLongPress={() => handleDeleteAllRows(table.name)}
                activeOpacity={0.7}>
                <View style={styles.tableCardLeft}>
                  <TableIcon />
                  <View style={styles.tableCardInfo}>
                    <Text style={styles.tableCardName}>{table.name}</Text>
                    <Text style={styles.tableCardMeta}>
                      {table.rowCount >= 0
                        ? `${table.rowCount} row${table.rowCount !== 1 ? 's' : ''}`
                        : 'Error reading'}
                    </Text>
                  </View>
                </View>
                <View style={styles.tableCardRight}>
                  <View
                    style={[
                      styles.rowCountBadge,
                      table.rowCount > 0
                        ? styles.rowCountBadgeFilled
                        : styles.rowCountBadgeEmpty,
                    ]}>
                    <Text
                      style={[
                        styles.rowCountBadgeText,
                        table.rowCount > 0
                          ? styles.rowCountBadgeTextFilled
                          : styles.rowCountBadgeTextEmpty,
                      ]}>
                      {table.rowCount >= 0 ? table.rowCount : '!'}
                    </Text>
                  </View>
                  <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
                    <Path
                      d={
                        selectedTable === table.name
                          ? 'M18 15L12 9L6 15'
                          : 'M6 9L12 15L18 9'
                      }
                      stroke={Colors.textSecondary}
                      strokeWidth={2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </Svg>
                </View>
              </TouchableOpacity>

              {/* Expanded table data */}
              {selectedTable === table.name && (
                <View style={styles.expandedSection}>
                  {tableLoading ? (
                    <View style={styles.tableLoadingContainer}>
                      <ActivityIndicator size="small" color={Colors.primary} />
                      <Text style={styles.tableLoadingText}>
                        Loading data...
                      </Text>
                    </View>
                  ) : tableData ? (
                    <>
                      {/* Column schema */}
                      <View style={styles.schemaRow}>
                        <Text style={styles.schemaLabel}>Columns:</Text>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                          <View style={styles.schemaChips}>
                            {tableData.columns.map((col, i) => (
                              <View key={i} style={styles.schemaChip}>
                                <Text style={styles.schemaChipText}>{col}</Text>
                              </View>
                            ))}
                          </View>
                        </ScrollView>
                      </View>
                      {renderDataTable(tableData)}
                    </>
                  ) : null}
                </View>
              )}
            </View>
          ))
        )}

        {/* Bottom padding */}
        <View style={{height: Spacing.massive}} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    ...Typography.h3,
  },
  refreshButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.massive,
  },

  // ─── Info Card ──────────────────────────────────────────────────
  infoCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    ...Shadows.card,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
  },
  infoLabel: {
    ...Typography.bodySecondary,
  },
  infoValue: {
    ...Typography.label,
    color: Colors.textPrimary,
  },
  infoDivider: {
    height: 1,
    backgroundColor: Colors.borderLight,
  },
  journalBadge: {
    backgroundColor: Colors.plotAvailableFill,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.sm,
  },
  journalBadgeText: {
    ...Typography.badge,
    color: Colors.success,
  },

  // ─── Raw Query ──────────────────────────────────────────────────
  sectionToggle: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  sectionToggleLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  sectionToggleText: {
    ...Typography.label,
  },
  queryBox: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  queryInput: {
    backgroundColor: '#1E1E2E',
    borderRadius: BorderRadius.sm,
    padding: Spacing.md,
    color: '#A6E3A1',
    fontFamily: 'monospace',
    fontSize: 13,
    lineHeight: 20,
    minHeight: 80,
    marginBottom: Spacing.md,
  },
  runQueryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.success,
    borderRadius: BorderRadius.sm,
    paddingVertical: Spacing.md,
  },
  runQueryButtonDisabled: {
    backgroundColor: Colors.disabled,
  },
  runQueryText: {
    ...Typography.buttonSmall,
    color: Colors.white,
  },
  queryTimestamp: {
    ...Typography.caption,
    marginTop: Spacing.sm,
    textAlign: 'right',
  },
  queryErrorBox: {
    backgroundColor: Colors.plotSoldFill,
    borderRadius: BorderRadius.sm,
    padding: Spacing.md,
    marginTop: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.danger,
  },
  queryErrorText: {
    ...Typography.bodySmall,
    color: Colors.danger,
    fontFamily: 'monospace',
  },

  // ─── Tables Section ──────────────────────────────────────────
  sectionTitle: {
    ...Typography.h3,
    marginBottom: Spacing.md,
    marginTop: Spacing.sm,
  },
  loadingContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.massive,
    gap: Spacing.md,
  },
  loadingText: {
    ...Typography.bodySecondary,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: Spacing.massive,
  },
  emptyStateText: {
    ...Typography.bodySecondary,
  },

  // ─── Table Card ──────────────────────────────────────────────
  tableCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
    marginBottom: Spacing.sm,
    borderWidth: 1.5,
    borderColor: Colors.borderLight,
    ...Shadows.card,
  },
  tableCardSelected: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primaryFaded,
  },
  tableCardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    flex: 1,
  },
  tableCardInfo: {
    flex: 1,
  },
  tableCardName: {
    ...Typography.label,
    fontSize: 14,
  },
  tableCardMeta: {
    ...Typography.caption,
    marginTop: 2,
  },
  tableCardRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  rowCountBadge: {
    minWidth: 28,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.sm,
  },
  rowCountBadgeFilled: {
    backgroundColor: Colors.primaryFaded,
  },
  rowCountBadgeEmpty: {
    backgroundColor: Colors.borderLight,
  },
  rowCountBadgeText: {
    ...Typography.badge,
    fontSize: 11,
  },
  rowCountBadgeTextFilled: {
    color: Colors.primary,
  },
  rowCountBadgeTextEmpty: {
    color: Colors.textTertiary,
  },

  // ─── Expanded Table Data ──────────────────────────────────────
  expandedSection: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.md,
    marginTop: -Spacing.xs,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    borderTopWidth: 0,
    borderTopLeftRadius: 0,
    borderTopRightRadius: 0,
  },
  tableLoadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.xl,
    gap: Spacing.sm,
  },
  tableLoadingText: {
    ...Typography.bodySecondary,
  },

  // ─── Schema Chips ─────────────────────────────────────────────
  schemaRow: {
    marginBottom: Spacing.md,
  },
  schemaLabel: {
    ...Typography.labelSmall,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  schemaChips: {
    flexDirection: 'row',
    gap: Spacing.xs,
  },
  schemaChip: {
    backgroundColor: Colors.primaryFaded,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: BorderRadius.sm,
  },
  schemaChipText: {
    ...Typography.badge,
    color: Colors.primary,
    fontFamily: 'monospace',
    fontSize: 11,
  },

  // ─── Data Table ───────────────────────────────────────────────
  dataTableContainer: {
    marginTop: Spacing.sm,
  },
  dataTableLabel: {
    ...Typography.labelSmall,
    color: Colors.textSecondary,
    marginBottom: Spacing.sm,
  },
  emptyTable: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
  },
  emptyTableText: {
    ...Typography.bodySecondary,
    fontStyle: 'italic',
  },
  tableHeaderRow: {
    flexDirection: 'row',
    backgroundColor: '#1E1E2E',
    borderTopLeftRadius: BorderRadius.sm,
    borderTopRightRadius: BorderRadius.sm,
  },
  tableHeaderCell: {
    minWidth: 120,
    maxWidth: 200,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRightWidth: 1,
    borderRightColor: 'rgba(255,255,255,0.1)',
  },
  tableHeaderText: {
    ...Typography.badge,
    color: '#CDD6F4',
    fontFamily: 'monospace',
    textTransform: 'uppercase',
  },
  tableRow: {
    flexDirection: 'row',
  },
  tableRowEven: {
    backgroundColor: Colors.surface,
  },
  tableRowOdd: {
    backgroundColor: Colors.background,
  },
  tableCell: {
    minWidth: 120,
    maxWidth: 200,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRightWidth: 1,
    borderRightColor: Colors.borderLight,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  tableCellText: {
    ...Typography.bodySmall,
    fontFamily: 'monospace',
    fontSize: 12,
    color: Colors.textPrimary,
  },
  tableCellNull: {
    color: Colors.textTertiary,
    fontStyle: 'italic',
  },
  rowCountFooter: {
    ...Typography.caption,
    marginTop: Spacing.sm,
    textAlign: 'right',
  },
});

export default DebugDatabaseScreen;
