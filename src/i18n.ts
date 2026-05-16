import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import { getInitialLanguage, normalizeLanguage, persistLanguage } from './lib/locale'

const resources = {
  en: {
    translation: {
      // Navigation
      nav: {
        home: 'Home',
        pricing: 'Pricing',
        downloads: 'Downloads',
        login: 'Login',
        signup: 'Sign Up',
        dashboard: 'Dashboard',
        logout: 'Logout',
        admin: 'Admin',
        adminPanel: 'Admin panel',
      },

      // Language
      language: {
        label: 'Language',
        fr: 'FR',
        en: 'EN',
      },

      // Document (tab title, meta)
      meta: {
        title: 'Vezora | Control at your fingertips',
        description:
          'Vezora | Control your PC from your iPhone via WebSocket. Custom button grids, keyboard shortcuts, media controls and more.',
      },

      // Hero
      hero: {
        tagline: 'Control your PC from your iPhone',
        subtitle:
          'Vezora turns your iPhone into a powerful control deck. Create custom button grids, send keyboard shortcuts, control media — all over a real-time WebSocket connection.',
        cta_primary: 'Get Started Free',
        cta_secondary: 'View Pricing',
        badge: 'Now available for Windows',
      },

      // Features
      features: {
        title: 'Everything you need to take control',
        subtitle: 'Powerful features designed for creators, streamers, and power users.',
        items: {
          grids: {
            title: 'Custom Button Grids',
            description:
              'Create pages of buttons with custom icons, colors, and labels. Organize your workflow exactly how you want it.',
          },
          websocket: {
            title: 'Real-time WebSocket',
            description:
              'Instant response with no delay. Vezora uses a direct WebSocket connection for sub-millisecond latency.',
          },
          shortcuts: {
            title: 'Keyboard Shortcuts',
            description:
              'Send any key combination to your PC — Ctrl+Z, Win+D, custom macros, you name it.',
          },
          profiles: {
            title: 'Multiple Profiles',
            description:
              'Switch between Gaming, Streaming, Work, and custom profiles with a single tap.',
          },
          dragdrop: {
            title: 'Drag & Drop',
            description:
              'Rearrange your buttons effortlessly with intuitive drag and drop on your iPhone.',
          },
          fullscreen: {
            title: 'Fullscreen Mode',
            description:
              'Immersive full-screen control mode on mobile for distraction-free operation.',
          },
        },
      },

      // How it works
      howItWorks: {
        title: 'Up and running in minutes',
        subtitle: 'Three simple steps to take control of your PC.',
        steps: {
          step1: {
            number: '01',
            title: 'Install Vezora Desktop',
            description:
              'Download and install the Vezora desktop app on your Windows PC. It runs silently in the system tray.',
          },
          step2: {
            number: '02',
            title: 'Connect on the same Wi-Fi',
            description:
              'Open Vezora on your iPhone and enter your PC\'s IP address. Both devices must be on the same network.',
          },
          step3: {
            number: '03',
            title: 'Control your PC',
            description:
              'Tap your custom buttons to trigger actions on your PC instantly. No cloud, no latency.',
          },
        },
      },

      // Pricing
      pricing: {
        title: 'Simple, transparent pricing',
        subtitle: 'Start free, upgrade when you need more power.',
        badge_popular: 'Most Popular',
        badge_value: 'Best Value',
        per_month: '/month',
        one_time: 'one-time',
        forever: 'forever',
        plans: {
          free: {
            name: 'Free',
            price: '$0',
            description: 'Perfect for getting started',
            features: [
              '1 profile',
              '1 page per profile',
              'Up to 9 buttons',
              'Basic actions',
              'WebSocket connection',
            ],
            cta: 'Get Started',
          },
          pro: {
            name: 'Pro',
            price: '$3',
            description: 'For power users and creators',
            features: [
              'Unlimited profiles',
              'Unlimited pages',
              'Unlimited buttons',
              'All actions (shortcuts, media, macros)',
              'Priority support',
              'Early access to new features',
            ],
            cta: 'Start Pro',
          },
          lifetime: {
            name: 'Lifetime',
            price: '$10',
            description: 'Pay once, own it forever',
            features: [
              'Everything in Pro',
              'Lifetime updates',
              'No recurring fees',
              'Priority support forever',
              'Exclusive lifetime badge',
            ],
            cta: 'Get Lifetime',
          },
        },
      },

      // CTA Banner
      cta: {
        title: 'Ready to take control?',
        subtitle: 'Join thousands of users who have upgraded their workflow with Vezora.',
        button: 'Get Started Free',
      },

      // Auth
      auth: {
        login: {
          title: 'Welcome back',
          subtitle: 'Sign in to your Vezora account',
          email: 'Email address',
          password: 'Password',
          submit: 'Sign in',
          no_account: "Don't have an account?",
          signup_link: 'Sign up',
          forgot_password: 'Forgot password?',
          error_invalid: 'Invalid email or password.',
          error_generic: 'An error occurred. Please try again.',
        },
        signup: {
          title: 'Create your account',
          subtitle: 'Start controlling your PC for free',
          email: 'Email address',
          password: 'Password',
          confirm_password: 'Confirm password',
          submit: 'Create account',
          has_account: 'Already have an account?',
          login_link: 'Sign in',
          success_title: 'Check your email',
          success_message:
            'We sent a confirmation link to your email address. Click it to activate your account.',
          error_password_match: 'Passwords do not match.',
          error_password_length: 'Password must be at least 8 characters.',
          error_generic: 'An error occurred. Please try again.',
        },
      },

      // Dashboard
      dashboard: {
        title: 'Dashboard',
        welcome: 'Welcome back',
        license: {
          title: 'Your License',
          current_plan: 'Current plan',
          free: 'Free',
          pro: 'Pro',
          lifetime: 'Lifetime',
          upgrade_title: 'Upgrade your plan',
          upgrade_subtitle: 'Unlock unlimited profiles, pages, and all actions.',
          upgrade_pro: 'Upgrade to Pro',
          upgrade_lifetime: 'Get Lifetime',
          pro_access: 'You have full access to all Pro features.',
          lifetime_access: 'You have lifetime access to all features.',
        },
        download: {
          title: 'Downloads',
          desktop_title: 'Vezora Desktop',
          desktop_subtitle: 'For Windows PC',
          desktop_button: 'Download for Windows',
          mobile_title: 'Vezora Mobile',
          mobile_subtitle: 'For iPhone',
          mobile_button: 'Download on App Store',
          coming_soon: 'Coming soon',
        },
        account: {
          title: 'Account',
          email_label: 'Email address',
          change_password: 'Change password',
          change_password_subtitle: 'Update your account password',
          change_password_button: 'Send reset email',
          reset_sent: 'Email sent',
          signout: 'Sign out',
          signout_confirm: 'Are you sure you want to sign out?',
        },
        checkout_error: 'Something went wrong. Please try again.',
      },

      // Checkout
      checkout: {
        success: {
          title: 'Payment successful!',
          subtitle: 'Thank you for your purchase. Your license has been activated.',
          go_dashboard: 'Go to Dashboard',
        },
        cancel: {
          title: 'Payment cancelled',
          subtitle: 'Your payment was not processed. No charges were made.',
          back_pricing: 'Back to Pricing',
        },
      },

      // Footer
      footer: {
        tagline: 'Control your PC from your iPhone.',
        privacy: 'Privacy Policy',
        terms: 'Terms of Service',
        github: 'GitHub',
        copyright: '© {{year}} Vezora. All rights reserved.',
      },

      // Downloads (community)
      downloads: {
        title: 'Community',
        titleHighlight: 'Downloads',
        subtitle:
          'Discover and share profiles, icon packs, and plugins created by the community.',
        upload: 'Upload a file',
        search: 'Search...',
        categories: {
          all: 'All',
          page: 'Profiles',
          iconpack: 'Icon packs',
          plugin: 'Plugins',
        },
        sort: {
          recent: 'Recent',
          popular: 'Popular',
          downloads: 'Downloads',
        },
        loading: 'Loading...',
        empty: 'No downloads found',
      },

      // Admin
      admin: {
        panel: {
          title: 'Admin panel',
          subtitle: 'Full management of users and licenses',
        },
        nav: {
          users: 'Users',
          downloads: 'Download moderation',
        },
        stats: {
          totalUsers: 'Total users',
          payingCustomers: 'Paying customers',
          monthlyRevenue: 'Monthly revenue',
          administrators: 'Administrators',
        },
        search: {
          users: 'Search by email, username, or ID...',
          submissions: 'Search title, author, description',
        },
        filters: {
          all: 'All',
          free: 'Free',
          pro: 'Pro',
          lifetime: 'Lifetime',
          admins: 'Admins',
          pending: 'To review',
          approved: 'Approved',
          rejected: 'Rejected',
          allCategories: 'All categories',
        },
        actions: {
          exportCsv: 'Export CSV',
          refresh: 'Refresh',
          retry: 'Retry',
          viewDetails: 'View details',
          grantAdmin: 'Grant admin',
          revokeAdmin: 'Revoke admin',
          delete: 'Delete',
          approve: 'Approve',
          reject: 'Reject',
          edit: 'Edit',
          viewPublic: 'View public page',
          viewFile: 'File',
          viewUpdateFile: 'Update file',
          detail: 'Details',
        },
        table: {
          user: 'User',
          email: 'Email',
          license: 'License',
          status: 'Status',
          createdAt: 'Created',
          actions: 'Actions',
        },
        license: {
          free: 'Free',
          pro: 'Pro',
          lifetime: 'Lifetime',
        },
        status: {
          admin: 'Admin',
          pending: 'Pending',
          approved: 'Approved',
          rejected: 'Rejected',
          updatePending: 'Update pending',
        },
        category: {
          page: 'Profile',
          iconpack: 'Icon pack',
          plugin: 'Plugin',
        },
        auth: {
          unauthorized: 'Unauthorized',
          loginRequired: 'You must be signed in to access this page',
          accessDenied: 'Access denied',
          adminRequired: 'You do not have administrator permissions',
          loginRequiredShort: 'You must be signed in',
          adminRequiredShort: 'Administrator permission required',
        },
        errors: {
          loadProfiles: 'Failed to load profiles',
          loadSubmissions: 'Failed to load submissions',
        },
        empty: {
          noUsers: 'No users found',
          noSubmissions: 'No submissions for this filter',
        },
        userDetails: {
          title: 'User details',
          userId: 'User ID',
          createdAt: 'Created',
          stripeCustomerId: 'Stripe Customer ID',
          avatarStyle: 'Avatar style',
          licenseManagement: 'License management',
          notAvailable: 'N/A',
        },
        submissions: {
          title: 'Submission moderation',
          subtitle: 'Review new submissions and community updates',
          back: 'Back to admin panel',
          author: 'Author',
          type: 'Type',
          version: 'Version',
          format: 'Format',
          fileName: 'File name',
          size: 'Size',
          submittedAt: 'Submitted',
          updateNotes: 'Update notes',
          lastRejection: 'Last rejection reason',
          newSubmission: 'New submission',
          update: 'Update',
          unknownAuthor: 'unknown',
        },
        swal: {
          success: 'Success',
          error: 'Error',
          confirm: 'Confirm',
          cancel: 'Cancel',
          licenseUpdated: 'License updated to {{license}}',
          grantAdminTitle: 'Grant admin rights?',
          revokeAdminTitle: 'Revoke admin rights?',
          adminPermissionsHint: "This will change this user's permissions",
          adminGranted: 'Admin rights granted',
          adminRevoked: 'Admin rights revoked',
          deleteUserTitle: 'Delete this user?',
          deleteUserHtml:
            '<p><strong>{{email}}</strong> will be permanently deleted.</p><p class="text-sm text-rose-400 mt-2">⚠️ This action cannot be undone!</p>',
          deletePermanently: 'Delete permanently',
          userDeleted: 'User has been completely deleted',
          deleteUserFailed: 'Unable to delete user',
          approveTitle: 'Approved',
          approveNew: 'The submission is now public',
          approveUpdate: 'The update is approved and now public',
          approveFailed: 'Unable to approve submission',
          rejectTitle: 'Reject this submission?',
          rejectReasonPlaceholder: 'Rejection reason (required)',
          reject: 'Reject',
          rejectReasonRequired: 'A reason is required',
          rejectedTitle: 'Rejected',
          rejectNew: 'The submission has been marked as rejected',
          rejectUpdate: 'The update has been rejected',
          rejectFailed: 'Unable to reject submission',
          deleteSubmissionTitle: 'Delete this submission?',
          deleteSubmissionText:
            'This action is irreversible and also removes public content.',
          submissionDeleted: 'The submission has been deleted',
          deleteSubmissionFailed: 'Unable to delete submission',
        },
        csv: {
          email: 'Email',
          username: 'Username',
          license: 'License',
          admin: 'Admin',
          createdAt: 'Created At',
          yes: 'Yes',
          no: 'No',
        },
      },

      // Dashboard submissions
      submissions: {
        title: 'Submissions',
        stats: 'Total {{total}} | Pending {{pending}} | Updates {{updates}}',
        new: 'New submission',
        empty: 'No submissions yet',
        viewAll: 'View all downloads',
        view: 'View',
        update: 'Update',
        targetVersion: 'Target version',
        lastSubmission: 'Last submitted',
        lastRejection: 'Last rejection reason',
        privacyNote: 'Updates remain private until approved by an admin.',
        status: {
          updatePending: 'Update pending',
          published: 'Published',
          rejected: 'Rejected',
          pending: 'Pending',
        },
      },

      // Common
      common: {
        loading: 'Loading...',
        error: 'Something went wrong',
        back: 'Back',
        save: 'Save',
        cancel: 'Cancel',
        yes: 'Yes',
        no: 'No',
      },
    },
  },

  fr: {
    translation: {
      // Navigation
      nav: {
        home: 'Accueil',
        pricing: 'Tarifs',
        downloads: 'Téléchargements',
        login: 'Connexion',
        signup: "S'inscrire",
        dashboard: 'Tableau de bord',
        logout: 'Déconnexion',
        admin: 'Admin',
        adminPanel: "Panneau d'administration",
      },

      // Language
      language: {
        label: 'Langue',
        fr: 'FR',
        en: 'EN',
      },

      // Document (tab title, meta)
      meta: {
        title: 'Vezora | Contrôle à portée de main',
        description:
          'Vezora | Contrôlez votre PC depuis votre iPhone via WebSocket. Grilles de boutons personnalisées, raccourcis clavier, contrôle média et plus encore.',
      },

      // Hero
      hero: {
        tagline: 'Contrôlez votre PC depuis votre iPhone',
        subtitle:
          'Vezora transforme votre iPhone en puissant panneau de contrôle. Créez des grilles de boutons personnalisées, envoyez des raccourcis clavier, contrôlez les médias - via une connexion WebSocket en temps réel.',
        cta_primary: 'Commencer gratuitement',
        cta_secondary: 'Voir les tarifs',
        badge: 'Disponible sur Windows',
      },

      // Features
      features: {
        title: 'Tout ce dont vous avez besoin',
        subtitle:
          'Des fonctionnalités puissantes pour les créateurs, les streamers et les utilisateurs avancés.',
        items: {
          grids: {
            title: 'Grilles de boutons',
            description:
              'Créez des pages de boutons avec des icônes, couleurs et étiquettes personnalisées. Organisez votre workflow exactement comme vous le souhaitez.',
          },
          websocket: {
            title: 'WebSocket en temps réel',
            description:
              'Réponse instantanée sans délai. Vezora utilise une connexion WebSocket directe pour une latence inférieure à la milliseconde.',
          },
          shortcuts: {
            title: 'Raccourcis clavier',
            description:
              'Envoyez n\'importe quelle combinaison de touches à votre PC — Ctrl+Z, Win+D, macros personnalisées.',
          },
          profiles: {
            title: 'Profils multiples',
            description:
              'Basculez entre les profils Jeu, Streaming, Travail et personnalisés en un seul appui.',
          },
          dragdrop: {
            title: 'Glisser-déposer',
            description:
              'Réorganisez vos boutons facilement avec le glisser-déposer intuitif sur votre iPhone.',
          },
          fullscreen: {
            title: 'Mode plein écran',
            description:
              'Mode de contrôle plein écran immersif sur mobile pour une utilisation sans distraction.',
          },
        },
      },

      // How it works
      howItWorks: {
        title: 'Opérationnel en quelques minutes',
        subtitle: 'Trois étapes simples pour prendre le contrôle de votre PC.',
        steps: {
          step1: {
            number: '01',
            title: 'Installez Vezora Desktop',
            description:
              'Téléchargez et installez l\'application Vezora sur votre PC Windows. Elle fonctionne discrètement dans la barre des tâches.',
          },
          step2: {
            number: '02',
            title: 'Connectez-vous au même Wi-Fi',
            description:
              'Ouvrez Vezora sur votre iPhone et entrez l\'adresse IP de votre PC. Les deux appareils doivent être sur le même réseau.',
          },
          step3: {
            number: '03',
            title: 'Contrôlez votre PC',
            description:
              'Appuyez sur vos boutons personnalisés pour déclencher des actions sur votre PC instantanément. Sans cloud, sans latence.',
          },
        },
      },

      // Pricing
      pricing: {
        title: 'Tarifs simples et transparents',
        subtitle: 'Commencez gratuitement, passez à la version supérieure quand vous en avez besoin.',
        badge_popular: 'Le plus populaire',
        badge_value: 'Meilleure valeur',
        per_month: '/mois',
        one_time: 'paiement unique',
        forever: 'pour toujours',
        plans: {
          free: {
            name: 'Gratuit',
            price: '0 €',
            description: 'Parfait pour commencer',
            features: [
              '1 profil',
              '1 page par profil',
              "Jusqu'à 9 boutons",
              'Actions de base',
              'Connexion WebSocket',
            ],
            cta: 'Commencer',
          },
          pro: {
            name: 'Pro',
            price: '3 €',
            description: 'Pour les utilisateurs avancés et les créateurs',
            features: [
              'Profils illimités',
              'Pages illimitées',
              'Boutons illimités',
              'Toutes les actions (raccourcis, médias, macros)',
              'Support prioritaire',
              'Accès anticipé aux nouvelles fonctionnalités',
            ],
            cta: 'Passer au Pro',
          },
          lifetime: {
            name: 'À vie',
            price: '10 €',
            description: 'Payez une fois, profitez-en à vie',
            features: [
              'Tout ce qui est dans Pro',
              'Mises à jour à vie',
              'Aucun frais récurrent',
              'Support prioritaire à vie',
              'Badge exclusif à vie',
            ],
            cta: 'Obtenir la version à vie',
          },
        },
      },

      // CTA Banner
      cta: {
        title: 'Prêt à prendre le contrôle ?',
        subtitle:
          "Rejoignez des milliers d'utilisateurs qui ont amélioré leur flux de travail avec Vezora.",
        button: 'Commencer gratuitement',
      },

      // Auth
      auth: {
        login: {
          title: 'Bon retour',
          subtitle: 'Connectez-vous à votre compte Vezora',
          email: 'Adresse e-mail',
          password: 'Mot de passe',
          submit: 'Se connecter',
          no_account: "Vous n'avez pas de compte ?",
          signup_link: "S'inscrire",
          forgot_password: 'Mot de passe oublié ?',
          error_invalid: 'E-mail ou mot de passe invalide.',
          error_generic: 'Une erreur est survenue. Veuillez réessayer.',
        },
        signup: {
          title: 'Créez votre compte',
          subtitle: 'Commencez à contrôler votre PC gratuitement',
          email: 'Adresse e-mail',
          password: 'Mot de passe',
          confirm_password: 'Confirmer le mot de passe',
          submit: 'Créer un compte',
          has_account: 'Vous avez déjà un compte ?',
          login_link: 'Se connecter',
          success_title: 'Vérifiez votre e-mail',
          success_message:
            'Nous avons envoyé un lien de confirmation à votre adresse e-mail. Cliquez dessus pour activer votre compte.',
          error_password_match: 'Les mots de passe ne correspondent pas.',
          error_password_length: 'Le mot de passe doit contenir au moins 8 caractères.',
          error_generic: 'Une erreur est survenue. Veuillez réessayer.',
        },
      },

      // Dashboard
      dashboard: {
        title: 'Tableau de bord',
        welcome: 'Bon retour',
        license: {
          title: 'Votre licence',
          current_plan: 'Plan actuel',
          free: 'Gratuit',
          pro: 'Pro',
          lifetime: 'À vie',
          upgrade_title: 'Améliorez votre plan',
          upgrade_subtitle: 'Débloquez les profils, pages et actions illimités.',
          upgrade_pro: 'Passer au Pro',
          upgrade_lifetime: 'Obtenir la version à vie',
          pro_access: 'Vous avez accès à toutes les fonctionnalités Pro.',
          lifetime_access: 'Vous avez un accès à vie à toutes les fonctionnalités.',
        },
        download: {
          title: 'Téléchargements',
          desktop_title: 'Vezora Desktop',
          desktop_subtitle: 'Pour PC Windows',
          desktop_button: 'Télécharger pour Windows',
          mobile_title: 'Vezora Mobile',
          mobile_subtitle: 'Pour iPhone',
          mobile_button: "Télécharger sur l'App Store",
          coming_soon: 'Bientôt disponible',
        },
        account: {
          title: 'Compte',
          email_label: 'Adresse e-mail',
          change_password: 'Changer le mot de passe',
          change_password_subtitle: 'Mettez à jour le mot de passe de votre compte',
          change_password_button: 'Envoyer un e-mail de réinitialisation',
          reset_sent: 'E-mail envoyé',
          signout: 'Se déconnecter',
          signout_confirm: 'Êtes-vous sûr de vouloir vous déconnecter ?',
        },
        checkout_error: 'Une erreur est survenue. Veuillez réessayer.',
      },

      // Checkout
      checkout: {
        success: {
          title: 'Paiement réussi !',
          subtitle: 'Merci pour votre achat. Votre licence a été activée.',
          go_dashboard: 'Aller au tableau de bord',
        },
        cancel: {
          title: 'Paiement annulé',
          subtitle: "Votre paiement n'a pas été traité. Aucun frais n'a été prélevé.",
          back_pricing: 'Retour aux tarifs',
        },
      },

      // Footer
      footer: {
        tagline: 'Contrôlez votre PC depuis votre iPhone.',
        privacy: 'Politique de confidentialité',
        terms: "Conditions d'utilisation",
        github: 'GitHub',
        copyright: '© {{year}} Vezora. Tous droits réservés.',
      },

      // Downloads (community)
      downloads: {
        title: 'Téléchargements',
        titleHighlight: 'communautaires',
        subtitle:
          'Découvrez et partagez des profils, packs d’icônes et plugins créés par la communauté.',
        upload: 'Publier un fichier',
        search: 'Rechercher…',
        categories: {
          all: 'Tous',
          page: 'Profils',
          iconpack: "Packs d'icônes",
          plugin: 'Plugins',
        },
        sort: {
          recent: 'Récents',
          popular: 'Populaires',
          downloads: 'Téléchargements',
        },
        loading: 'Chargement…',
        empty: 'Aucun téléchargement trouvé',
      },

      // Admin
      admin: {
        panel: {
          title: "Panneau d'administration",
          subtitle: 'Gestion complète des utilisateurs et des licences',
        },
        nav: {
          users: 'Utilisateurs',
          downloads: 'Modération des téléchargements',
        },
        stats: {
          totalUsers: 'Utilisateurs au total',
          payingCustomers: 'Clients payants',
          monthlyRevenue: 'Revenu mensuel',
          administrators: 'Administrateurs',
        },
        search: {
          users: 'Rechercher par e-mail, nom d’utilisateur ou ID…',
          submissions: 'Rechercher titre, auteur, description',
        },
        filters: {
          all: 'Tous',
          free: 'Gratuit',
          pro: 'Pro',
          lifetime: 'À vie',
          admins: 'Admins',
          pending: 'À traiter',
          approved: 'Approuvés',
          rejected: 'Refusés',
          allCategories: 'Toutes les catégories',
        },
        actions: {
          exportCsv: 'Exporter CSV',
          refresh: 'Actualiser',
          retry: 'Réessayer',
          viewDetails: 'Voir les détails',
          grantAdmin: 'Accorder les droits admin',
          revokeAdmin: 'Retirer les droits admin',
          delete: 'Supprimer',
          approve: 'Approuver',
          reject: 'Refuser',
          edit: 'Modifier',
          viewPublic: 'Voir la page publique',
          viewFile: 'Fichier',
          viewUpdateFile: 'Fichier de mise à jour',
          detail: 'Détails',
        },
        table: {
          user: 'Utilisateur',
          email: 'E-mail',
          license: 'Licence',
          status: 'Statut',
          createdAt: 'Créé le',
          actions: 'Actions',
        },
        license: {
          free: 'Gratuit',
          pro: 'Pro',
          lifetime: 'À vie',
        },
        status: {
          admin: 'Admin',
          pending: 'En attente',
          approved: 'Approuvé',
          rejected: 'Refusé',
          updatePending: 'Mise à jour en attente',
        },
        category: {
          page: 'Profil',
          iconpack: "Pack d'icônes",
          plugin: 'Plugin',
        },
        auth: {
          unauthorized: 'Non autorisé',
          loginRequired: 'Vous devez être connecté pour accéder à cette page',
          accessDenied: 'Accès refusé',
          adminRequired: "Vous n'avez pas les permissions d'administrateur",
          loginRequiredShort: 'Vous devez être connecté',
          adminRequiredShort: "Permission d'administrateur requise",
        },
        errors: {
          loadProfiles: 'Impossible de charger les profils',
          loadSubmissions: 'Impossible de charger les soumissions',
        },
        empty: {
          noUsers: 'Aucun utilisateur trouvé',
          noSubmissions: 'Aucune soumission pour ce filtre',
        },
        userDetails: {
          title: "Détails de l'utilisateur",
          userId: 'ID utilisateur',
          createdAt: 'Créé le',
          stripeCustomerId: 'ID client Stripe',
          avatarStyle: "Style d'avatar",
          licenseManagement: 'Gestion de la licence',
          notAvailable: 'N/D',
        },
        submissions: {
          title: 'Modération des soumissions',
          subtitle:
            'Validation des nouvelles soumissions et des modifications communautaires',
          back: "Retour au panneau d'administration",
          author: 'Auteur',
          type: 'Type',
          version: 'Version',
          format: 'Format',
          fileName: 'Nom du fichier',
          size: 'Taille',
          submittedAt: 'Soumis le',
          updateNotes: 'Notes de mise à jour',
          lastRejection: 'Dernier motif de refus',
          newSubmission: 'Nouvelle soumission',
          update: 'Modification',
          unknownAuthor: 'inconnu',
        },
        swal: {
          success: 'Succès',
          error: 'Erreur',
          confirm: 'Confirmer',
          cancel: 'Annuler',
          licenseUpdated: 'Licence mise à jour vers {{license}}',
          grantAdminTitle: 'Accorder les droits administrateur ?',
          revokeAdminTitle: 'Retirer les droits administrateur ?',
          adminPermissionsHint: 'Cette action modifiera les permissions de cet utilisateur',
          adminGranted: 'Droits administrateur accordés',
          adminRevoked: 'Droits administrateur retirés',
          deleteUserTitle: 'Supprimer cet utilisateur ?',
          deleteUserHtml:
            '<p><strong>{{email}}</strong> sera définitivement supprimé.</p><p class="text-sm text-rose-400 mt-2">⚠️ Cette action est irréversible !</p>',
          deletePermanently: 'Supprimer définitivement',
          userDeleted: "L'utilisateur a été complètement supprimé",
          deleteUserFailed: "Impossible de supprimer l'utilisateur",
          approveTitle: 'Approuvé',
          approveNew: 'La soumission est maintenant publique',
          approveUpdate: 'La modification est approuvée et maintenant publique',
          approveFailed: "Impossible d'approuver la soumission",
          rejectTitle: 'Refuser cette soumission ?',
          rejectReasonPlaceholder: 'Raison du refus (obligatoire)',
          reject: 'Refuser',
          rejectReasonRequired: 'La raison est obligatoire',
          rejectedTitle: 'Refusé',
          rejectNew: 'La soumission a été marquée comme refusée',
          rejectUpdate: 'La modification a été refusée',
          rejectFailed: 'Impossible de refuser la soumission',
          deleteSubmissionTitle: 'Supprimer cette soumission ?',
          deleteSubmissionText:
            'Cette action est irréversible et retire aussi le contenu public.',
          submissionDeleted: 'La soumission a bien été supprimée',
          deleteSubmissionFailed: 'Impossible de supprimer la soumission',
        },
        csv: {
          email: 'E-mail',
          username: "Nom d'utilisateur",
          license: 'Licence',
          admin: 'Admin',
          createdAt: 'Créé le',
          yes: 'Oui',
          no: 'Non',
        },
      },

      // Dashboard submissions
      submissions: {
        title: 'Soumissions',
        stats: 'Total {{total}} | En attente {{pending}} | Modifications {{updates}}',
        new: 'Nouvelle soumission',
        empty: 'Aucune soumission pour le moment',
        viewAll: 'Voir tous les téléchargements',
        view: 'Voir',
        update: 'Mettre à jour',
        targetVersion: 'Version cible',
        lastSubmission: 'Dernière soumission',
        lastRejection: 'Dernier motif de refus',
        privacyNote: 'Les modifications restent privées jusqu’à validation par un administrateur.',
        status: {
          updatePending: 'Modification en attente',
          published: 'Publié',
          rejected: 'Refusé',
          pending: 'En attente',
        },
      },

      // Common
      common: {
        loading: 'Chargement…',
        error: "Une erreur s'est produite",
        back: 'Retour',
        save: 'Enregistrer',
        cancel: 'Annuler',
        yes: 'Oui',
        no: 'Non',
      },
    },
  },
}

const initialLanguage = getInitialLanguage()
persistLanguage(initialLanguage)

function syncDocumentMeta() {
  document.title = i18n.t('meta.title')

  const descriptionTag = document.querySelector('meta[name="description"]')
  if (descriptionTag) {
    descriptionTag.setAttribute('content', i18n.t('meta.description'))
  }
}

i18n.use(initReactI18next).init({
  resources,
  lng: initialLanguage,
  fallbackLng: 'en',
  supportedLngs: ['en', 'fr'],
  nonExplicitSupportedLngs: true,
  interpolation: {
    escapeValue: false,
  },
})

syncDocumentMeta()

i18n.on('languageChanged', (lng) => {
  persistLanguage(normalizeLanguage(lng))
  syncDocumentMeta()
})

export default i18n
