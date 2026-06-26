-- ============================================
-- STEP 1: Check all columns in 'teklifler' table
-- Your code expects: id, hali_id, price, name, company, phone_number, adres, note, created_at
-- ============================================
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns
WHERE table_schema = 'public' AND table_name = 'teklifler'
ORDER BY ordinal_position;

-- ============================================
-- STEP 2: Check all columns in 'halilar' table
-- Your code expects: id, image_url, status
-- ============================================
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns
WHERE table_schema = 'public' AND table_name = 'halilar'
ORDER BY ordinal_position;

-- ============================================
-- STEP 3: Check all columns in 'hali_resimleri' table
-- Your code expects: id, hali_id, image_url
-- ============================================
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns
WHERE table_schema = 'public' AND table_name = 'hali_resimleri'
ORDER BY ordinal_position;

-- ============================================
-- STEP 4: Check if RLS is enabled on teklifler (this is often the REAL cause!)
-- ============================================
SELECT tablename, rowsecurity
FROM pg_tables
WHERE schemaname = 'public' AND tablename IN ('teklifler', 'halilar', 'hali_resimleri');

-- ============================================
-- STEP 5: Check existing RLS policies on teklifler
-- If RLS is ON but there's no INSERT policy for anon, inserts will FAIL
-- ============================================
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check
FROM pg_policies
WHERE schemaname = 'public' AND tablename IN ('teklifler', 'halilar', 'hali_resimleri');

-- ============================================
-- STEP 6: Quick test insert (run this to see exact error)
-- ============================================
-- INSERT INTO teklifler (hali_id, price, name, company, phone_number, adres, note)
-- VALUES (41, 100, 'Test', NULL, '05551234567', 'Test Adres', NULL);
