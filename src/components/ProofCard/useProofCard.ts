import { Alert } from 'react-native';
import { RefObject, useRef, useState } from 'react';
import * as Clipboard from 'expo-clipboard';
import * as ImagePicker from 'expo-image-picker';
import * as MediaLibrary from 'expo-media-library';
import * as Sharing from 'expo-sharing';
import { captureRef } from 'react-native-view-shot';

const SHARE_CAPTION =
  'Właśnie skończyłem aktywność w Spontan! 🎲 Wylosuj swój następny krok → pobierz aplikację';

export function useProofCard(initialPhoto?: string) {
  const [userPhoto, setUserPhoto] = useState<string | undefined>(initialPhoto);
  const [isSharing, setIsSharing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const cardRef = useRef<import('react-native').View>(null);

  const takePhoto = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Brak uprawnień', 'Zezwól na dostęp do aparatu w ustawieniach.');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });
    if (!result.canceled) setUserPhoto(result.assets[0].uri);
  };

  const pickFromGallery = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });
    if (!result.canceled) setUserPhoto(result.assets[0].uri);
  };

  const shareCard = async () => {
    if (!cardRef.current) return;
    setIsSharing(true);
    try {
      const uri = await captureRef(cardRef, {
        format: 'png',
        quality: 1,
        result: 'tmpfile',
      });

      const { status } = await MediaLibrary.requestPermissionsAsync();
      if (status === 'granted') {
        await MediaLibrary.saveToLibraryAsync(uri);
      }

      await Clipboard.setStringAsync(SHARE_CAPTION);

      Alert.alert(
        '📋 Podpis skopiowany!',
        'Tekst podpisu jest już w schowku — wklej go po udostępnieniu zdjęcia.',
        [
          {
            text: 'Udostępnij zdjęcie →',
            onPress: async () => {
              const canShare = await Sharing.isAvailableAsync();
              if (canShare) {
                await Sharing.shareAsync(uri, {
                  mimeType: 'image/png',
                  dialogTitle: 'Udostępnij swoją aktywność',
                });
              }
            },
          },
          { text: 'Anuluj', style: 'cancel' },
        ]
      );
    } catch {
      Alert.alert('Błąd', 'Nie udało się udostępnić karty. Spróbuj ponownie.');
    } finally {
      setIsSharing(false);
    }
  };

  const saveCard = async () => {
    if (!cardRef.current) return;
    setIsSaving(true);
    try {
      const uri = await captureRef(cardRef, {
        format: 'png',
        quality: 1,
        result: 'tmpfile',
      });
      const { status } = await MediaLibrary.requestPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Brak dostępu', 'Zezwól na dostęp do galerii w ustawieniach.');
        return;
      }
      await MediaLibrary.saveToLibraryAsync(uri);
      Alert.alert('Zapisano! 💾', 'Karta została zapisana w galerii.');
    } catch {
      Alert.alert('Błąd', 'Nie udało się zapisać karty.');
    } finally {
      setIsSaving(false);
    }
  };

  const reset = () => setUserPhoto(initialPhoto);

  return {
    cardRef,
    userPhoto,
    isSharing,
    isSaving,
    takePhoto,
    pickFromGallery,
    shareCard,
    saveCard,
    reset,
  };
}
