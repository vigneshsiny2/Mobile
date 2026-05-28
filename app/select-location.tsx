import * as Location from 'expo-location';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import MapView, { PROVIDER_GOOGLE, type Region } from 'react-native-maps';
import { ActivityIndicator, Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import AntDesign from '@expo/vector-icons/AntDesign';
import FontAwesome5 from '@expo/vector-icons/FontAwesome5';

import { Palette } from '@/constants/theme';
import { setPendingLocation } from '@/lib/location-selection';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';

export default function SelectLocationScreen() {
  const mapRef = useRef<MapView | null>(null);
  const params = useLocalSearchParams<{ latitude?: string; longitude?: string }>();
  const initialLat = Number(params.latitude);
  const initialLng = Number(params.longitude);

  const [busy, setBusy] = useState(false);
  const [searchBusy, setSearchBusy] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [selectedCoords, setSelectedCoords] = useState<{ latitude: number; longitude: number } | null>(
    Number.isFinite(initialLat) && Number.isFinite(initialLng)
      ? { latitude: initialLat, longitude: initialLng }
      : null
  );
  const [selectedLabel, setSelectedLabel] = useState('');
  const [mapRegion, setMapRegion] = useState({
    latitude: Number.isFinite(initialLat) ? initialLat : 20.5937,
    longitude: Number.isFinite(initialLng) ? initialLng : 78.9629,
    latitudeDelta: 0.02,
    longitudeDelta: 0.02,
  });

  const setLocationByCoords = async (latitude: number, longitude: number) => {
    setSelectedCoords({ latitude, longitude });

    try {
      const geo = await Location.reverseGeocodeAsync({ latitude, longitude });
      const first = geo[0];
      const label = first
        ? [first.name, first.street, first.city, first.region].filter(Boolean).join(', ')
        : `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;
      setSelectedLabel(label);
    } catch {
      setSelectedLabel(`${latitude.toFixed(5)}, ${longitude.toFixed(5)}`);
    }
  };

  const goToCurrentLocation = async () => {
    try {
      setBusy(true);
      const permission = await Location.requestForegroundPermissionsAsync();
      if (!permission.granted) {
        Alert.alert('Permission Needed', 'Location permission is required to detect current location.');
        return;
      }

      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      const { latitude, longitude } = position.coords;

      mapRef.current?.animateToRegion(
        {
          latitude,
          longitude,
          latitudeDelta: 0.02,
          longitudeDelta: 0.02,
        },
        500
      );

      await setLocationByCoords(latitude, longitude);
    } catch {
      Alert.alert('Location Error', 'Unable to detect current location.');
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    goToCurrentLocation();
  }, []);

  const searchLocation = async () => {
    const query = searchText.trim();
    if (!query) {
      Alert.alert('Search Location', 'Please type a place to search.');
      return;
    }

    try {
      setSearchBusy(true);
      const result = await Location.geocodeAsync(query);
      const first = result[0];
      if (!first) {
        Alert.alert('Not Found', 'No location found for your search.');
        return;
      }

      const { latitude, longitude } = first;
      mapRef.current?.animateToRegion(
        {
          latitude,
          longitude,
          latitudeDelta: 0.02,
          longitudeDelta: 0.02,
        },
        500
      );
      await setLocationByCoords(latitude, longitude);
    } catch {
      Alert.alert('Search Error', 'Unable to search this location right now.');
    } finally {
      setSearchBusy(false);
    }
  };

  const saveLocation = () => {
    if (!selectedCoords) {
      Alert.alert('Select Location', 'Please move the map to set a location.');
      return;
    }

    const label = selectedLabel || `${selectedCoords.latitude.toFixed(5)}, ${selectedCoords.longitude.toFixed(5)}`;

    setPendingLocation({
      latitude: selectedCoords.latitude,
      longitude: selectedCoords.longitude,
      label,
    });
    router.back();
  };

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} hitSlop={10}>
          <Ionicons name="arrow-back-outline" size={24} color={Palette.white} />
        </Pressable>
        <Text style={styles.headerTitle}>Add Location</Text>
        <Pressable onPress={() => router.back()} hitSlop={10}>
          <Text style={styles.headerIcon}>X</Text>
        </Pressable>
      </View>

      <View style={styles.mapContainer}>
        <MapView
          provider={PROVIDER_GOOGLE}
          ref={mapRef}
          style={styles.map}
          initialRegion={mapRegion}
          showsUserLocation
          onRegionChangeComplete={(region: Region) => {
            setLocationByCoords(region.latitude, region.longitude);
          }}
        />

        <View pointerEvents="none" style={styles.centerPinWrap}>
          <View style={styles.centerPinCircle} />
          <View style={styles.centerPinTail} />
        </View>
      </View>

      <View style={styles.searchWrap}>
        <Text style={styles.searchLeftIcon}>=</Text>
        <TextInput
          value={searchText}
          onChangeText={setSearchText}
          placeholder="Try gas stations, ATMs"
          placeholderTextColor="#9aaeb3"
          style={styles.searchInput}
          returnKeyType="search"
          onSubmitEditing={searchLocation}
        />
        <Pressable onPress={searchLocation} hitSlop={8}>
          {searchBusy ? (
            <ActivityIndicator size="small" color="#6d7f83" />
          ) : (
            <AntDesign name="search" size={16} color="#6d7f83" style={styles.searchRightIcon} />
          )}
        </Pressable>
      </View>

      <View style={styles.rightActions}>
        <Pressable style={styles.currentLocationButton} onPress={goToCurrentLocation}>
          <AntDesign name="aim" size={18} color="#2f7f84" />
        </Pressable>
        <Pressable style={styles.secondaryAction}>
          <FontAwesome5 name="directions" size={18} color={Palette.white} />
        </Pressable>
      </View>

      <View style={styles.footer}>
        <Text style={styles.locationText} numberOfLines={2}>
          {selectedLabel || 'Move map to choose location'}
        </Text>
        <Pressable style={styles.addButton} onPress={saveLocation}>
          {busy ? <ActivityIndicator color={Palette.white} /> : <Text style={styles.addText}>ADD</Text>}
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Palette.white,
  },
  header: {
    minHeight: 48,
    backgroundColor: Palette.teal,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerTitle: {
    color: Palette.white,
    fontSize: 26,
    fontWeight: '700',
  },
  headerIcon: {
    color: Palette.white,
    fontSize: 20,
    fontWeight: '700',
    width: 22,
    textAlign: 'center',
  },
  mapContainer: {
    flex: 1,
    position: 'relative',
  },
  map: {
    flex: 1,
  },
  searchWrap: {
    position: 'absolute',
    top: 120,
    left: 12,
    right: 12,
    height: 44,
    borderRadius: 4,
    backgroundColor: Palette.white,
    borderWidth: 1,
    borderColor: '#dfdfdf',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
  },
  searchLeftIcon: {
    color: '#6d7f83',
    fontSize: 18,
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    color: '#49656b',
    fontSize: 14,
  },
  searchRightIcon: {
    color: '#6d7f83',
    fontSize: 16,
    marginLeft: 8,
  },
  rightActions: {
    position: 'absolute',
    right: 14,
    bottom: 128,
    gap: 10,
    alignItems: 'center',
  },
  centerPinWrap: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    marginLeft: -12,
    marginTop: -24,
    alignItems: 'center',
  },
  centerPinCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#69b7c3',
    backgroundColor: Palette.white,
  },
  centerPinTail: {
    marginTop: -1,
    width: 0,
    height: 0,
    borderLeftWidth: 5,
    borderRightWidth: 5,
    borderTopWidth: 8,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: '#69b7c3',
  },
  currentLocationButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Palette.white,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#d2dfe2',
  },
  secondaryAction: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: '#3f8cff',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#3f8cff',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  footer: {
    position: 'absolute',
    left: 14,
    right: 14,
    bottom: 16,
    gap: 8,
  },
  locationText: {
    color: '#2f4f55',
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '600',
    backgroundColor: 'rgba(255,255,255,0.92)',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 6,
  },
  addButton: {
    backgroundColor: Palette.teal,
    minHeight: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addText: {
    color: Palette.white,
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
});
