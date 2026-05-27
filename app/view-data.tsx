import { Image } from 'expo-image';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import Ionicons from '@expo/vector-icons/Ionicons';

import { Palette } from '@/constants/theme';
import * as SecureStore from 'expo-secure-store';
import { getStudents, initStudentDb, type StudentListItem } from '@/lib/student-db';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function ViewDataScreen() {
  const [busy, setBusy] = useState(true);
  const [students, setStudents] = useState<StudentListItem[]>([]);

  const loadStudents = useCallback(async () => {
    try {
      setBusy(true);
      await initStudentDb();
      const cur = await SecureStore.getItemAsync('currentUser');
      const userId = cur ? (JSON.parse(cur).id as number | undefined) : undefined;
      const data = await getStudents(userId);
      setStudents(data);
    } finally {
      setBusy(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadStudents();
    }, [loadStudents])
  );

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} hitSlop={10}>
          <Ionicons name="arrow-back-outline" size={24} color={Palette.white} />
        </Pressable>
        <Text style={styles.headerTitle}>View Data</Text>
        <View style={styles.headerSpacer} />
      </View>

      {busy ? (
        <View style={styles.loadingWrap}>
          <ActivityIndicator color={Palette.teal} size="large" />
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.listContent}>
          {students.length === 0 ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyText}>No student data found.</Text>
            </View>
          ) : (
            students.map((student) => (
              <Pressable key={student.id} style={styles.itemCard} onPress={() => router.push('/map-view')}>
                <View style={styles.leftGroup}>
                  <Image source={{ uri: student.photoUri }} style={styles.avatar} contentFit="cover" />
                  <View>
                    <Text style={styles.nameText}>{student.name || '-'}</Text>
                    <Text style={styles.metaText}>
                      {`${student.className || '-'} Std - ${student.section || '-'} / ${student.schoolName || '-'}`}
                    </Text>
                  </View>
                </View>

                <View style={styles.arrowButton}>
                  <MaterialIcons name="arrow-forward" size={20} color={Palette.white} />
                </View>
              </Pressable>
            ))
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#e6e8e9',
  },
  header: {
    backgroundColor: Palette.teal,
    minHeight: 50,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
  },
  backArrow: {
    color: Palette.white,
    fontSize: 24,
    fontWeight: '700',
    width: 28,
  },
  headerTitle: {
    color: Palette.white,
    fontSize: 24,
    fontWeight: '700',
    letterSpacing: 0,
  },
  headerSpacer: {
    width: 28,
  },
  loadingWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listContent: {
    paddingHorizontal: 14,
    paddingTop: 10,
    paddingBottom: 20,
    gap: 8,
  },
  itemCard: {
    backgroundColor: '#d9e5ea',
    borderRadius: 6,
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  leftGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
    marginRight: 10,
  },
  avatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#c4d3d8',
  },
  nameText: {
    color: '#03191f',
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0,
    marginBottom: 2,
  },
  metaText: {
    color: '#5e9bad',
    fontSize: 11,
    fontWeight: '500',
    letterSpacing: 0,
  },
  arrowButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: Palette.teal,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyCard: {
    backgroundColor: '#d9e5ea',
    borderRadius: 6,
    minHeight: 80,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    color: '#5e9bad',
    fontSize: 16,
    fontWeight: '600',
  },
});
