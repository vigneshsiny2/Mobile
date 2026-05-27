import { Image } from 'expo-image';
import { Link, router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Palette } from '@/constants/theme';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function SplashScreen() {
  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.hero}>
        <Image
          source={require('@/assets/design/splashscreen.png')}
          style={styles.heroImage}
          // contentFit=""
        />
      </View>

      <View style={styles.content}>
        <Text style={styles.title}>
          Student{'\n'}
          App...
        </Text>

          <Pressable style={({ pressed }) => [styles.loginButton, pressed && styles.pressed]} onPress={() => router.push('/signin')}>
            <Text style={styles.loginText}>LOG IN</Text>
          </Pressable>

        <View style={styles.signupRow}>
          <Text style={styles.signupCopy}>{"Don't have an account?"}</Text>
          <Link href="/signup" asChild>
            <Pressable hitSlop={8}>
              <Text style={styles.signupLink}>SignUp</Text>
            </Pressable>
          </Link>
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
  hero: {
    height: '49%',
    minHeight: 300,
    backgroundColor: Palette.white,
    overflow: 'hidden',
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  content: {
    flex: 1,
    paddingHorizontal: 27,
    paddingTop: 36,
    paddingBottom: 24,
  },
  title: {
    color: Palette.ink,
    fontSize: 42,
    fontWeight: '800',
    lineHeight: 48,
    letterSpacing: 0,
  },
  loginButton: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 50,
    marginTop: 44,
    borderRadius: 25,
    width: '100%',
    backgroundColor: Palette.teal,
  },
  pressed: {
    backgroundColor: Palette.deepTeal,
  },
  loginText: {
    color: Palette.white,
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 0,
  },
  signupRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 2,
    marginTop: 'auto',
  },
  signupCopy: {
    color: Palette.deepTeal,
    fontSize: 11,
    letterSpacing: 0,
  },
  signupLink: {
    color: Palette.ink,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0,
  },
});
