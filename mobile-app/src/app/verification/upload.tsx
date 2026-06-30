import React, { useState } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, Alert, Image, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { ChevronLeft, Upload, FileText, Trash2, ShieldAlert } from 'lucide-react-native';
import { z } from 'zod';

import { RadialGlowBackground } from '../../components/ui/RadialGlowBackground';
import { GlassCard } from '../../components/ui/GlassCard';
import { CustomInput } from '../../components/ui/CustomInput';
import { CustomButton } from '../../components/ui/CustomButton';
import { Colors } from '../../constants/theme';
import { useAuthStore } from '../../store/useAuthStore';

// Zod Validation Schema
const uploadFormSchema = z.object({
  broker: z.string().min(1, 'Broker name is required'),
  balance: z.string().min(1, 'Current balance is required'),
});

export default function VerificationUpload() {
  const router = useRouter();
  const { profile, updateProfileState } = useAuthStore();

  // States
  const [targetTier, setTargetTier] = useState<'VIP' | 'VVIP'>('VIP');
  const [broker, setBroker] = useState('');
  const [balance, setBalance] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [attachedImage, setAttachedImage] = useState<string | null>(null);

  // Mock File Picker
  const handleSelectImage = () => {
    // Emulate picking a screenshot
    setAttachedImage('https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?q=80&w=150&auto=format&fit=crop');
  };

  const handleRemoveImage = () => {
    setAttachedImage(null);
  };

  const handleSubmit = async () => {
    setErrors({});
    
    // Validate
    const validation = uploadFormSchema.safeParse({ broker, balance });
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

    if (!attachedImage) {
      Alert.alert('Missing Proof', 'Please select and attach a screenshot of your active trading statement.');
      return;
    }

    try {
      setIsUploading(true);
      setUploadProgress(10);
      
      // Simulate file upload intervals
      const interval = setInterval(() => {
        setUploadProgress((prev) => {
          if (prev >= 100) {
            clearInterval(interval);
            return 100;
          }
          return prev + 30;
        });
      }, 300);

      // Wait 1.5s total
      await new Promise((resolve) => setTimeout(resolve, 1500));

      // Update local auth store profile status
      updateProfileState({
        verification_status: targetTier === 'VIP' ? 'pending_vip' : 'pending_vvip',
      });

      Alert.alert(
        'Submission Received',
        `Your verification application for ${targetTier} level has been recorded. Our review desk will audit the statement details within 12 hours.`,
        [
          {
            text: 'OK',
            onPress: () => {
              // Redirect back to profile screen
              router.navigate('/(tabs)/profile');
            },
          },
        ]
      );
    } catch (err) {
      console.error(err);
      Alert.alert('Upload Failed', 'Statement upload failed. Please verify connection.');
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  return (
    <RadialGlowBackground>
      <View style={styles.container}>
        
        {/* HEADER */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn} activeOpacity={0.7}>
            <ChevronLeft size={24} color="#ffffff" />
            <Text style={styles.backText}>Back</Text>
          </TouchableOpacity>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          <Text style={styles.title}>Submit Verification</Text>
          <Text style={styles.subtitle}>Upload trading metrics screenshots to upgrade credentials</Text>

          {/* TIER SELECTOR */}
          <View style={styles.selectorWrapper}>
            <TouchableOpacity
              onPress={() => setTargetTier('VIP')}
              style={[styles.selectorBtn, targetTier === 'VIP' && styles.selectorActive]}
              activeOpacity={0.75}
            >
              <Text style={[styles.selectorText, targetTier === 'VIP' && styles.selectorActiveText]}>Target VIP</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setTargetTier('VVIP')}
              style={[styles.selectorBtn, targetTier === 'VVIP' && styles.selectorActive]}
              activeOpacity={0.75}
            >
              <Text style={[styles.selectorText, targetTier === 'VVIP' && styles.selectorActiveText]}>Target VVIP</Text>
            </TouchableOpacity>
          </View>

          {/* UPLOAD FORM */}
          <GlassCard style={styles.formCard}>
            <CustomInput
              label="Broker Name"
              placeholder="e.g. pepperstone, ic markets"
              value={broker}
              onChangeText={setBroker}
              error={errors.broker}
              autoCapitalize="words"
            />

            <CustomInput
              label="Account Balance (USD)"
              placeholder="e.g. $10,500"
              value={balance}
              onChangeText={setBalance}
              error={errors.balance}
              keyboardType="numeric"
            />

            {/* SCREENSHOT ATTACHMENT */}
            <Text style={styles.fieldLabel}>Trading Dashboard Statement (Screenshot)</Text>
            
            {attachedImage ? (
              // IMAGE ATTACHED VIEW
              <View style={styles.attachedCard}>
                <Image source={{ uri: attachedImage }} style={styles.previewThumb} />
                <View style={styles.attachedMeta}>
                  <Text style={styles.fileName}>brokerage_statement_01.png</Text>
                  <Text style={styles.fileSize}>Size: 1.2 MB</Text>
                </View>
                <TouchableOpacity onPress={handleRemoveImage} style={styles.deleteBtn} activeOpacity={0.7}>
                  <Trash2 size={16} color={Colors.dark.danger} />
                </TouchableOpacity>
              </View>
            ) : (
              // DROPZONE MOCK
              <TouchableOpacity onPress={handleSelectImage} style={styles.dropZone} activeOpacity={0.8}>
                <Upload size={24} color="#64748B" style={styles.uploadIcon} />
                <Text style={styles.dropZoneTitle}>Select brokerage statement screenshot</Text>
                <Text style={styles.dropZoneSub}>Accepts PNG, JPG up to 5MB</Text>
              </TouchableOpacity>
            )}

            {/* UPLOADING LOADER */}
            {isUploading && (
              <View style={styles.progressBlock}>
                <View style={styles.progressHeader}>
                  <Text style={styles.progressLabel}>Uploading files...</Text>
                  <Text style={styles.progressPercent}>{uploadProgress}%</Text>
                </View>
                <View style={styles.progressTrack}>
                  <View style={[styles.progressFill, { width: `${uploadProgress}%` }]} />
                </View>
              </View>
            )}

            <CustomButton
              title="Submit Verification Audit"
              loading={isUploading}
              onPress={handleSubmit}
              style={styles.submitBtn}
            />
          </GlassCard>

          <View style={styles.warningBox}>
            <ShieldAlert size={16} color={Colors.dark.gold} />
            <Text style={styles.warningText}>
              All submitted statements are cryptographically signed and reviewed manually. Falsified statement metrics will result in permanent trader blacklisting.
            </Text>
          </View>
        </ScrollView>

      </View>
    </RadialGlowBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 50,
  },
  header: {
    paddingHorizontal: 24,
    marginBottom: 10,
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  backText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingBottom: 40,
    gap: 16,
  },
  title: {
    color: '#ffffff',
    fontSize: 24,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  subtitle: {
    color: '#64748B',
    fontSize: 13,
    lineHeight: 18,
  },
  selectorWrapper: {
    flexDirection: 'row',
    backgroundColor: 'rgba(16, 30, 56, 0.45)',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    padding: 3,
  },
  selectorBtn: {
    flex: 1,
    height: 38,
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  selectorActive: {
    backgroundColor: Colors.dark.gold,
  },
  selectorText: {
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: '700',
  },
  selectorActiveText: {
    color: '#08111F',
  },
  formCard: {
    padding: 16,
    gap: 8,
  },
  fieldLabel: {
    color: '#94A3B8',
    fontSize: 14,
    fontWeight: '500',
    marginTop: 4,
    marginBottom: 6,
    paddingLeft: 2,
  },
  dropZone: {
    height: 110,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: 'rgba(255,255,255,0.12)',
    borderRadius: 12,
    backgroundColor: 'rgba(16, 30, 56, 0.25)',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 4,
    marginBottom: 16,
  },
  uploadIcon: {
    marginBottom: 4,
  },
  dropZoneTitle: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '600',
  },
  dropZoneSub: {
    color: '#64748B',
    fontSize: 10,
  },
  attachedCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
    borderRadius: 12,
    padding: 8,
    marginBottom: 16,
  },
  previewThumb: {
    width: 44,
    height: 44,
    borderRadius: 8,
  },
  attachedMeta: {
    flex: 1,
    marginLeft: 12,
    gap: 2,
  },
  fileName: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '600',
  },
  fileSize: {
    color: '#64748B',
    fontSize: 10,
  },
  deleteBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: 'rgba(239, 68, 68, 0.08)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  progressBlock: {
    marginVertical: 8,
    gap: 6,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressLabel: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '600',
  },
  progressPercent: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '700',
  },
  progressTrack: {
    height: 4,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.dark.secondary,
  },
  submitBtn: {
    marginTop: 10,
  },
  warningBox: {
    flexDirection: 'row',
    gap: 10,
    backgroundColor: 'rgba(245, 158, 11, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.12)',
    borderRadius: 12,
    padding: 12,
  },
  warningText: {
    color: '#D97706',
    fontSize: 10,
    lineHeight: 14,
    flex: 1,
    fontWeight: '500',
  },
});
