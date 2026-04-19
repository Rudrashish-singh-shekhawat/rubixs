import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { appTheme } from '@/constants/theme';
import type { Move } from '@/src/engine/rotation';

const MOVE_BUTTONS: Move[] = ['R', "R'", 'L', "L'", 'U', "U'", 'D', "D'", 'F', "F'", 'B', "B'"];

interface RubiksControlsProps {
  elapsedMs: number;
  moveCount: number;
  isSolved: boolean;
  isBusy: boolean;
  isSolving: boolean;
  canUndo: boolean;
  canRedo: boolean;
  statusMessage: string | null;
  scrambleHistory: string[];
  onMovePress: (move: Move) => void;
  onScramblePress: () => void;
  onResetPress: () => void;
  onSolvePress: () => void;
  onUndoPress: () => void;
  onRedoPress: () => void;
}

export function RubiksControls({
  elapsedMs,
  moveCount,
  isSolved,
  isBusy,
  isSolving,
  canUndo,
  canRedo,
  statusMessage,
  scrambleHistory,
  onMovePress,
  onScramblePress,
  onResetPress,
  onSolvePress,
  onUndoPress,
  onRedoPress,
}: RubiksControlsProps) {
  return (
    <View style={styles.container}>
      <View style={styles.statsRow}>
        <StatCard label="Timer" value={formatElapsed(elapsedMs)} />
        <StatCard label="Moves" value={`${moveCount}`} />
        <StatCard label="State" value={isSolved ? 'Solved' : 'Mixing'} valueColor={isSolved ? appTheme.colors.success : undefined} />
      </View>

      <View style={styles.actionsRow}>
        <ActionButton label="Scramble" onPress={onScramblePress} disabled={isBusy} />
        <ActionButton label="Reset" onPress={onResetPress} disabled={isBusy} />
        <ActionButton
          label={isSolving ? 'Solving...' : 'Auto Solve'}
          onPress={onSolvePress}
          disabled={isBusy || isSolving}
          variant="accent"
        />
      </View>

      <View style={styles.actionsRow}>
        <ActionButton label="Undo" onPress={onUndoPress} disabled={isBusy || !canUndo} />
        <ActionButton label="Redo" onPress={onRedoPress} disabled={isBusy || !canRedo} />
      </View>

      <View style={styles.movesGrid}>
        {MOVE_BUTTONS.map((move) => (
          <ActionButton key={move} label={move} onPress={() => onMovePress(move)} disabled={isBusy} compact />
        ))}
      </View>

      <View style={styles.historyHeader}>
        <Text style={styles.historyTitle}>Scramble History</Text>
      </View>
      <ScrollView style={styles.historyList} contentContainerStyle={styles.historyContent}>
        {scrambleHistory.length === 0 ? (
          <Text style={styles.emptyText}>No scrambles yet.</Text>
        ) : (
          scrambleHistory.map((entry, index) => (
            <View key={`${entry}-${index}`} style={styles.historyItem}>
              <Text style={styles.historyIndex}>#{scrambleHistory.length - index}</Text>
              <Text style={styles.historyText}>{entry}</Text>
            </View>
          ))
        )}
      </ScrollView>

      {statusMessage ? (
        <View style={styles.statusBanner}>
          <Text style={styles.statusText}>{statusMessage}</Text>
        </View>
      ) : null}
    </View>
  );
}

function StatCard({
  label,
  value,
  valueColor,
}: {
  label: string;
  value: string;
  valueColor?: string;
}) {
  return (
    <View style={styles.statCard}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={[styles.statValue, valueColor ? { color: valueColor } : null]}>{value}</Text>
    </View>
  );
}

function ActionButton({
  label,
  onPress,
  disabled,
  compact,
  variant = 'default',
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  compact?: boolean;
  variant?: 'default' | 'accent';
}) {
  const buttonStyle = [
    styles.button,
    compact ? styles.buttonCompact : null,
    variant === 'accent' ? styles.buttonAccent : null,
    disabled ? styles.buttonDisabled : null,
  ];

  return (
    <Pressable onPress={onPress} disabled={disabled} style={buttonStyle}>
      <Text style={[styles.buttonText, variant === 'accent' ? styles.buttonTextAccent : null]}>{label}</Text>
    </Pressable>
  );
}

function formatElapsed(milliseconds: number): string {
  const totalSeconds = Math.floor(milliseconds / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  const hundredths = Math.floor((milliseconds % 1000) / 10);

  return `${minutes.toString().padStart(2, '0')}:${seconds
    .toString()
    .padStart(2, '0')}.${hundredths.toString().padStart(2, '0')}`;
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    gap: 12,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  statCard: {
    flex: 1,
    backgroundColor: appTheme.colors.panel,
    borderColor: appTheme.colors.panelBorder,
    borderWidth: 1,
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  statLabel: {
    color: appTheme.colors.textSecondary,
    fontSize: 12,
    marginBottom: 4,
  },
  statValue: {
    color: appTheme.colors.textPrimary,
    fontSize: 18,
    fontWeight: '700',
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  movesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  button: {
    flex: 1,
    minHeight: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: appTheme.colors.panelBorder,
    backgroundColor: appTheme.colors.button,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
    paddingVertical: 10,
  },
  buttonCompact: {
    flexBasis: '15%',
    flexGrow: 1,
    minWidth: '15%',
  },
  buttonAccent: {
    backgroundColor: appTheme.colors.accent,
    borderColor: appTheme.colors.accent,
  },
  buttonDisabled: {
    backgroundColor: appTheme.colors.buttonDisabled,
    borderColor: appTheme.colors.buttonDisabled,
    opacity: 0.6,
  },
  buttonText: {
    color: appTheme.colors.textPrimary,
    fontWeight: '600',
    fontSize: 14,
  },
  buttonTextAccent: {
    color: '#032127',
    fontWeight: '700',
  },
  historyHeader: {
    marginTop: 2,
  },
  historyTitle: {
    color: appTheme.colors.textSecondary,
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  historyList: {
    maxHeight: 132,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: appTheme.colors.panelBorder,
    backgroundColor: appTheme.colors.panel,
  },
  historyContent: {
    padding: 10,
    gap: 8,
  },
  historyItem: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'flex-start',
  },
  historyIndex: {
    color: appTheme.colors.accent,
    fontSize: 11,
    fontWeight: '700',
    minWidth: 28,
    marginTop: 1,
  },
  historyText: {
    color: appTheme.colors.textPrimary,
    fontSize: 12,
    lineHeight: 17,
    flex: 1,
  },
  emptyText: {
    color: appTheme.colors.textSecondary,
    fontSize: 12,
  },
  statusBanner: {
    borderRadius: 12,
    borderColor: appTheme.colors.accentMuted,
    borderWidth: 1,
    backgroundColor: '#042f3d',
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  statusText: {
    color: appTheme.colors.textPrimary,
    fontWeight: '600',
    fontSize: 13,
  },
});
