import React, { useState } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Mail, Lock, ChevronLeft } from 'lucide-react-native';
import { z } from 'zod';

import { RadialGlowBackground } from '../../components/ui/RadialGlowBackground';
import { GlassCard } from '../../components/ui/GlassCard';
import { CustomInput } from '../../components/ui/CustomInput';
import { CustomButton } from '../../components/ui/CustomButton';
import { Colors } from '../../constants/theme';
import { supabase } from '../../services/supabase';
import { useAuthStore } from '../../store/useAuthStore';

// Validation Schema using Zod
const loginSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export default function LoginScreen() {
  const router = useRouter();
  const setSession = useAuthStore((state) => state.setSession);

  // States
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    // Reset errors
    setErrors({});
    
    // Validate
    const validation = loginSchema.safeParse({ email, password });
    if (!validation.success) {
      const fieldErrors: Record<string, string> = {};
      validation.error.issues.forEach((err) => {
        if (err.path[0]) {
          fieldErrors[err.path[0].toString()] = err.message;
        }
      });
      setErrors(fieldErrors);
      return;
    }

    // Check if in offline mock mode
    const isMockMode = !process.env.EXPO_PUBLIC_SUPABASE_URL || 
      process.env.EXPO_PUBLIC_SUPABASE_URL === 'https://your-supabase-project.supabase.co';

    if (isMockMode) {
      Alert.alert(
        'Offline Mock Mode',
        'Authentication is unavailable in offline mock mode. Please tap the "Access with Demo Account" button below to bypass login and explore the command center.',
        [{ text: 'OK' }]
      );
      return;
    }

    try {
      setLoading(true);
      // Supabase Sign In
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        Alert.alert('Authentication Failed', error.message);
        return;
      }

      if (data?.session) {
        await setSession(data.session);
        // Navigate to tabs
        router.replace('/(tabs)');
      }
    } catch (err: any) {
      console.error(err);
      Alert.alert('Error', 'An unexpected error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async () => {
    try {
      setLoading(true);
      // Fast transition to the dashboard where the rocket launch screen will play
      await new Promise((resolve) => setTimeout(resolve, 100));
      
      const mockSession = {
        access_token: 'mock-titan-token-xyz123',
        user: {
          id: 'demo-titan-id-999',
          email: 'demo@titanhub.com',
          user_metadata: {
            name: 'Titan Demo Trader',
          },
        },
      };
      
      await setSession(mockSession);
      router.replace('/(tabs)');
    } catch (err) {
      console.error(err);
      Alert.alert('Error', 'Failed to bypass authentication.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <RadialGlowBackground>
      <View style={styles.container}>
        {/* BACK ACTION */}
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backButton}
          activeOpacity={0.7}
        >
          <ChevronLeft size={24} color="#ffffff" />
          <Text style={styles.backText}>Back</Text>
        </TouchableOpacity>

        {/* HEADER SECTION */}
        <View style={styles.header}>
          <Text style={styles.title}>Welcome Back</Text>
          <Text style={styles.subtitle}>Log in to access your trading command center</Text>
        </View>

        {/* LOGIN FORM */}
        <GlassCard style={styles.formCard}>
          <CustomInput
            label="Email Address"
            placeholder="enter your email"
            value={email}
            onChangeText={setEmail}
            error={errors.email}
            keyboardType="email-address"
            autoCapitalize="none"
            icon={<Mail size={20} color="#64748B" />}
          />

          <CustomInput
            label="Password"
            placeholder="enter your password"
            value={password}
            onChangeText={setPassword}
            error={errors.password}
            secureTextEntry
            autoCapitalize="none"
            icon={<Lock size={20} color="#64748B" />}
          />

          {/* FORGOT PASSWORD LINK */}
          <TouchableOpacity
            onPress={() => router.push('/(auth)/forgot-password')}
            activeOpacity={0.7}
            style={styles.forgotBtn}
          >
            <Text style={styles.forgotText}>Forgot Password?</Text>
          </TouchableOpacity>

          <CustomButton
            title="Log In to Hub"
            loading={loading}
            onPress={handleLogin}
            style={styles.submitBtn}
          />

          <CustomButton
            title="Access with Demo Account"
            variant="secondary"
            loading={loading}
            onPress={handleDemoLogin}
            style={styles.demoBtn}
          />
        </GlassCard>

        {/* FOOTER */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>Don't have an account? </Text>
          <TouchableOpacity onPress={() => router.push('/(auth)/register')} activeOpacity={0.7}>
            <Text style={styles.registerLink}>Register</Text>
          </TouchableOpacity>
        </View>
      </View>
    </RadialGlowBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 40,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 40,
    alignSelf: 'flex-start',
  },
  backText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '500',
  },
  header: {
    marginBottom: 32,
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    color: '#ffffff',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    color: '#94A3B8',
    lineHeight: 22,
  },
  formCard: {
    paddingVertical: 24,
    gap: 8,
  },
  forgotBtn: {
    alignSelf: 'flex-end',
    marginBottom: 20,
    marginTop: 4,
  },
  forgotText: {
    color: Colors.dark.secondary,
    fontSize: 14,
    fontWeight: '500',
  },
  submitBtn: {
    marginTop: 10,
  },
  demoBtn: {
    marginTop: 8,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 'auto',
  },
  footerText: {
    color: '#64748B',
    fontSize: 15,
  },
  registerLink: {
    color: Colors.dark.gold,
    fontSize: 15,
    fontWeight: '600',
  },
});
