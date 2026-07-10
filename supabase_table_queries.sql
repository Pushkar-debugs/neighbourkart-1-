-- Supabase SQL queries for Neighbourkart tables
-- Copy and paste into the Supabase SQL editor or use as reference.

-- Select all rows from a table
SELECT *
FROM public.listings;

-- Select with a condition
SELECT *
FROM public.listings
WHERE status = 'active';

-- Insert a new listing
INSERT INTO public.listings (
  id,
  title,
  description,
  category,
  type,
  price,
  owner_id,
  owner_name,
  society
) VALUES (
  'listing-123',
  'Bike for rent',
  'Lightly used city bike',
  'transport',
  'rent',
  15.00,
  'user-123',
  'Aman',
  'Green Heights'
);

-- Update a listing row
UPDATE public.listings
SET likes = likes + 1
WHERE id = 'listing-123';

-- Delete a listing row
DELETE FROM public.listings
WHERE id = 'listing-123';

-- Select from another table example
SELECT *
FROM public.profiles
WHERE is_verified = TRUE;

-- Join profiles with listings example
SELECT
  l.id AS listing_id,
  l.title,
  p.id AS owner_id,
  p.name AS owner_name,
  p.society
FROM public.listings l
JOIN public.profiles p ON p.id = l.owner_id
WHERE l.status = 'active';
