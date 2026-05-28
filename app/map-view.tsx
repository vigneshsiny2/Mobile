import { Image } from 'expo-image';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { Palette } from '@/constants/theme';
import * as SecureStore from 'expo-secure-store';
import { getStudentsForMap, initStudentDb, type StudentMapItem } from '@/lib/student-db';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';

const defaultRegion = {
  latitude: 20.5937,
  longitude: 78.9629,
  latitudeDelta: 10,
  longitudeDelta: 10,
};

export default function MapViewScreen() {
  const mapRef = useRef<MapView | null>(null);
  const [busy, setBusy] = useState(true);
  const [students, setStudents] = useState<StudentMapItem[]>([]);

  const load = useCallback(async () => {
    try {
      setBusy(true);
      await initStudentDb();
      const cur = await SecureStore.getItemAsync('currentUser');
      const userId = cur ? (JSON.parse(cur).id as number | undefined) : undefined;
      const data = await getStudentsForMap(userId);
      setStudents(data);

      if (data.length > 0) {
        setTimeout(() => {
          mapRef.current?.fitToCoordinates(
            data.map((s) => ({ latitude: s.latitude, longitude: s.longitude })),
            {
              edgePadding: { top: 90, right: 50, bottom: 80, left: 50 },
              animated: true,
            }
          );
        }, 150);
      }
    } finally {
      setBusy(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} hitSlop={10}>
         <Ionicons name="arrow-back-outline" size={24} color={Palette.white} />
        </Pressable>
        <Text style={styles.headerTitle}>Map View</Text>
        <View style={styles.headerSpacer} />
      </View>

      <MapView
        provider={PROVIDER_GOOGLE}
        ref={mapRef}
        style={styles.map}
        initialRegion={defaultRegion}
      >

        {students.map((student) => (
          <Marker
            key={student.id}
            coordinate={{ latitude: student.latitude, longitude: student.longitude }}
            title={student.name}
            anchor={{ x: 0.5, y: 1 }}>
            <View style={styles.markerWrap}>
              <View style={styles.markerCircle}>
                <Image source={{ uri: student.photoUri }} style={styles.markerImage} contentFit="cover" />
              </View>
             
            </View>
         
          </Marker>
        ))}
      </MapView>

      {busy ? (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator color={Palette.teal} size="large" />
        </View>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#dfe4e6',
  },
  header: {
    backgroundColor: Palette.teal,
    minHeight: 44,
    paddingHorizontal: 12,
    paddingTop: 4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backArrow: {
    color: Palette.white,
    fontSize: 20,
    fontWeight: '700',
    width: 24,
  },
  headerTitle: {
    color: Palette.white,
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: 0,
  },
  headerSpacer: {
    width: 24,
  },
  map: {
    flex: 1,
  },
  markerWrap: {
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'visible',
  },
  markerCircle: {
    width: 30,
    height: 30,
    borderRadius: 18,
    backgroundColor: '#ffffff',
    borderWidth: 1.5,
    borderColor: '#69b7c3',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  markerImage: {
    width: 25,
    height: 25,
    borderRadius: 15,
  },
  markerTail: {
    marginTop: -2,
    width: 0,
    height: 0,
    borderLeftWidth: 6,
    borderRightWidth: 6,
    borderTopWidth: 10,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: '#69b7c3',
  },
  calloutBubble: {
    backgroundColor: '#95d6de',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#6fb8c4',
  },
  calloutText: {
    color: '#06262b',
    fontSize: 11,
    fontWeight: '700',
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255,255,255,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
}); 


// import { Image } from 'expo-image';
// import { router, useFocusEffect } from 'expo-router';
// import { useCallback, useRef, useState } from 'react';
// import { AppleMaps, GoogleMaps } from 'expo-maps';
// import { ActivityIndicator, Pressable, StyleSheet, Text, View, Platform } from 'react-native';

// import { Palette } from '@/constants/theme';
// import * as SecureStore from 'expo-secure-store';
// import { getStudentsForMap, initStudentDb, type StudentMapItem } from '@/lib/student-db';
// import { SafeAreaView } from 'react-native-safe-area-context';
// import Ionicons from '@expo/vector-icons/Ionicons';

// const defaultRegion = {
//   latitude: 20.5937,
//   longitude: 78.9629,
//   latitudeDelta: 10,
//   longitudeDelta: 10,
// };

// export default function MapViewScreen() {
//   const [busy, setBusy] = useState(true);
//   const [students, setStudents] = useState<StudentMapItem[]>([]);

//   const load = useCallback(async () => {
//     try {
//       setBusy(true);
//       await initStudentDb();
//       const cur = await SecureStore.getItemAsync('currentUser');
//       const userId = cur ? (JSON.parse(cur).id as number | undefined) : undefined;
//       const data = await getStudentsForMap(userId);
//       setStudents(data);
//     } finally {
//       setBusy(false);
//     }
//   }, []);

//   useFocusEffect(
//     useCallback(() => {
//       load();
//     }, [load])
//   );

//   const markers = students.map((student) => ({
//     id: String(student.id),
//     coordinates: { latitude: student.latitude, longitude: student.longitude },
//   }));

//   const MapComponent = Platform.OS === 'ios' ? AppleMaps : GoogleMaps;

//   return (
//     <SafeAreaView style={styles.screen}>
//       <View style={styles.header}>
//         <Pressable onPress={() => router.back()} hitSlop={10}>
//           <Ionicons name="arrow-back-outline" size={24} color={Palette.white} />
//         </Pressable>
//         <Text style={styles.headerTitle}>Map View</Text>
//         <View style={styles.headerSpacer} />
//       </View>

//       <MapComponent
//         style={styles.map}
//         cameraPosition={{
//           coordinates: {
//             latitude: defaultRegion.latitude,
//             longitude: defaultRegion.longitude,
//           },
//           zoom: 5,
//         }}
//         markers={markers.map((m) => ({
//           id: m.id,
//           coordinates: m.coordinates,
//         }))}
//         renderMarker={(marker) => {
//           const student = students.find((s) => String(s.id) === marker.id);
//           if (!student) return null;
//           return (
//             <View style={styles.markerCircle}>
//               <Image
//                 source={{ uri: student.photoUri }}
//                 style={styles.markerImage}
//                 contentFit="cover"
//               />
//             </View>
//           );
//         }}
//       />

//       {busy && (
//         <View style={styles.loadingOverlay}>
//           <ActivityIndicator color={Palette.teal} size="large" />
//         </View>
//       )}
//     </SafeAreaView>
//   );
// }

// const styles = StyleSheet.create({
//   screen: {
//     flex: 1,
//     backgroundColor: '#dfe4e6',
//   },
//   header: {
//     backgroundColor: Palette.teal,
//     minHeight: 44,
//     paddingHorizontal: 12,
//     paddingTop: 4,
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'space-between',
//   },
//   headerTitle: {
//     color: Palette.white,
//     fontSize: 20,
//     fontWeight: '700',
//   },
//   headerSpacer: {
//     width: 24,
//   },
//   map: {
//     flex: 1,
//   },
//   markerCircle: {
//     width: 36,
//     height: 36,
//     borderRadius: 18,
//     borderWidth: 2,
//     borderColor: Palette.teal,
//     overflow: 'hidden',
//   },
//   markerImage: {
//     width: 36,
//     height: 36,
//   },
//   loadingOverlay: {
//     ...StyleSheet.absoluteFillObject,
//     backgroundColor: 'rgba(255,255,255,0.35)',
//     alignItems: 'center',
//     justifyContent: 'center',
//   },
// });