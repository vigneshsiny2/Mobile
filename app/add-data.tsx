import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
  TouchableWithoutFeedback,
} from 'react-native';

import { Palette } from '@/constants/theme';
import * as SecureStore from 'expo-secure-store';
import { consumePendingLocation } from '@/lib/location-selection';
import { initStudentDb, insertStudent } from '@/lib/student-db';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import Ionicons from '@expo/vector-icons/Ionicons';
import { SafeAreaView } from 'react-native-safe-area-context';

type Gender = 'Male' | 'Female';

type FormData = {
  name: string;
  className: string;
  section: string;
  schoolName: string;
  gender: Gender;
  dob: string;
  bloodGroup: string;
  fatherName: string;
  motherName: string;
  parentContact: string;
  address1: string;
  address2: string;
  city: string;
  state: string;
  zip: string;
  emergencyContact: string;
};

const initialForm: FormData = {
  name: '',
  className: '',
  section: '',
  schoolName: '',
  gender: 'Male',
  dob: '',
  bloodGroup: '',
  fatherName: '',
  motherName: '',
  parentContact: '',
  address1: '',
  address2: '',
  city: '',
  state: '',
  zip: '',
  emergencyContact: '',
};

const defaultMapRegion = {
  latitude: 20.5937,
  longitude: 78.9629,
  latitudeDelta: 10,
  longitudeDelta: 10,
};

