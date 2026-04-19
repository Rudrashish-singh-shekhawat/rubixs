/* eslint-disable react/no-unknown-property */
import { Canvas, useFrame } from '@react-three/fiber/native';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { PanResponder, StyleSheet, View } from 'react-native';
import * as THREE from 'three';

import {
  CUBE_SCALE,
  CUBIE_SIZE,
  CUBIE_SPACING,
  FACE_OFFSETS,
  HIDDEN_STICKER_COLOR,
  STICKER_COLORS,
} from '@/src/constants/cube';
import { parseMove, type Move, type RotationSpec } from '@/src/engine/rotation';

type CubieCoordinateValue = -1 | 0 | 1;

interface CubieCoordinate {
  x: CubieCoordinateValue;
  y: CubieCoordinateValue;
  z: CubieCoordinateValue;
}

interface Cube3DProps {
  facelets: string;
  activeMove: Move | null;
  onAnimationComplete: () => void;
  onGestureMove: (move: Move) => void;
  disabledGestures?: boolean;
  cubeSize: number;
}

interface CubieFaceColors {
  right: string;
  left: string;
  top: string;
  bottom: string;
  front: string;
  back: string;
}

const COORDS: CubieCoordinateValue[] = [-1, 0, 1];
const AXIS_VECTOR: Record<RotationSpec['axis'], any> = {
  x: new THREE.Vector3(1, 0, 0),
  y: new THREE.Vector3(0, 1, 0),
  z: new THREE.Vector3(0, 0, 1),
};
const ANIMATION_DURATION_MS = 280;

const CUBIES: CubieCoordinate[] = COORDS.flatMap((x) =>
  COORDS.flatMap((y) => COORDS.map((z) => ({ x, y, z })))
);

export function Cube3D({
  facelets,
  activeMove,
  onAnimationComplete,
  onGestureMove,
  disabledGestures = false,
  cubeSize,
}: Cube3DProps) {
  const maxTouchesRef = useRef(1);

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponderCapture: () => !disabledGestures,
        onStartShouldSetPanResponder: () => !disabledGestures,
        onMoveShouldSetPanResponderCapture: (_, gestureState) =>
          !disabledGestures &&
          (Math.abs(gestureState.dx) > 6 || Math.abs(gestureState.dy) > 6),
        onMoveShouldSetPanResponder: (_, gestureState) =>
          !disabledGestures &&
          (Math.abs(gestureState.dx) > 6 || Math.abs(gestureState.dy) > 6),
        onPanResponderTerminationRequest: () => false,
        onShouldBlockNativeResponder: () => true,
        onPanResponderGrant: (event) => {
          maxTouchesRef.current = Math.max(1, event.nativeEvent.touches.length);
        },
        onPanResponderMove: (event) => {
          maxTouchesRef.current = Math.max(maxTouchesRef.current, event.nativeEvent.touches.length);
        },
        onPanResponderRelease: (_, gestureState) => {
          if (disabledGestures) {
            return;
          }

          const { dx, dy, numberActiveTouches } = gestureState;
          if (Math.abs(dx) < 18 && Math.abs(dy) < 18) {
            maxTouchesRef.current = 1;
            return;
          }

          const isHorizontal = Math.abs(dx) > Math.abs(dy);
          const hasSecondTouch = Math.max(numberActiveTouches, maxTouchesRef.current) > 1;

          let move: Move;
          if (isHorizontal) {
            move = hasSecondTouch ? (dx > 0 ? 'F' : "F'") : dx > 0 ? 'U' : "U'";
          } else {
            move = hasSecondTouch ? (dy < 0 ? 'L' : "L'") : dy < 0 ? 'R' : "R'";
          }

          onGestureMove(move);
          maxTouchesRef.current = 1;
        },
        onPanResponderTerminate: () => {
          maxTouchesRef.current = 1;
        },
      }),
    [disabledGestures, onGestureMove]
  );

  return (
    <View style={[styles.container, { width: cubeSize, height: cubeSize }]}>
      <Canvas camera={{ position: [4.8, 4.2, 6], fov: 38 }} style={styles.canvas}>
        <color attach="background" args={['#03060d']} />
        <ambientLight intensity={0.45} />
        <directionalLight position={[5, 8, 4]} intensity={1.15} />
        <directionalLight position={[-4, -2, -4]} intensity={0.3} />
        <CubeScene
          facelets={facelets}
          activeMove={activeMove}
          onAnimationComplete={onAnimationComplete}
        />
      </Canvas>
      <View style={styles.gestureOverlay} {...panResponder.panHandlers} />
    </View>
  );
}

