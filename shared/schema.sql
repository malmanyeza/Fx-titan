-- FX TITAN HUB SUPABASE DATABASE SCHEMA
-- This file contains table structures, relationships, indexes, row-level security (RLS) policies, and seed data.

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ====================================================================
-- 1. MEMBERSHIP TIERS
-- ====================================================================
CREATE TABLE public.membership_tiers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(50) UNIQUE NOT NULL,
    rank INT UNIQUE NOT NULL, -- 0: Guest, 1: Demo, 2: Real Account, 3: VIP, 4: VVIP
    badge_color VARCHAR(10) NOT NULL, -- Hex code or color name
    benefits TEXT[] NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS
ALTER TABLE public.membership_tiers ENABLE ROW LEVEL SECURITY;

-- Select policy: any authenticated user can read tiers
CREATE POLICY select_membership_tiers ON public.membership_tiers
    FOR SELECT TO authenticated USING (true);


-- ====================================================================
-- 2. PROFILES
-- ====================================================================
CREATE TABLE public.profiles (
    id UUID PRIMARY KEY, -- References auth.users(id) - handeled by auth triggers
    name VARCHAR(255),
    email VARCHAR(255) UNIQUE NOT NULL,
    phone_number VARCHAR(50),
    membership_tier_id UUID REFERENCES public.membership_tiers(id) ON DELETE SET NULL,
    verification_status VARCHAR(20) DEFAULT 'unverified' CHECK (verification_status IN ('unverified', 'pending_vip', 'pending_vvip', 'vip', 'vvip', 'rejected')),
    profile_image_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Select policy: User can read their own profile
CREATE POLICY select_own_profile ON public.profiles
    FOR SELECT TO authenticated USING (auth.uid() = id);

-- Update policy: User can update their own profile fields (like name, phone, image)
CREATE POLICY update_own_profile ON public.profiles
    FOR UPDATE TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

-- Trigger to create a profile automatically when a new user signs up in auth.users
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
    default_tier_id UUID;
BEGIN
    -- Get the ID of the Guest tier (rank 0)
    SELECT id INTO default_tier_id FROM public.membership_tiers WHERE rank = 0;
    
    INSERT INTO public.profiles (id, name, email, membership_tier_id, verification_status)
    VALUES (
        new.id,
        coalesce(new.raw_user_meta_data->>'name', 'Trader_' || substring(new.id::text, 1, 8)),
        new.email,
        default_tier_id,
        'unverified'
    );
    RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger on auth.users (requires superuser / supabase default setup)
-- CREATE TRIGGER on_auth_user_created
--   AFTER INSERT ON auth.users
--   FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();


-- ====================================================================
-- 3. VERIFICATION REQUESTS
-- ====================================================================
CREATE TABLE public.verification_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    target_tier VARCHAR(10) CHECK (target_tier IN ('VIP', 'VVIP')) NOT NULL,
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')) NOT NULL,
    document_urls TEXT[] NOT NULL,
    rejection_reason TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS
ALTER TABLE public.verification_requests ENABLE ROW LEVEL SECURITY;

-- Select policy: User can view their own requests
CREATE POLICY select_own_verification ON public.verification_requests
    FOR SELECT TO authenticated USING (auth.uid() = user_id);

-- Insert policy: User can insert their own requests
CREATE POLICY insert_own_verification ON public.verification_requests
    FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);


-- ====================================================================
-- 4. ACADEMY CATEGORIES
-- ====================================================================
CREATE TABLE public.academy_categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(100) NOT NULL,
    description TEXT,
    icon_name VARCHAR(50),
    rank INT DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS
ALTER TABLE public.academy_categories ENABLE ROW LEVEL SECURITY;

-- Select policy: all authenticated users can view categories
CREATE POLICY select_academy_categories ON public.academy_categories
    FOR SELECT TO authenticated USING (true);


