-- Script SQL pour mettre à jour manuellement la licence
-- À exécuter dans l'éditeur SQL de Supabase

-- Vérifier le profil actuel
SELECT id, email, license_type, stripe_customer_id, created_at 
FROM profiles 
WHERE email = 'yannoel94@gmail.com';

-- Mettre à jour vers Pro (subscription mensuelle)
UPDATE profiles 
SET license_type = 'pro'
WHERE email = 'yannoel94@gmail.com';

-- OU mettre à jour vers Lifetime (paiement unique)
-- UPDATE profiles 
-- SET license_type = 'lifetime'
-- WHERE email = 'yannoel94@gmail.com';

-- Vérifier que la mise à jour a fonctionné
SELECT id, email, license_type, stripe_customer_id, created_at 
FROM profiles 
WHERE email = 'yannoel94@gmail.com';
