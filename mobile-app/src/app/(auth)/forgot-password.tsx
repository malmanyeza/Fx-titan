import React, { useState } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Mail, ChevronLeft } from 'lucide-react-native';
import { z } from 'zod';

import { RadialGlowBackground } from '../../components/ui/RadialGlowBackground';
import { GlassCard } from '../../components/ui/GlassCard';
import { CustomInput } from '../../components/ui/CustomInput';
import { CustomButton } from '../../components/ui/CustomButton';
import { Colors } from '../../constants/theme';
import { supabase } from '../../services/supabase';

// Validation Schema using Zod
const forgotPasswordSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Invalid email address'),
});

export default function ForgotPasswordScreen() {
  const router = useRouter();

  // States
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleResetRequest = async () => {
    setError('');
    
    // Validate
    const validation = forgotPasswordSchema.safeParse({ email });
    if (!validation.success) {
      setError(validation.error.issues[0].message);
      return;
    }

    try {
      setLoading(true);

      // Supabase Reset Trigger
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: 'mobileapp://reset-password',
      });

      if (resetError) {
        Alert.alert('Reset Failed', resetError.message);
        return;
      }

      Alert.alert(
        'Email Sent',
        'If an account exists for this email, you will receive a password reset link shortly.',
        [{ text: 'Return to Login', onPress: () => router.replace('/(auth)/login') }]
      );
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

        {/* HEADER */}
        <View style={styles.header}>
          <Text style={styles.title}>Reset Password</Text>
          <Text style={styles.subtitle}>Enter your email to receive recovery instructions</Text>
        </View>

        {/* RESET CARD */}
        <GlassCard style={styles.card}>
          <CustomInput
            label="Email Address"
            placeholder="enter your account email"
            value={email}
            onChangeText={setEmail}
            error={error}
            keyboardType="email-address"
            autoCapitalize="none"
            icon={<Mail size={20} color="#64748B" />}
          />

          <CustomButton
            title="Send Recovery Link"
            loading={loading}
            onPress={handleResetRequest}
            style={styles.submitBtn}
          />
        </GlassCard>

        {/* FOOTER */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>Remembered password? </Text>
          <TouchableOpacity onPress={() => router.replace('/(auth)/login')} activeOpacity={0.7}>
            <Text style={styles.loginLink}>Log In</Text>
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
  card: {
    paddingVertical: 24,
    gap: 16,
  },
  submitBtn: {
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
  loginLink: {
    color: Colors.dark.gold,
    fontSize: 15,
    fontWeight: '600',
  },
});