-- ====================================================================
-- 5. ACADEMY VIDEOS
-- ====================================================================
CREATE TABLE public.academy_videos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    category_id UUID REFERENCES public.academy_categories(id) ON DELETE SET NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    video_url TEXT NOT NULL,
    thumbnail_url TEXT,
    duration INT NOT NULL, -- duration in seconds
    is_premium BOOLEAN DEFAULT TRUE,
    required_tier_rank INT DEFAULT 0, -- minimum rank required (0: Guest, 1: Demo, etc.)
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS
ALTER TABLE public.academy_videos ENABLE ROW LEVEL SECURITY;

-- Select policy: authenticated users can view videos, subject to tier rank verification
CREATE POLICY select_academy_videos ON public.academy_videos
    FOR SELECT TO authenticated USING (
        required_tier_rank <= (
            SELECT rank FROM public.membership_tiers mt 
            JOIN public.profiles p ON p.membership_tier_id = mt.id
            WHERE p.id = auth.uid()
        )
    );


-- ====================================================================
-- 6. LIBRARY CATEGORIES
-- ====================================================================
CREATE TABLE public.library_categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS
ALTER TABLE public.library_categories ENABLE ROW LEVEL SECURITY;

-- Select policy
CREATE POLICY select_library_categories ON public.library_categories
    FOR SELECT TO authenticated USING (true);


