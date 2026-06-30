import React, { useState } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Alert, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { Mail, Lock, User, ChevronLeft } from 'lucide-react-native';
import { z } from 'zod';

import { RadialGlowBackground } from '../../components/ui/RadialGlowBackground';
import { GlassCard } from '../../components/ui/GlassCard';
import { CustomInput } from '../../components/ui/CustomInput';
import { CustomButton } from '../../components/ui/CustomButton';
import { Colors } from '../../constants/theme';
import { supabase } from '../../services/supabase';

// Validation Schema using Zod
const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().min(1, 'Email is required').email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  confirmPassword: z.string().min(1, 'Please confirm your password'),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
});

export default function RegisterScreen() {
  const router = useRouter();

  // States
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    setErrors({});
    
    // Validate
    const validation = registerSchema.safeParse({ name, email, password, confirmPassword });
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
        'Account registration is unavailable in offline mock mode. Please go back to the login screen and tap the "Access with Demo Account" button to explore the command center.',
        [{ text: 'OK' }]
      );
      return;
    }

    try {
      setLoading(true);

      // Supabase Sign Up
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            name: name,
          },
        },
      });

      if (error) {
        Alert.alert('Registration Failed', error.message);
        return;
      }

      if (data?.user) {
        Alert.alert(
          'Registration Successful',
          'Your Titan account has been created. Please check your email to verify your account, then log in.',
          [{ text: 'OK', onPress: () => router.replace('/(auth)/login') }]
        );
      }
    } catch (err: any) {
      console.error(err);
      Alert.alert('Error', 'An unexpected error occurred. Please try again.');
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

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          {/* HEADER */}
          <View style={styles.header}>
            <Text style={styles.title}>Register Account</Text>
            <Text style={styles.subtitle}>Begin your training with the premium operating system for traders</Text>
          </View>

          {/* FORM CARD */}
          <GlassCard style={styles.formCard}>
            <CustomInput
              label="Full Name"
              placeholder="enter your name"
              value={name}
              onChangeText={setName}
              error={errors.name}
              autoCapitalize="words"
              icon={<User size={20} color="#64748B" />}
            />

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
              placeholder="choose a strong password"
              value={password}
              onChangeText={setPassword}
              error={errors.password}
              secureTextEntry
              autoCapitalize="none"
              icon={<Lock size={20} color="#64748B" />}
            />

            <CustomInput
              label="Confirm Password"
              placeholder="re-enter password"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              error={errors.confirmPassword}
              secureTextEntry
              autoCapitalize="none"
              icon={<Lock size={20} color="#64748B" />}
            />

            <CustomButton
              title="Create Account"
              loading={loading}
              onPress={handleRegister}
              style={styles.submitBtn}
            />
          </GlassCard>

          {/* FOOTER */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>Already have an account? </Text>
            <TouchableOpacity onPress={() => router.push('/(auth)/login')} activeOpacity={0.7}>
              <Text style={styles.loginLink}>Log In</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>
    </RadialGlowBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 60,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 24,
    alignSelf: 'flex-start',
  },
  backText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '500',
  },
  header: {
    marginBottom: 24,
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
    paddingVertical: 20,
    gap: 4,
  },
  submitBtn: {
    marginTop: 16,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 30,
  },
  footerText: {
    color: '#64748B',
    fontSize: 15,
  },
  loginLink: {
    color: Colors.dark.gold,
    fontSize: 15,
    fontWeight: '600',
  },
});
