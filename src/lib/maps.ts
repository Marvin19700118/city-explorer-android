import { Linking, Platform } from 'react-native';

type Coordinate = {
  lat: number;
  lng: number;
};

type DirectionsTarget = Coordinate & {
  label?: string;
  placeId?: string;
};

function appendPlaceId(url: string, placeId?: string): string {
  return placeId ? `${url}&destination_place_id=${encodeURIComponent(placeId)}` : url;
}

export async function openMapDirections(target: DirectionsTarget): Promise<void> {
  const destination = `${target.lat},${target.lng}`;
  const webUrl = appendPlaceId(
    `https://www.google.com/maps/dir/?api=1&destination=${destination}&travelmode=driving`,
    target.placeId
  );

  const nativeUrl = Platform.select({
    android: `google.navigation:q=${destination}&mode=d`,
    ios: `comgooglemaps://?daddr=${destination}&directionsmode=driving`,
    default: webUrl,
  });

  try {
    await Linking.openURL(nativeUrl ?? webUrl);
  } catch {
    await Linking.openURL(webUrl);
  }
}

export async function openMapSearch(query: string, fallback?: Coordinate): Promise<void> {
  const trimmedQuery = query.trim();
  const encodedQuery = encodeURIComponent(
    trimmedQuery || (fallback ? `${fallback.lat},${fallback.lng}` : '')
  );
  if (!encodedQuery) return;

  const webUrl = `https://maps.google.com/?q=${encodedQuery}`;
  const nativeUrl = Platform.select({
    android: `geo:0,0?q=${encodedQuery}`,
    default: webUrl,
  });

  try {
    await Linking.openURL(nativeUrl ?? webUrl);
  } catch {
    await Linking.openURL(webUrl);
  }
}
