-- ==========================================
-- NEIGHBOURKART - SUPABASE DATABASE SCHEMAS
-- Copy and paste this script into your Supabase SQL Editor (SQL Editor -> New Query)
-- and click Run to create all required tables.
-- ==========================================

-- 1. Create PROFILES Table
CREATE TABLE IF NOT EXISTS public.profiles (
  id TEXT PRIMARY KEY, -- Matches the Auth UID string
  name TEXT NOT NULL,
  avatar TEXT,
  distance_km NUMERIC DEFAULT 0.0,
  rating NUMERIC DEFAULT 5.0,
  trust_score INTEGER DEFAULT 90,
  is_verified BOOLEAN DEFAULT FALSE,
  society TEXT,
  joined_date TEXT,
  reward_points INTEGER DEFAULT 200,
  badges TEXT[] DEFAULT '{}'::TEXT[],
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Create LISTINGS Table
CREATE TABLE IF NOT EXISTS public.listings (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  category TEXT,
  type TEXT, -- 'rent' | 'borrow' | 'buy' | 'exchange' | 'free'
  price NUMERIC,
  deposit NUMERIC,
  rent_period TEXT,
  original_value NUMERIC,
  exchange_for TEXT,
  image_url TEXT,
  owner_id TEXT REFERENCES public.profiles(id) ON DELETE CASCADE,
  owner_name TEXT,
  owner_avatar TEXT,
  owner_trust_score INTEGER DEFAULT 90,
  distance_km NUMERIC DEFAULT 0.5,
  society TEXT,
  status TEXT DEFAULT 'active', -- 'active' | 'rented' | 'inactive'
  likes INTEGER DEFAULT 0,
  views INTEGER DEFAULT 0,
  is_ngo_collection BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Create RENTALS Table
CREATE TABLE IF NOT EXISTS public.rentals (
  id TEXT PRIMARY KEY,
  listing_id TEXT REFERENCES public.listings(id) ON DELETE CASCADE,
  listing_title TEXT,
  listing_image TEXT,
  renter_id TEXT REFERENCES public.profiles(id) ON DELETE CASCADE,
  renter_name TEXT,
  owner_id TEXT REFERENCES public.profiles(id) ON DELETE CASCADE,
  start_date TEXT,
  end_date TEXT,
  total_price NUMERIC DEFAULT 0,
  deposit NUMERIC DEFAULT 0,
  status TEXT DEFAULT 'pending', -- 'pending' | 'active' | 'returned' | 'cancelled'
  qr_code_value TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. Create RIDES (Carpool) Table
CREATE TABLE IF NOT EXISTS public.rides (
  id TEXT PRIMARY KEY,
  driver_id TEXT REFERENCES public.profiles(id) ON DELETE CASCADE,
  driver_name TEXT,
  driver_avatar TEXT,
  driver_trust_score INTEGER DEFAULT 95,
  vehicle_model TEXT,
  from_location TEXT,
  to_location TEXT,
  date TEXT,
  time TEXT,
  total_seats INTEGER DEFAULT 3,
  available_seats INTEGER DEFAULT 3,
  price_per_seat NUMERIC DEFAULT 0,
  description TEXT,
  status TEXT DEFAULT 'active', -- 'active' | 'completed' | 'cancelled'
  joined_users JSONB DEFAULT '[]'::JSONB,
  distance_km NUMERIC DEFAULT 0.5,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 5. Create CHAT_ROOMS Table
CREATE TABLE IF NOT EXISTS public.chat_rooms (
  id TEXT PRIMARY KEY,
  listing_id TEXT,
  listing_title TEXT,
  listing_image TEXT,
  listing_type TEXT,
  listing_price NUMERIC,
  participant_id TEXT REFERENCES public.profiles(id) ON DELETE CASCADE,
  participant_name TEXT,
  participant_avatar TEXT,
  participant_trust_score INTEGER DEFAULT 90,
  last_message TEXT,
  last_message_time TEXT,
  unread_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 6. Create CHAT_MESSAGES Table
CREATE TABLE IF NOT EXISTS public.chat_messages (
  id TEXT PRIMARY KEY,
  room_id TEXT REFERENCES public.chat_rooms(id) ON DELETE CASCADE,
  sender_id TEXT REFERENCES public.profiles(id) ON DELETE CASCADE,
  sender_name TEXT,
  content TEXT NOT NULL,
  timestamp TEXT,
  image_url TEXT,
  offer_price NUMERIC,
  offer_status TEXT, -- 'pending' | 'accepted' | 'rejected'
  timestamp_raw TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ==========================================
-- DISABLE ROW LEVEL SECURITY (RLS) FOR PREVIEW CONVENIENCE
-- This allows anyone with your anon key to read/write, which is perfect
-- for prototypes and previewing in AI Studio.
-- ==========================================
ALTER TABLE public.profiles DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.listings DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.rentals DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.rides DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_rooms DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_messages DISABLE ROW LEVEL SECURITY;

-- Create helpful Indexes for querying performance
CREATE INDEX IF NOT EXISTS idx_listings_owner ON public.listings(owner_id);
CREATE INDEX IF NOT EXISTS idx_rentals_renter ON public.rentals(renter_id);
CREATE INDEX IF NOT EXISTS idx_rentals_owner ON public.rentals(owner_id);
CREATE INDEX IF NOT EXISTS idx_rides_driver ON public.rides(driver_id);
CREATE INDEX IF NOT EXISTS idx_chat_messages_room ON public.chat_messages(room_id);
