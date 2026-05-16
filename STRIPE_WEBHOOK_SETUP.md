# Configuration du Webhook Stripe

## Problème Actuel
Lorsqu'un utilisateur paie via Stripe, la licence n'est pas automatiquement mise à jour dans Supabase. Il faut configurer un webhook Stripe pour automatiser cela.

## Solution Temporaire (Mise à jour manuelle)

1. Va sur https://supabase.com/dashboard/project/oiyymcwiprwhrighvxop/editor
2. Ouvre l'éditeur SQL
3. Exécute cette requête pour mettre à jour ta licence :

```sql
-- Pour Pro (subscription)
UPDATE profiles 
SET license_type = 'pro'
WHERE email = 'yannoel94@gmail.com';

-- OU pour Lifetime (paiement unique)
UPDATE profiles 
SET license_type = 'lifetime'
WHERE email = 'yannoel94@gmail.com';
```

4. Rafraîchis le site web et l'app desktop

## Solution Permanente (Webhook Stripe)

### Étape 1 : Déployer l'Edge Function Webhook

```bash
cd website
npx supabase functions deploy stripe-webhook
```

### Étape 2 : Configurer les secrets Supabase

```bash
# Récupère ta clé secrète Stripe (sk_test_... ou sk_live_...)
npx supabase secrets set STRIPE_SECRET_KEY=sk_test_...

# La clé webhook sera ajoutée après avoir créé le webhook dans Stripe
```

### Étape 3 : Créer le Webhook dans Stripe

1. Va sur https://dashboard.stripe.com/test/webhooks
2. Clique sur "Add endpoint"
3. URL du endpoint : `https://oiyymcwiprwhrighvxop.supabase.co/functions/v1/stripe-webhook`
4. Sélectionne ces événements :
   - `checkout.session.completed` (quand un paiement est complété)
   - `customer.subscription.deleted` (quand un abonnement est annulé)
   - `customer.subscription.updated` (quand un abonnement est modifié)
5. Clique sur "Add endpoint"
6. Copie le "Signing secret" (commence par `whsec_...`)

### Étape 4 : Ajouter le Webhook Secret à Supabase

```bash
npx supabase secrets set STRIPE_WEBHOOK_SECRET=whsec_...
```

### Étape 5 : Tester le Webhook

1. Dans Stripe Dashboard, va sur le webhook que tu viens de créer
2. Clique sur "Send test webhook"
3. Choisis "checkout.session.completed"
4. Vérifie les logs dans Supabase : https://supabase.com/dashboard/project/oiyymcwiprwhrighvxop/functions/stripe-webhook/logs

## Comment ça fonctionne

### Flux de paiement complet :

1. **Utilisateur clique sur "Upgrade to Pro"**
   - Frontend appelle l'Edge Function `create-checkout-session`
   - Stripe crée une session de paiement avec `metadata: { userId, plan }`
   - Utilisateur est redirigé vers Stripe Checkout

2. **Utilisateur paie**
   - Stripe traite le paiement
   - Stripe envoie un webhook `checkout.session.completed` à notre Edge Function
   - Notre webhook met à jour `profiles.license_type` dans Supabase

3. **Redirection vers le site**
   - Stripe redirige vers `/checkout/success?plan=pro`
   - La page CheckoutSuccess rafraîchit le profil
   - L'utilisateur voit son nouveau statut Pro/Lifetime

### Gestion des abonnements :

- **Annulation** : `customer.subscription.deleted` → downgrade vers `free`
- **Réactivation** : `customer.subscription.updated` (status=active) → upgrade vers `pro`

## Vérification

Pour vérifier que tout fonctionne :

1. Fais un test de paiement avec une carte de test Stripe : `4242 4242 4242 4242`
2. Vérifie les logs du webhook dans Stripe Dashboard
3. Vérifie les logs de l'Edge Function dans Supabase
4. Vérifie que `license_type` a été mis à jour dans la table `profiles`

## Cartes de test Stripe

- **Succès** : `4242 4242 4242 4242`
- **Échec** : `4000 0000 0000 0002`
- **3D Secure** : `4000 0027 6000 3184`
- Date d'expiration : n'importe quelle date future
- CVC : n'importe quel 3 chiffres
- Code postal : n'importe quel code

## Dépannage

### Le webhook ne reçoit pas d'événements
- Vérifie que l'URL du webhook est correcte
- Vérifie que les événements sont bien sélectionnés
- Regarde les logs dans Stripe Dashboard → Webhooks → ton endpoint

### Erreur 401 dans les logs du webhook
- Vérifie que `SUPABASE_SERVICE_ROLE_KEY` est bien configuré
- Cette clé se trouve dans Supabase Dashboard → Settings → API

### La licence n'est pas mise à jour
- Vérifie que `userId` et `plan` sont bien dans les metadata de la session Stripe
- Regarde les logs de l'Edge Function dans Supabase
- Vérifie que la table `profiles` existe et a les bonnes colonnes
