import { useState, useCallback } from 'react';
import * as ImagePicker from 'expo-image-picker';
import { Alert } from 'react-native';
import { extractTextFromImage } from '../services/ocr';

export function useOCR() {
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const pickAndExtract = useCallback(async (): Promise<string | null> => {
    return new Promise((resolve) => {
      Alert.alert('Add Conversation', 'Choose how to capture the conversation', [
        {
          text: 'Take Photo',
          onPress: () => extractFromSource('camera').then(resolve),
        },
        {
          text: 'Choose from Library',
          onPress: () => extractFromSource('library').then(resolve),
        },
        { text: 'Cancel', style: 'cancel', onPress: () => resolve(null) },
      ]);
    });
  }, []);

  async function extractFromSource(source: 'camera' | 'library'): Promise<string | null> {
    setError(null);

    if (source === 'camera') {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        setError('Camera permission required');
        return null;
      }
    } else {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        setError('Photo library permission required');
        return null;
      }
    }

    const result = source === 'camera'
      ? await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 1 })
      : await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 1 });

    if (result.canceled || !result.assets?.[0]) {
      return null;
    }

    setProcessing(true);
    try {
      const text = await extractTextFromImage(result.assets[0].uri);
      if (!text) {
        setError('Could not extract text from image. Try pasting the conversation instead.');
        return null;
      }
      return text;
    } catch (e: any) {
      setError(e.message || 'OCR failed. Try pasting the conversation instead.');
      return null;
    } finally {
      setProcessing(false);
    }
  }

  return { pickAndExtract, processing, error };
}
