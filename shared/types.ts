// Shared Types for FX Titan Hub
// These types align with the Supabase schema and can be shared between mobile-app and admin-dashboard.

export type MembershipTierName = 'Guest' | 'Demo' | 'Real Account' | 'VIP' | 'VVIP';
export type VerificationStatus = 'unverified' | 'pending_vip' | 'pending_vvip' | 'vip' | 'vvip' | 'rejected';
export type FileType = 'pdf' | 'epub' | 'doc';
export type EconomicCategory = 'employment' | 'inflation' | 'business_activity';
export type ImportanceLevel = 'LOW' | 'MED' | 'HIGH';

export interface MembershipTier {
  id: string;
  name: MembershipTierName;
  rank: number; // 0 for Guest, 4 for VVIP
  badge_color: string;
  benefits: string[];
  created_at: string;
}

export interface Profile {
  id: string;
  name: string;
  email: string;
  phone_number: string | null;
  membership_tier_id: string;
  membership_tier?: MembershipTier;
  verification_status: VerificationStatus;
  profile_image_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface VerificationRequest {
  id: string;
  user_id: string;
  target_tier: 'VIP' | 'VVIP';
  status: 'pending' | 'approved' | 'rejected';
  document_urls: string[];
  rejection_reason: string | null;
  created_at: string;
  updated_at: string;
}

export interface AcademyCategory {
  id: string;
  title: string;
  description: string | null;
  icon_name: string | null;
  rank: number;
  created_at: string;
}

export interface AcademyVideo {
  id: string;
  category_id: string | null;
  title: string;
  description: string | null;
  video_url: string;
  thumbnail_url: string | null;
  duration: number; // In seconds
  is_premium: boolean;
  required_tier_rank: number;
  created_at: string;
}

export interface LibraryCategory {
  id: string;
  name: string;
  created_at: string;
}

export interface LibraryResource {
  id: string;
  category_id: string | null;
  title: string;
  description: string | null;
  file_url: string;
  file_type: FileType;
  is_featured: boolean;
  required_tier_rank: number;
  created_at: string;
}

export interface RetailSentiment {
  id: string;
  symbol: string;
  bullish_percentage: number;
  bearish_percentage: number;
  updated_at: string;
}

export interface CotAsset {
  id: string;
  symbol: string;
  name: string;
  created_at: string;
}

export interface CotData {
  id: string;
  asset_id: string;
  asset?: CotAsset;
  long_percentage: number;
  short_percentage: number;
  delta_long: number;
  delta_short: number;
  net_position: number;
  report_date: string;
  created_at: string;
}

export interface EconomicIndicator {
  id: string;
  name: string;
  category: EconomicCategory;
  country: string;
  importance_level: ImportanceLevel;
  created_at: string;
}

export interface EconomicValue {
  id: string;
  indicator_id: string;
  indicator?: EconomicIndicator;
  actual: string | null;
  forecast: string | null;
  previous: string | null;
  release_date: string;
  is_positive_surprise: boolean | null;
  created_at: string;
}

export interface Notification {
  id: string;
  profile_id: string;
  title: string;
  body: string;
  is_read: boolean;
  created_at: string;
}
