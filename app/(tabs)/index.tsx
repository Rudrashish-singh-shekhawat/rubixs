import { StatusBar } from 'expo-status-bar';
import { ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { appTheme } from '@/constants/theme';
import { Cube3D } from '@/src/components/cube3d';
import { RubiksControls } from '@/src/components/rubiks-controls';
import { useRubiksController } from '@/src/hooks/use-rubiks-controller';

export default function RubiksScreen() {
  const {
    facelets,
    activeMove,
    isBusy,
    isSolving,
    isSolved,
    statusMessage,
    elapsedMs,
    moveCount,
    scrambleHistory,
    canUndo,
    canRedo,
    onAnimationComplete,
    queueMove,
    scramble,
    reset,
    solve,
    undo,
    redo,
  } = useRubiksController();

  const { width, height } = useWindowDimensions();
  const cubeSize = Math.min(width * 0.9, height * 0.42, 390);

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>RubicX 3D</Text>
          <Text style={styles.subtitle}>
            Swipe on cube: left/right = U/U&apos;, up/down = R/R&apos;, two-finger swipe = F/L layers.
          </Text>
        </View>

        <Cube3D
          facelets={facelets}
          activeMove={activeMove}
          onAnimationComplete={onAnimationComplete}
          onGestureMove={(move) => queueMove(move, 'gesture')}
          disabledGestures={isBusy}
          cubeSize={cubeSize}
        />

        <RubiksControls
          elapsedMs={elapsedMs}
          moveCount={moveCount}
          isSolved={isSolved}
          isBusy={isBusy}
          isSolving={isSolving}
          canUndo={canUndo}
          canRedo={canRedo}
          statusMessage={statusMessage}
          scrambleHistory={scrambleHistory}
          onMovePress={(move) => queueMove(move, 'manual')}
          onScramblePress={scramble}
          onResetPress={reset}
          onSolvePress={solve}
          onUndoPress={undo}
          onRedoPress={redo}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: appTheme.colors.background,
  },
  content: {
    paddingHorizontal: 16,
    paddingBottom: 22,
    gap: 14,
  },
  header: {
    marginTop: 4,
    paddingHorizontal: 2,
  },
  title: {
    color: appTheme.colors.textPrimary,
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  subtitle: {
    color: appTheme.colors.textSecondary,
    marginTop: 6,
    fontSize: 13,
    lineHeight: 18,
  },
});
