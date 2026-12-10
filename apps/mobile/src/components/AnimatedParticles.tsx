import React, { useEffect, useRef } from 'react';
import {
  View,
  StyleSheet,
  Animated,
  Dimensions,
} from 'react-native';

const { width, height } = Dimensions.get('window');

const PARTICLE_COUNT = 25;

export default function AnimatedParticles() {
  const particles = useRef(
    Array.from({ length: PARTICLE_COUNT }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: Math.random() * 4 + 2,
      opacity: new Animated.Value(0.2),
      translateY: new Animated.Value(0),
    }))
  ).current;

  useEffect(() => {
    const animations = particles.map((particle) =>
      Animated.loop(
        Animated.parallel([
          Animated.sequence([
            Animated.timing(particle.opacity, {
              toValue: 0.9,
              duration: 1500 + Math.random() * 1500,
              useNativeDriver: true,
            }),
            Animated.timing(particle.opacity, {
              toValue: 0.2,
              duration: 1500 + Math.random() * 1500,
              useNativeDriver: true,
            }),
          ]),
          Animated.timing(particle.translateY, {
            toValue: -100,
            duration: 5000 + Math.random() * 3000,
            useNativeDriver: true,
          }),
        ])
      )
    );

    animations.forEach((animation) => animation.start());

    return () => {
      animations.forEach((animation) => animation.stop());
    };
  }, [particles]);

  return (
    <View style={styles.container} pointerEvents="none">
      {particles.map((particle, index) => (
        <Animated.View
          key={index}
          style={[
            styles.particle,
            {
              left: particle.x,
              top: particle.y,
              width: particle.size,
              height: particle.size,
              opacity: particle.opacity,
              transform: [
                { translateY: particle.translateY },
              ],
            },
          ]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFill,
    overflow: 'hidden',
  },
  particle: {
    position: 'absolute',
    borderRadius: 50,
    backgroundColor: '#A78BFA',
    shadowColor: '#8B5CF6',
    shadowOpacity: 0.9,
    shadowRadius: 8,
    elevation: 4,
  },
});