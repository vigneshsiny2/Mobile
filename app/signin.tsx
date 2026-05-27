import { Image } from 'expo-image';
import { Link, router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { Palette } from '@/constants/theme';
import { SafeAreaView } from 'react-native-safe-area-context';
import { initAuthDb, authenticateUser } from '@/lib/auth';
import * as SecureStore from 'expo-secure-store';

export default function SignInScreen() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    initAuthDb().catch(() => null);
  }, []);

  async function handleSignIn() {
    setError(null);
    if (!username.trim() || !password) {
      setError('Please enter username and password');
      return;
    }

    try {
      const user = await authenticateUser(username.trim(), password);
      if (!user) {
        setError('Invalid username or password');
        return;
      }

      await SecureStore.setItemAsync('currentUser', JSON.stringify(user));
      router.push('/home');
    } catch (err) {
      console.error('[signin] error', err);
      const message = err instanceof Error ? err.message : String(err);
      setError(message || 'Sign in failed');
    }
  }
  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.keyboardView}>
        <View style={{ width: '100%', alignItems: 'center' }}>
          <View style={styles.hero}>
            <Image
              source={require('@/assets/design/splashscreen.png')}
              style={styles.heroImage}
              contentFit="cover"
              contentPosition="top"
            />
          </View>

          <View style={styles.card}>
          <Text style={styles.heading}>SIGN IN</Text>

          <TextInput
            placeholder="User Name"
            placeholderTextColor={Palette.seafoam}
            autoCapitalize="none"
            value={username}
            onChangeText={setUsername}
            style={styles.input}
          />
          <TextInput
            placeholder="Password"
            placeholderTextColor={Palette.seafoam}
            secureTextEntry
            autoCapitalize="none"
            value={password}
            onChangeText={setPassword}
            style={styles.input}
          />

          {error ? <Text style={styles.errorText}>{error}</Text> : null}

            <Pressable style={styles.forgotButton} hitSlop={8}>
              <Text style={styles.forgotText}>Forget Password ?</Text>
            </Pressable>

            <Pressable style={({ pressed }) => [styles.submitButton, pressed && styles.pressed]} onPress={handleSignIn}>
              <Text style={styles.submitText}>LOG IN</Text>
            </Pressable>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerCopy}>{"Don't have an account?"}</Text>
          <Link href="/signup" asChild>
            <Pressable hitSlop={8}>
              <Text style={styles.footerLink}>SignUp</Text>
            </Pressable>
          </Link>
        </View>
          </View>
        </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Palette.white,
  },
  keyboardView: {
    flex: 1,
    alignItems: 'center',
    
  },
  hero: {
    width: '100%',
    height: 250,
    backgroundColor: Palette.white,
    overflow: 'hidden',
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  card: {
    width: '92%',
    maxWidth: 400,
    marginTop: -14,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 18,
    borderRadius: 4,
    backgroundColor: '#c6e0e5',
    ...Platform.select({
      web: {
        boxShadow: '0 2px 4px rgba(4, 32, 38, 0.18)',
      },
      default: {
        shadowColor: Palette.ink,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.18,
        shadowRadius: 4,
        elevation: 4,
      },
    }),
  },
  heading: {
    color: Palette.deepTeal,
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: 0,
    marginBottom: 10,
  },
  input: {
    minHeight: 36,
    borderBottomWidth: 1.5,
    borderBottomColor: Palette.teal,
    color: Palette.ink,
    fontSize: 12,
    letterSpacing: 0,
    paddingHorizontal: 8,
    paddingVertical: 8,
  },
  forgotButton: {
    alignSelf: 'flex-end',
    marginTop: 8,
  },
  forgotText: {
    color: Palette.deepTeal,
    fontSize: 10,
    letterSpacing: 0,
  },
  submitButton: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 42,
    marginTop: 16,
    borderRadius: 24,
    backgroundColor: Palette.teal,
  },
  pressed: {
    backgroundColor: Palette.deepTeal,
  },
  submitText: {
    color: Palette.white,
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 0,
  },
  errorText: {
    color: '#a33',
    fontSize: 12,
    marginTop: 8,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    marginTop: 20,
    paddingHorizontal: 20,
  },
  footerCopy: {
    color: Palette.deepTeal,
    fontSize: 10,
    letterSpacing: 0,
  },
  footerLink: {
    color: Palette.ink,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0,
  },
});
