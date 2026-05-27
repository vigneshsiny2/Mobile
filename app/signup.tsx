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
import { initAuthDb, createUser } from '@/lib/auth';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function SignUpScreen() {
  const [username, setUsername] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    initAuthDb().catch(() => null);
  }, []);

  async function handleSignUp() {
    setError(null);
    if (!username.trim()) {
      setError('Please enter a username');
      return;
    }
    if (!/^[0-9]{10}$/.test(phone)) {
      setError('Please enter a valid 10-digit phone number');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);
    try {
      await createUser(username.trim(), phone.trim(), password);
      router.push('/signin');
    } catch (err: any) {
      if (err?.message === 'UserExists') {
        setError('Username already exists');
      } else {
        setError('Sign up failed');
      }
    } finally {
      setLoading(false);
    }
  }
  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.keyboardView}>
        <View style={{ width: '100%', alignItems: 'center' }}>
          <View style={styles.hero}>
            <Image
              source={require('@/assets/design/signupimage.png')}
              style={styles.heroImage}
              contentFit="cover"
              contentPosition="top"
            />
          </View>

          <View style={styles.card}>
          <Text style={styles.heading}>SIGN UP</Text>

          <TextInput
            placeholder="User Name"
            placeholderTextColor={Palette.seafoam}
            autoCapitalize="none"
            value={username}
            onChangeText={setUsername}
            style={styles.input}
          />
          <TextInput
            placeholder="Phone no"
            placeholderTextColor={Palette.seafoam}
            keyboardType="phone-pad"
            autoCapitalize="none"
            value={phone}
            onChangeText={setPhone}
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
          <TextInput
            placeholder="Confirm Password"
            placeholderTextColor={Palette.seafoam}
            secureTextEntry
            autoCapitalize="none"
            value={confirm}
            onChangeText={setConfirm}
            style={styles.input}
          />

          {error ? <Text style={styles.errorText}>{error}</Text> : null}

          <Pressable style={({ pressed }) => [styles.submitButton, pressed && styles.pressed]} onPress={handleSignUp}>
            <Text style={styles.submitText}>{loading ? 'SIGNING...' : 'SIGN UP'}</Text>
          </Pressable>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerCopy}>Already have an account?</Text>
          <Link href="/signin" asChild>
            <Pressable hitSlop={8}>
              <Text style={styles.footerLink}>SignIn</Text>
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
    height: 300,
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
    marginTop: -24,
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
