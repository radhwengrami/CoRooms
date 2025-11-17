# 🚀 Guide de Démarrage Rapide - ImmoPro

## ✅ Problème Résolu : Conflits de Dépendances

Le problème de conflits de dépendances entre React 19 et les packages Stripe/React Query a été **résolu** ! 

### 🔧 Solutions Appliquées

1. **Downgrade vers React 18** - Compatible avec tous les packages
2. **Migration vers TanStack Query v5** - Remplace React Query v3
3. **Versions compatibles** - Tous les packages alignés

## 🏁 Démarrage en 3 Étapes

### 1. Installation des Dépendances
```bash
cd my-fullstack
npm run install-all
```

### 2. Configuration Backend
```bash
cd backend
cp .env.example .env
# Éditer .env avec vos configurations
```

**Variables importantes dans backend/.env :**
```env
MONGODB_URI=mongodb://localhost:27017/immobilier_app
JWT_SECRET=your_super_secret_jwt_key_here
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

### 3. Démarrage de l'Application
```bash
# Depuis la racine du projet
npm run dev
```

## 🌐 Accès à l'Application

- **Frontend** : http://localhost:3000
- **Backend API** : http://localhost:5000
- **API Health Check** : http://localhost:5000/api/health

## 📱 Fonctionnalités Disponibles

### ✅ **Déjà Implémentées**
- 🎨 **Interface moderne** avec Tailwind CSS
- 🔐 **Système d'authentification** complet
- 🏠 **Page d'accueil** avec design innovant
- 📱 **Navigation responsive** avec menu mobile
- 🎯 **Routing** complet avec React Router
- 💾 **Gestion d'état** avec Zustand
- 🔌 **API intégrée** avec Axios
- 🎭 **Animations** avec Framer Motion

### 🚧 **En Cours de Développement**
- 🏘️ Gestion des propriétés
- 📅 Système de réservation
- 💬 Messagerie temps réel
- 💳 Paiements Stripe
- 📊 Tableau de bord

## 🛠️ Scripts Disponibles

```bash
# Développement
npm run dev              # Démarre backend + frontend
npm run dev:backend      # Backend seulement
npm run dev:frontend     # Frontend seulement

# Production
npm run build           # Build du frontend
npm run start           # Démarre en production
npm run start:prod      # Production avec NODE_ENV

# Maintenance
npm run clean           # Nettoie node_modules et dist
npm run lint            # Linting des deux projets
npm run test            # Tests des deux projets
```

## 🎨 Design System

### Couleurs Principales
- **Primary** : Bleu moderne (#0ea5e9)
- **Secondary** : Gris élégant (#64748b)
- **Accent** : Orange chaleureux (#f59e0b)

### Composants UI
- ✅ Button (6 variantes)
- ✅ Input (avec icônes et validation)
- ✅ Card (avec hover effects)
- ✅ Badge (statuts colorés)
- ✅ Avatar (avec fallback)
- ✅ LoadingSpinner

## 🔐 Authentification

### Pages Disponibles
- ✅ `/login` - Connexion
- ✅ `/register` - Inscription
- ✅ `/forgot-password` - Mot de passe oublié
- ✅ `/reset-password/:token` - Réinitialisation

### Rôles Utilisateurs
- **Client** - Recherche et réservation
- **Propriétaire** - Gestion des biens
- **Admin** - Administration complète

## 📁 Structure du Projet

```
my-fullstack/
├── backend/                 # API Node.js/Express
│   ├── config/             # Configuration (DB, Cloudinary)
│   ├── controllers/        # Logique métier
│   ├── middleware/         # Auth, validation, upload
│   ├── models/            # Modèles MongoDB
│   ├── routes/            # Routes API
│   └── socket/            # Gestion Socket.io
├── frontend/               # Application React
│   ├── src/
│   │   ├── components/    # Composants réutilisables
│   │   ├── pages/         # Pages de l'application
│   │   ├── stores/        # Gestion d'état Zustand
│   │   └── lib/           # Utilitaires et API
└── package.json           # Configuration workspace
```

## 🚨 Dépannage

### Erreur ERESOLVE
**✅ RÉSOLU** - Les versions des packages ont été alignées

### Port déjà utilisé
```bash
# Changer les ports dans les .env
# Backend: PORT=5001
# Frontend: VITE_API_URL=http://localhost:5001
```

### MongoDB non connecté
```bash
# Vérifier que MongoDB est démarré
# Ou utiliser MongoDB Atlas (cloud)
```

## 🔄 Prochaines Étapes

1. **Tester l'application** - Naviguer sur http://localhost:3000
2. **Configurer MongoDB** - Local ou Atlas
3. **Configurer Stripe** - Clés de test
4. **Configurer Cloudinary** - Pour les images
5. **Développer les fonctionnalités** - Propriétés, réservations, etc.

## 📞 Support

- 📧 **Email** : support@immopro.com
- 📚 **Documentation** : README.md complet
- 🐛 **Issues** : GitHub Issues

---

**🎉 Félicitations ! Votre application ImmoPro est prête à être développée !**
