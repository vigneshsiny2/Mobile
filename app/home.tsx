import { Image } from 'expo-image';
import { Link, router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import * as SecureStore from 'expo-secure-store';

import { Palette } from '@/constants/theme';

export default function HomeScreen() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [username, setUsername] = useState('');

  useEffect(() => {
    SecureStore.getItemAsync('currentUser').then((v) => {
      if (v) {
        try {
          const u = JSON.parse(v);
          setUsername(u.username ?? '');
        } catch (e) {
          // ignore
        }
      }
    });
  }, []);

  async function handleLogout() {
    await SecureStore.deleteItemAsync('currentUser');
    router.replace('/signin');
  }
  return (
    <View style={styles.screen}>
      <View style={styles.topSection}>
        <View style={styles.topRow}>
          <View style={styles.gridIcon}>
            <View style={styles.gridDot} />
            <View style={styles.gridDot} />
            <View style={styles.gridDot} />
            <View style={styles.gridDot} />
          </View>
          <Pressable onPress={() => setMenuOpen((v) => !v)} style={styles.avatar} />
        </View>

        <Text style={styles.welcomeText}>Welcome to</Text>
        <Text style={styles.title}>Student Database App</Text>
      </View>

      {menuOpen ? (
        <>
          <Pressable style={styles.overlay} onPress={() => setMenuOpen(false)} />
          <View style={styles.avatarMenu} pointerEvents="box-none">
            <Text style={styles.menuText}>Hi, {username || 'User'}</Text>
            <Pressable onPress={handleLogout} style={styles.logoutButton}>
              <Text style={styles.logoutText}>Logout</Text>
            </Pressable>
          </View>
        </>
      ) : null}

      <View style={styles.cardsRow}>
        <Link href="/add-data" asChild>
          <Pressable style={styles.card}>
            <View style={styles.cardIconWrap}>
              <Image source={require('@/assets/design/home/addstudent.png')} style={styles.cardIcon} />
            </View>
            <Text style={styles.cardTitle}>Add</Text>
            <Text style={styles.cardTitle}>Student</Text>
          </Pressable>
        </Link>

        <Link href="/view-data" asChild>
          <Pressable style={styles.card}>
            <View style={styles.cardIconWrap}>
              <Image
                source={require('@/assets/design/home/viewstudent.png')}
                style={styles.cardIcon}
              />
            </View>
            <Text style={styles.cardTitle}>View</Text>
            <Text style={styles.cardTitle}>Student</Text>
          </Pressable>
        </Link>

        <Link href="/map-view" asChild>
          <Pressable style={styles.card}>
            <View style={styles.cardIconWrap}>
              <Image source={require('@/assets/design/home/map.png')} style={styles.cardIcon} />
            </View>
            <Text style={styles.cardTitle}>Map</Text>
            <Text style={styles.cardTitle}>View</Text>
          </Pressable>
        </Link>
      </View>

      <View style={styles.bottomSection}>
        <Image source={require('@/assets/design/home/background.png')} style={styles.bottomImage} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#d6d8da',
  },
  topSection: {
    backgroundColor: Palette.teal,
    paddingTop: 44,
    paddingHorizontal: 18,
    paddingBottom: 74,
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  gridIcon: {
    width: 24,
    height: 24,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignContent: 'space-between',
  },
  gridDot: {
    width: 9,
    height: 9,
    borderRadius: 2,
    borderWidth: 1.7,
    borderColor: Palette.white,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#c5d4d8',
  },
  avatarMenu: {
    position: 'absolute',
    right: 18,
    top: 64,
    backgroundColor: Palette.white,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 10,
    minWidth: 150,
    alignItems: 'flex-start',
    zIndex: 1000,
    ...{
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.18,
      shadowRadius: 6,
      elevation: 8,
    },
  },
  menuText: {
    color: Palette.ink,
    fontSize: 14,
    marginBottom: 8,
  },
  logoutButton: {
    alignSelf: 'stretch',
    backgroundColor: Palette.teal,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  logoutText: {
    color: Palette.white,
    fontWeight: '700',
    fontSize: 12,
  },
  welcomeText: {
    color: '#c2dee3',
    fontSize: 16,
    letterSpacing: 0,
    marginBottom: 6,
  },
  title: {
    color: Palette.white,
    fontSize: 20,
    lineHeight: 30,
    fontWeight: '700',
    letterSpacing: 0,
    maxWidth: 650,
  },
  cardsRow: {
    marginTop: -52,
    paddingHorizontal: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  card: {
    width: '31%',
    minHeight: 142,
    backgroundColor: '#dde5e8',
    borderRadius: 16,
    alignItems: 'center',
    paddingTop: 14,
    paddingHorizontal: 8,
    ...{
      shadowColor: '#0c2c31',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.2,
      shadowRadius: 3,
      elevation: 3,
    },
  },
  cardIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#2f7f84',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  cardIcon: {
    width: 22,
    height: 22,
  },
  cardTitle: {
    fontSize: 12,
    color: Palette.ink,
    lineHeight: 16,
    fontWeight: '700',
    letterSpacing: 0,
  },
  bottomSection: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: 36,
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.25)',
    zIndex: 900,
  },
  bottomImage: {
    width: '82%',
    maxWidth: 420,
    height: 200,
    opacity: 0.38,
  },
});