export default function AddDataScreen() {
  const [form, setForm] = useState<FormData>(initialForm);
  const [photoUri, setPhotoUri] = useState('');
  const [locationCoords, setLocationCoords] = useState<{ latitude: number; longitude: number } | null>(null);
  const [locationLabel, setLocationLabel] = useState('');
  const [busy, setBusy] = useState(false);
  const [mapRegion, setMapRegion] = useState(defaultMapRegion);

  useEffect(() => {
    initStudentDb().catch(() => {
      Alert.alert('Database Error', 'Unable to initialize local database.');
    });
  }, []);

  useFocusEffect(
    useCallback(() => {
      const selected = consumePendingLocation();
      if (!selected) return;

      setLocationCoords({ latitude: selected.latitude, longitude: selected.longitude });
      setMapRegion((prev) => ({
        ...prev,
        latitude: selected.latitude,
        longitude: selected.longitude,
        latitudeDelta: 0.02,
        longitudeDelta: 0.02,
      }));
      setLocationLabel(selected.label);
    }, [])
  );

  const setField = (key: keyof FormData, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const pickPhotoFromCamera = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permission Needed', 'Camera access is required to capture photo.');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      quality: 0.7,
      aspect: [1, 1],
    });

    if (!result.canceled && result.assets[0]?.uri) {
      setPhotoUri(result.assets[0].uri);
    }
  };

  const choosePhoto = () => {
    pickPhotoFromCamera();
  };

  const submit = async () => {
    if (!form.name.trim()) {
      Alert.alert('Validation', 'Name is mandatory.');
      return;
    }
    if (!photoUri) {
      Alert.alert('Validation', 'Photo is mandatory.');
      return;
    }
    if (!locationCoords || !locationLabel) {
      Alert.alert('Validation', 'Photo location is mandatory.');
      return;
    }

    try {
      setBusy(true);
      const cur = await SecureStore.getItemAsync('currentUser');
      const userId = cur ? (JSON.parse(cur).id as number | undefined) : undefined;

      await insertStudent({
        name: form.name.trim(),
        className: form.className.trim(),
        section: form.section.trim(),
        schoolName: form.schoolName.trim(),
        gender: form.gender,
        dob: form.dob.trim(),
        bloodGroup: form.bloodGroup.trim(),
        fatherName: form.fatherName.trim(),
        motherName: form.motherName.trim(),
        parentContact: form.parentContact.trim(),
        address1: form.address1.trim(),
        address2: form.address2.trim(),
        city: form.city.trim(),
        state: form.state.trim(),
        zip: form.zip.trim(),
        emergencyContact: form.emergencyContact.trim(),
        photoUri,
        latitude: locationCoords.latitude,
        longitude: locationCoords.longitude,
        locationLabel,
      }, userId);

      Alert.alert('Success', 'Student data saved locally.');
      setForm(initialForm);
      setPhotoUri('');
      setLocationCoords(null);
      setLocationLabel('');
      setMapRegion(defaultMapRegion);
      router.replace('/add-data');
    } catch {
      Alert.alert('Save Error', 'Unable to store data in local SQLite.');
    } finally {
      setBusy(false);
    }
  };

  const renderInput = (label: string, value: string, onChangeText: (v: string) => void) => (
    <View style={styles.fieldWrap}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput value={value} onChangeText={onChangeText} style={styles.input} placeholderTextColor="#76aab2" />
    </View>
  );

  return (
    <SafeAreaView style={styles.screen}>
      <KeyboardAvoidingView
        behavior={Platform.select({ ios: 'padding', default: 'height' })}
        style={{ flex: 1 }}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 80 : 0}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <View style={{ flex: 1 }}>
            <View style={styles.header}>
              <Pressable onPress={() => router.back()}>
                <Ionicons name="arrow-back-outline" size={24} color={Palette.white} />
              </Pressable>
              <Text style={styles.headerTitle}>Add Data</Text>
              <View style={styles.headerSpacer} />
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
              <Pressable style={styles.photoHolder} onPress={choosePhoto}>
                {photoUri ? (
                  <Image source={{ uri: photoUri }} style={styles.photo} contentFit="cover" />
                ) : (
                  <Image source={require('@/assets/design/home/Group 1379.png')} style={styles.photoIcon} />
                )}
                <View style={styles.cameraDot}>
                  <MaterialIcons name="photo-camera" size={14} color={Palette.white} />
                </View>
              </Pressable>

              {renderInput('Name *', form.name, (v) => setField('name', v))}

              <View style={styles.row}>
                <View style={styles.half}>{renderInput('Class', form.className, (v) => setField('className', v))}</View>
                <View style={styles.half}>{renderInput('Section', form.section, (v) => setField('section', v))}</View>
              </View>

              {renderInput('School name', form.schoolName, (v) => setField('schoolName', v))}

              <View style={styles.genderRow}>
                <Text style={styles.genderLabel}>Gender :</Text>
                <Pressable style={styles.genderOption} onPress={() => setField('gender', 'Male')}>
                  <View style={[styles.radio, form.gender === 'Male' && styles.radioActive]} />
                  <Text style={styles.genderText}>Male</Text>
                </Pressable>
                <Pressable style={styles.genderOption} onPress={() => setField('gender', 'Female')}>
                  <View style={[styles.radio, form.gender === 'Female' && styles.radioActive]} />
                  <Text style={styles.genderText}>Female</Text>
                </Pressable>
              </View>

              {renderInput('DOB', form.dob, (v) => setField('dob', v))}
              {renderInput('Blood Group', form.bloodGroup, (v) => setField('bloodGroup', v))}
              {renderInput("Father's name", form.fatherName, (v) => setField('fatherName', v))}
              {renderInput("Mother's name", form.motherName, (v) => setField('motherName', v))}
              {renderInput("Parent's contact no", form.parentContact, (v) => setField('parentContact', v))}
              {renderInput('Address 1', form.address1, (v) => setField('address1', v))}
              {renderInput('Address 2', form.address2, (v) => setField('address2', v))}
              {renderInput('City', form.city, (v) => setField('city', v))}
              {renderInput('State', form.state, (v) => setField('state', v))}
              {renderInput('Zip', form.zip, (v) => setField('zip', v))}
              {renderInput('Emergency contact no.', form.emergencyContact, (v) => setField('emergencyContact', v))}

              <Text style={styles.fieldLabel}>Add Location</Text>
              <Pressable
                style={styles.locationPickerCard}
                onPress={() =>
                  router.push({
                    pathname: '/select-location',
                    params: {
                      latitude: String(locationCoords?.latitude ?? mapRegion.latitude),
                      longitude: String(locationCoords?.longitude ?? mapRegion.longitude),
                    },
                  })
                }
              >
                <View style={styles.locationPickerLeft}>
                  <MaterialIcons name="add-location-alt" size={24} color="#07575b" />
                  <Text style={styles.locationPickerText}>
                    {locationLabel || 'Click here to add the location'}
                  </Text>
                </View>
                <View style={styles.locationPickerActionDot} />
              </Pressable>

              <Pressable style={styles.submitButton} onPress={submit} disabled={busy}>
                {busy ? <ActivityIndicator color={Palette.white} /> : <Text style={styles.submitText}>SUBMIT</Text>}
              </Pressable>
            </ScrollView>
          </View>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#dfe0e2',
  },
  header: {
    backgroundColor: Palette.teal,
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
  },
  backArrow: {
    color: Palette.white,
    fontSize: 22,
    fontWeight: '700',
    width: 28,
  },
  headerTitle: {
    color: Palette.white,
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: 0,
  },
  headerSpacer: {
    width: 28,
  },
  scrollContent: {
    padding: 12,
    paddingBottom: 18,
  },
  photoHolder: {
    position: 'relative',
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#bdd5db',
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 10,
    overflow: 'hidden',
  },
  photo: {
    width: '100%',
    height: '100%',
  },
  photoIcon: {
    width: '100%',
    height: '100%',
    opacity: 0.8,
  },
  cameraDot: {
    position: 'absolute',
    right: 8,
    bottom: 8,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: Palette.teal,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 20,
    elevation: 8,
  },
  cameraPlus: {
    color: Palette.white,
    fontSize: 14,
    marginTop: -2,
  },
  fieldWrap: {
    marginBottom: 10,
  },
  fieldLabel: {
    color: '#6ea9b3',
    fontSize: 11,
    fontWeight: '700',
    marginBottom: 4,
    marginLeft: 4,
  },
  input: {
    borderWidth: 2,
    borderColor: '#a4c9d1',
    borderRadius: 4,
    paddingHorizontal: 10,
    minHeight: 42,
    color: Palette.ink,
    fontSize: 13,
    letterSpacing: 0,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  half: {
    flex: 1,
  },
  genderRow: {
    marginVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  genderLabel: {
    color: '#6ea9b3',
    fontSize: 12,
    fontWeight: '700',
  },
  genderOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  radio: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: Palette.teal,
  },
  radioActive: {
    borderWidth: 5,
    borderColor: Palette.teal,
  },
  genderText: {
    color: Palette.ink,
    fontSize: 12,
    fontWeight: '600',
  },
  locationPickerCard: {
    borderWidth: 2,
    borderColor: '#a4c9d1',
    borderRadius: 4,
    minHeight: 54,
    marginBottom: 18,
    padding: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#e9eaeb',
  },
  locationPickerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  locationIcon: {
    width: 20,
    height: 20,
  },
  locationPickerText: {
    color: '#b7d8de',
    fontSize: 14,
    fontWeight: '600',
    flex: 1,
  },
  locationPickerActionDot: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: Palette.teal,
  },
  submitButton: {
    backgroundColor: Palette.teal,
    minHeight: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  submitText: {
    color: Palette.white,
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 0,
  },
});
