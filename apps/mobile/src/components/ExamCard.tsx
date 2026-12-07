import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';

type ExamCardProps = {
  title: string;
  subtitle: string;
  icon: string;
  color: string;
  backgroundColor?: string;
  onPress?: () => void;
};

export default function ExamCard({
  title,
  subtitle,
  icon,
  color,
  backgroundColor,
  onPress,
}: ExamCardProps) {
  return (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.8}
      onPress={onPress}
    >
      <View
        style={[
          styles.iconContainer,
          { backgroundColor: color },
        ]}
      >
        <Text style={styles.icon}>{icon}</Text>
      </View>

      <Text style={styles.title}>{title}</Text>

      <Text style={styles.subtitle}>{subtitle}</Text>

      <View
        style={[
          styles.button,
          { backgroundColor: backgroundColor ?? `${color}20` },
        ]}
      >
        <Text style={[styles.buttonText, { color }]}>
          Get Started →
        </Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '48%',
    minHeight: 175,
    padding: 14,
    marginBottom: 14,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E9EDFA',
    elevation: 3,
  },
  iconContainer: {
    width: 46,
    height: 46,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  icon: {
    color: '#FFFFFF',
    fontSize: 23,
  },
  title: {
    color: '#10203F',
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 6,
  },
  subtitle: {
    color: '#687995',
    fontSize: 11,
    marginBottom: 12,
  },
  button: {
    alignSelf: 'flex-start',
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 12,
  },
  buttonText: {
    fontSize: 10,
    fontWeight: '700',
  },
});
