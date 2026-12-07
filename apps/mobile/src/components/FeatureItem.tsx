import React from 'react';
import {
  View,
  Text,
  StyleSheet,
} from 'react-native';

type FeatureItemProps = {
  icon: string;
  title: string;
  subtitle: string;
};

export default function FeatureItem({
  icon,
  title,
  subtitle,
}: FeatureItemProps) {
  return (
    <View style={styles.container}>
      <View style={styles.iconContainer}>
        <Text style={styles.icon}>{icon}</Text>
      </View>

      <View style={styles.textContainer}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 8,
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 11,
    backgroundColor: '#FFFFFF18',
    borderWidth: 1,
    borderColor: '#C4B5FD50',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  icon: {
    color: '#C4B5FD',
    fontSize: 20,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
    marginBottom: 4,
  },
  subtitle: {
    color: '#D3DCEF',
    fontSize: 9,
  },
});