function CubeScene({
  facelets,
  activeMove,
  onAnimationComplete,
}: {
  facelets: string;
  activeMove: Move | null;
  onAnimationComplete: () => void;
}) {
  const [progress, setProgress] = useState(0);
  const animationRef = useRef<{
    spec: RotationSpec;
    elapsedMs: number;
    completed: boolean;
  } | null>(null);
  const fallbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (fallbackTimerRef.current) {
      clearTimeout(fallbackTimerRef.current);
      fallbackTimerRef.current = null;
    }

    if (!activeMove) {
      animationRef.current = null;
      setProgress(0);
      return;
    }

    const spec = parseMove(activeMove);
    if (!spec) {
      setTimeout(onAnimationComplete, 0);
      return;
    }

    animationRef.current = {
      spec,
      elapsedMs: 0,
      completed: false,
    };
    setProgress(0);

    fallbackTimerRef.current = setTimeout(() => {
      const animation = animationRef.current;
      if (!animation || animation.completed) {
        return;
      }
      animation.completed = true;
      onAnimationComplete();
    }, ANIMATION_DURATION_MS + 140);

    return () => {
      if (fallbackTimerRef.current) {
        clearTimeout(fallbackTimerRef.current);
        fallbackTimerRef.current = null;
      }
    };
  }, [activeMove, onAnimationComplete]);

  useFrame((_, delta) => {
    const animation = animationRef.current;
    if (!animation) {
      return;
    }

    animation.elapsedMs += delta * 1000;
    const nextProgress = Math.min(animation.elapsedMs / ANIMATION_DURATION_MS, 1);

    setProgress((currentProgress) =>
      Math.abs(currentProgress - nextProgress) > 0.001 ? nextProgress : currentProgress
    );

    if (nextProgress >= 1 && !animation.completed) {
      animation.completed = true;
      if (fallbackTimerRef.current) {
        clearTimeout(fallbackTimerRef.current);
        fallbackTimerRef.current = null;
      }
      setTimeout(onAnimationComplete, 0);
    }
  });

  const animationSpec = animationRef.current?.spec ?? null;
  const easedProgress = easeInOutQuad(progress);
  const animationAngle = animationSpec ? animationSpec.angle * easedProgress : 0;
  const animationAxis = animationSpec ? AXIS_VECTOR[animationSpec.axis] : null;

  return (
    <group scale={[CUBE_SCALE, CUBE_SCALE, CUBE_SCALE]}>
      {CUBIES.map((cubie) => {
        const colors = getCubieFaceColors(facelets, cubie);
        const basePosition = new THREE.Vector3(
          cubie.x * CUBIE_SPACING,
          cubie.y * CUBIE_SPACING,
          cubie.z * CUBIE_SPACING
        );
        const orientation = new THREE.Quaternion();

        if (animationSpec && animationAxis && isCubieInLayer(cubie, animationSpec)) {
          basePosition.applyAxisAngle(animationAxis, animationAngle);
          orientation.setFromAxisAngle(animationAxis, animationAngle);
        }

        return (
          <mesh
            key={`${cubie.x}${cubie.y}${cubie.z}`}
            position={[basePosition.x, basePosition.y, basePosition.z]}
            quaternion={[orientation.x, orientation.y, orientation.z, orientation.w]}>
            <boxGeometry args={[CUBIE_SIZE, CUBIE_SIZE, CUBIE_SIZE]} />
            <meshBasicMaterial attach="material-0" color={colors.right} toneMapped={false} />
            <meshBasicMaterial attach="material-1" color={colors.left} toneMapped={false} />
            <meshBasicMaterial attach="material-2" color={colors.top} toneMapped={false} />
            <meshBasicMaterial attach="material-3" color={colors.bottom} toneMapped={false} />
            <meshBasicMaterial attach="material-4" color={colors.front} toneMapped={false} />
            <meshBasicMaterial attach="material-5" color={colors.back} toneMapped={false} />
          </mesh>
        );
      })}
    </group>
  );
}

function isCubieInLayer(cubie: CubieCoordinate, move: RotationSpec): boolean {
  if (move.axis === 'x') {
    return cubie.x === move.layer;
  }
  if (move.axis === 'y') {
    return cubie.y === move.layer;
  }
  return cubie.z === move.layer;
}

function getCubieFaceColors(facelets: string, cubie: CubieCoordinate): CubieFaceColors {
  // Convert cubie coordinates into facelet indices for each visible face.
  const top = cubie.y === 1 ? colorForSticker(getFaceletAt(facelets, 'U', cubie.z + 1, cubie.x + 1)) : HIDDEN_STICKER_COLOR;
  const bottom =
    cubie.y === -1 ? colorForSticker(getFaceletAt(facelets, 'D', 1 - cubie.z, cubie.x + 1)) : HIDDEN_STICKER_COLOR;
  const front =
    cubie.z === 1 ? colorForSticker(getFaceletAt(facelets, 'F', 1 - cubie.y, cubie.x + 1)) : HIDDEN_STICKER_COLOR;
  const back =
    cubie.z === -1 ? colorForSticker(getFaceletAt(facelets, 'B', 1 - cubie.y, 1 - cubie.x)) : HIDDEN_STICKER_COLOR;
  const right =
    cubie.x === 1 ? colorForSticker(getFaceletAt(facelets, 'R', 1 - cubie.y, 1 - cubie.z)) : HIDDEN_STICKER_COLOR;
  const left =
    cubie.x === -1 ? colorForSticker(getFaceletAt(facelets, 'L', 1 - cubie.y, cubie.z + 1)) : HIDDEN_STICKER_COLOR;

  return { right, left, top, bottom, front, back };
}

function getFaceletAt(
  facelets: string,
  face: keyof typeof FACE_OFFSETS,
  row: number,
  col: number
): string | null {
  const offset = FACE_OFFSETS[face];
  const index = offset + row * 3 + col;
  return facelets[index] ?? null;
}

function colorForSticker(sticker: string | null): string {
  if (!sticker) {
    return HIDDEN_STICKER_COLOR;
  }
  return STICKER_COLORS[sticker as keyof typeof STICKER_COLORS] ?? HIDDEN_STICKER_COLOR;
}

function easeInOutQuad(value: number): number {
  if (value < 0.5) {
    return 2 * value * value;
  }
  return 1 - Math.pow(-2 * value + 2, 2) / 2;
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#1f2937',
    overflow: 'hidden',
    backgroundColor: '#03060d',
    alignSelf: 'center',
  },
  canvas: {
    flex: 1,
  },
  gestureOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'transparent',
  },
});
