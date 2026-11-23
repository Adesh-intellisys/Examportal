
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Platform,
  StatusBar,
} from 'react-native';

export default function App() {
  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.card}>
        <Text style={styles.logo}>ExamPrep</Text>

        <Text style={styles.heading}>
          Welcome to ExamPrep!
        </Text>

        <Text style={styles.description}>
          Your learning journey starts here.
        </Text>

        <View style={styles.info}>
          <Text style={styles.infoText}>
            Running on: {Platform.OS}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F7F4ED',
    padding: 20,
  },
  card: {
    width: '100%',
    maxWidth: 450,
    padding: 30,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    elevation: 5,
  },
  logo: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FF5A0A',
    marginBottom: 25,
  },
  heading: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#111313',
    textAlign: 'center',
    marginBottom: 12,
  },
  description: {
    fontSize: 16,
    color: '#555555',
    textAlign: 'center',
  },
  info: {
    marginTop: 25,
    padding: 12,
    backgroundColor: '#FFF0E8',
    borderRadius: 10,
  },
  infoText: {
    color: '#FF5A0A',
    fontWeight: '600',
  },
});
