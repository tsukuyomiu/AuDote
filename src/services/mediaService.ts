import * as ImagePicker from 'expo-image-picker';
import { API_URL } from './adoptionService';

export async function selectPhotos(multiple = false): Promise<string[]> {
  const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permission.granted) {
    throw new Error('Permita o acesso às fotos nas configurações do dispositivo.');
  }

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsMultipleSelection: multiple,
    quality: 0.7,
    base64: true,
    selectionLimit: multiple ? 5 : 1,
  });

  if (result.canceled) return [];

  const fotos: string[] = [];
  for (const asset of result.assets) {
    if (asset.base64) {
      const dataUrl = `data:image/jpeg;base64,${asset.base64}`;
      try {
        const res = await fetch(`${API_URL}/upload`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ dataUrl }),
        });
        const json = await res.json();
        fotos.push(json?.url || dataUrl);
      } catch {
        fotos.push(dataUrl);
      }
    } else {
      fotos.push(asset.uri);
    }
  }

  return fotos;
}
