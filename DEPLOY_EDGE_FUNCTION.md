# Déployer la Edge Function "delete-user"

## Prérequis

1. Installer Supabase CLI :
```bash
npm install -g supabase
```

2. Se connecter à Supabase :
```bash
supabase login
```

## Déploiement

### Option 1 : Via Supabase CLI (Recommandé)

```bash
# Se placer dans le dossier website
cd website

# Lier le projet Supabase
supabase link --project-ref oiyymcwiprwhrighvxop

# Déployer la fonction
supabase functions deploy delete-user
```

### Option 2 : Via le Dashboard Supabase

1. Va sur https://supabase.com/dashboard/project/oiyymcwiprwhrighvxop/functions

2. Clique sur "Create a new function"

3. Nom : `delete-user`

4. Copie le contenu de `supabase/functions/delete-user/index.ts`

5. Clique sur "Deploy"

## Configuration

La fonction utilise automatiquement ces variables d'environnement :
- `SUPABASE_URL` - URL de ton projet
- `SUPABASE_SERVICE_ROLE_KEY` - Clé service role (avec tous les droits)

Ces variables sont automatiquement disponibles dans les Edge Functions.

## Test

Une fois déployée, teste la suppression d'un utilisateur depuis le panneau admin !

## Sécurité

✅ Vérifie que l'utilisateur est authentifié
✅ Vérifie que l'utilisateur est admin
✅ Empêche un admin de se supprimer lui-même
✅ Utilise la clé service role côté serveur (jamais exposée au client)

## Cascade Delete

Quand tu supprimes un utilisateur de `auth.users`, Supabase supprime automatiquement :
- Le profil dans la table `profiles` (grâce à la foreign key)
- Toutes les données liées à cet utilisateur

C'est propre et complet ! 🎯
