import React, { useRef, useState } from 'react';
import { CameraView, useCameraPermissions, type BarcodeScanningResult } from 'expo-camera';
import { Pressable, StyleSheet, Text, View } from 'react-native';

type ScannerScreenProps = { onBack: () => void };

export default function ScannerScreen({ onBack }: ScannerScreenProps) {
  const [permission, requestPermission] = useCameraPermissions();
  const [result, setResult] = useState<BarcodeScanningResult | null>(null);
  const hasScanned = useRef(false);

  const handleScan = (scan: BarcodeScanningResult) => {
    if (hasScanned.current) return;
    hasScanned.current = true;
    setResult(scan);
  };

  const scanAgain = () => {
    hasScanned.current = false;
    setResult(null);
  };

  return (
    <View style={styles.page}>
      <View style={styles.header}>
        <Pressable accessibilityRole="button" onPress={onBack} style={styles.backButton}>
          <Text style={styles.backText}>‹ Back</Text>
        </Pressable>
        <Text style={styles.title}>Scan a code</Text>
        <Text style={styles.subtitle}>Scan a QR code or barcode with your camera.</Text>
      </View>

      {!permission ? (
        <Text style={styles.info}>Checking camera permission…</Text>
      ) : !permission.granted ? (
        <View style={styles.permissionCard}>
          <Text style={styles.info}>Camera access is needed to scan codes.</Text>
          <Pressable accessibilityRole="button" onPress={requestPermission} style={styles.primaryButton}>
            <Text style={styles.primaryButtonText}>Allow camera</Text>
          </Pressable>
        </View>
      ) : result ? (
        <View style={styles.resultCard}>
          <Text style={styles.resultTitle}>Code scanned</Text>
          <Text style={styles.resultType}>Type: {result.type}</Text>
          <Text selectable style={styles.resultData}>{result.data}</Text>
          <Pressable accessibilityRole="button" onPress={scanAgain} style={styles.primaryButton}>
            <Text style={styles.primaryButtonText}>Scan another code</Text>
          </Pressable>
        </View>
      ) : (
        <View style={styles.cameraFrame}>
          <CameraView
            style={StyleSheet.absoluteFill}
            facing="back"
            barcodeScannerSettings={{ barcodeTypes: ['qr', 'ean13', 'ean8', 'code128', 'code39', 'upc_a', 'upc_e', 'pdf417'] }}
            onBarcodeScanned={handleScan}
          />
          <View pointerEvents="none" style={styles.scanWindow} />
          <Text style={styles.cameraHint}>Hold the code inside the frame</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#F6F7FF', padding: 20, paddingTop: 38 },
  header: { marginBottom: 24 },
  backButton: { alignSelf: 'flex-start', paddingVertical: 8, paddingRight: 12, marginBottom: 12 },
  backText: { color: '#4F63D9', fontSize: 15, fontWeight: '700' },
  title: { color: '#10203F', fontSize: 27, fontWeight: '800' },
  subtitle: { marginTop: 6, color: '#68758D', fontSize: 14, lineHeight: 20 },
  permissionCard: { alignItems: 'center', gap: 14, padding: 22, borderRadius: 14, backgroundColor: '#FFFFFF' },
  info: { color: '#52617A', fontSize: 15, textAlign: 'center' },
  primaryButton: { alignItems: 'center', justifyContent: 'center', minHeight: 46, paddingHorizontal: 20, borderRadius: 10, backgroundColor: '#4F63D9' },
  primaryButtonText: { color: '#FFFFFF', fontSize: 14, fontWeight: '800' },
  cameraFrame: { flex: 1, minHeight: 350, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', borderRadius: 18, backgroundColor: '#111827' },
  scanWindow: { width: 240, height: 240, borderWidth: 3, borderColor: '#FFFFFF', borderRadius: 20, backgroundColor: 'transparent' },
  cameraHint: { position: 'absolute', bottom: 22, color: '#FFFFFF', fontSize: 14, fontWeight: '700', textAlign: 'center' },
  resultCard: { gap: 12, padding: 20, borderRadius: 14, backgroundColor: '#FFFFFF' },
  resultTitle: { color: '#10203F', fontSize: 20, fontWeight: '800' },
  resultType: { color: '#68758D', fontSize: 13 },
  resultData: { padding: 12, borderRadius: 8, backgroundColor: '#F1F4FA', color: '#10203F', fontSize: 15 },
});