-- ====================================================================
-- 7. LIBRARY RESOURCES
-- ====================================================================
CREATE TABLE public.library_resources (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    category_id UUID REFERENCES public.library_categories(id) ON DELETE SET NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    file_url TEXT NOT NULL,
    file_type VARCHAR(20) CHECK (file_type IN ('pdf', 'epub', 'doc')) NOT NULL,
    is_featured BOOLEAN DEFAULT FALSE,
    required_tier_rank INT DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS
ALTER TABLE public.library_resources ENABLE ROW LEVEL SECURITY;

-- Select policy: authenticated users can view library, subject to tier rank check
CREATE POLICY select_library_resources ON public.library_resources
    FOR SELECT TO authenticated USING (
        required_tier_rank <= (
            SELECT rank FROM public.membership_tiers mt 
            JOIN public.profiles p ON p.membership_tier_id = mt.id
            WHERE p.id = auth.uid()
        )
    );


-- ====================================================================
-- 8. RETAIL SENTIMENT
-- ====================================================================
CREATE TABLE public.retail_sentiment (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    symbol VARCHAR(20) UNIQUE NOT NULL, -- e.g., 'EURUSD', 'XAUUSD', 'BTCUSD'
    bullish_percentage INT CHECK (bullish_percentage BETWEEN 0 AND 100) NOT NULL,
    bearish_percentage INT CHECK (bearish_percentage BETWEEN 0 AND 100) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS
ALTER TABLE public.retail_sentiment ENABLE ROW LEVEL SECURITY;

-- Select policy: all authenticated users can view sentiment
CREATE POLICY select_retail_sentiment ON public.retail_sentiment
    FOR SELECT TO authenticated USING (true);


-- ====================================================================
-- 9. COT ASSETS
-- ====================================================================
CREATE TABLE public.cot_assets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    symbol VARCHAR(10) UNIQUE NOT NULL, -- DXY, XAU, BTC, EUR, etc.
    name VARCHAR(100) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS
ALTER TABLE public.cot_assets ENABLE ROW LEVEL SECURITY;

-- Select policy
CREATE POLICY select_cot_assets ON public.cot_assets
    FOR SELECT TO authenticated USING (true);


-- ====================================================================
-- 10. COT DATA
-- ====================================================================
CREATE TABLE public.cot_data (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    asset_id UUID REFERENCES public.cot_assets(id) ON DELETE CASCADE NOT NULL,
    long_percentage DECIMAL(5,2) NOT NULL,
    short_percentage DECIMAL(5,2) NOT NULL,
    delta_long INT NOT NULL,
    delta_short INT NOT NULL,
    net_position INT NOT NULL,
    report_date DATE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS
ALTER TABLE public.cot_data ENABLE ROW LEVEL SECURITY;

-- Select policy
CREATE POLICY select_cot_data ON public.cot_data
    FOR SELECT TO authenticated USING (true);


-- ====================================================================
-- 11. ECONOMIC INDICATORS
-- ====================================================================
CREATE TABLE public.economic_indicators (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    category VARCHAR(50) CHECK (category IN ('employment', 'inflation', 'business_activity')) NOT NULL,
    country VARCHAR(10) DEFAULT 'USD' NOT NULL,
    importance_level VARCHAR(10) CHECK (importance_level IN ('LOW', 'MED', 'HIGH')) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS
ALTER TABLE public.economic_indicators ENABLE ROW LEVEL SECURITY;

-- Select policy
CREATE POLICY select_economic_indicators ON public.economic_indicators
    FOR SELECT TO authenticated USING (true);


-- ====================================================================
-- 12. ECONOMIC VALUES
-- ====================================================================
CREATE TABLE public.economic_values (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    indicator_id UUID REFERENCES public.economic_indicators(id) ON DELETE CASCADE NOT NULL,
    actual VARCHAR(50),
    forecast VARCHAR(50),
    previous VARCHAR(50),
    release_date TIMESTAMP WITH TIME ZONE NOT NULL,
    is_positive_surprise BOOLEAN, -- actual is better than forecast
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS
ALTER TABLE public.economic_values ENABLE ROW LEVEL SECURITY;

-- Select policy
CREATE POLICY select_economic_values ON public.economic_values
    FOR SELECT TO authenticated USING (true);


-- ====================================================================
-- 13. NOTIFICATIONS
-- ====================================================================
CREATE TABLE public.notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    profile_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    title VARCHAR(255) NOT NULL,
    body TEXT NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Select policy: User can read own notifications
CREATE POLICY select_own_notifications ON public.notifications
    FOR SELECT TO authenticated USING (auth.uid() = profile_id);

-- Update policy: User can mark own notifications as read
CREATE POLICY update_own_notifications ON public.profiles
    FOR UPDATE TO authenticated USING (auth.uid() = id);


-- ====================================================================
-- SEED DATA
-- ====================================================================

-- Insert Membership Tiers
INSERT INTO public.membership_tiers (name, rank, badge_color, benefits) VALUES
('Guest', 0, '#94A3B8', ARRAY['Basic fundamental updates', 'Guest level chat view']),
('Demo', 1, '#3B82F6', ARRAY['All guest benefits', 'Demo market scanner updates', 'Basic academy lessons']),
('Real Account', 2, '#10B981', ARRAY['All demo benefits', 'Full market snapshot', 'All standard academy courses', 'Retail sentiment visual tools']),
('VIP', 3, '#F5B301', ARRAY['All real account benefits', 'COT position analysis tables', 'Advanced Academy masterclasses', 'Priority support', 'Dedicated resources library']),
('VVIP', 4, '#F59E0B', ARRAY['All VIP benefits', 'Custom Bloomberg-style scanner signals', 'Direct mentoring session channels', 'Private library downloads', 'VVIP badge styling'])
ON CONFLICT (name) DO NOTHING;

-- Insert Academy Categories
INSERT INTO public.academy_categories (title, description, icon_name, rank) VALUES
('Fundamentals 101', 'Learn the basics of macroeconomic trading variables', 'book-open', 1),
('Technical Masterclass', 'Master orderblocks, market structure, and liquidity sweeps', 'trending-up', 2),
('Titan Strategy', 'Complete institutional COT trading system breakdown', 'shield', 3);

-- Insert Sample COT Assets
INSERT INTO public.cot_assets (symbol, name) VALUES
('DXY', 'US Dollar Index'),
('XAU', 'Gold Spot'),
('BTC', 'Bitcoin'),
('EUR', 'Euro'),
('GBP', 'British Pound'),
('JPY', 'Japanese Yen')
ON CONFLICT (symbol) DO NOTHING;
