# 🏠 ImmoPro - Plateforme Immobilière Moderne

Une application web complète de gestion immobilière avec système de réservation, messagerie temps réel et paiements intégrés.

## ✨ Fonctionnalités

### 🔐 Gestion des Utilisateurs
- **Inscription/Connexion** avec validation sécurisée
- **Profils utilisateurs** avec avatar et préférences
- **Rôles multiples** : Client, Propriétaire, Administrateur
- **Réinitialisation de mot de passe** par email

### 🏘️ Gestion des Propriétés
- **Ajout de propriétés** avec upload d'images multiples
- **Recherche avancée** avec filtres (prix, localisation, type, etc.)
- **Géolocalisation** avec cartes interactives
- **Galeries d'images** avec optimisation automatique
- **Statuts dynamiques** (Disponible, Réservé, Loué, Vendu)

### 📅 Système de Réservation
- **Réservation en ligne** avec calendrier interactif
- **Gestion des visites** et rendez-vous
- **Calcul automatique** des prix et taxes
- **Notifications** par email et en temps réel
- **Historique complet** des réservations

### 💬 Messagerie Temps Réel
- **Chat instantané** entre clients et propriétaires
- **Notifications push** avec Socket.io
- **Partage de fichiers** et images
- **Indicateurs de lecture** et de frappe
- **Conversations organisées** par propriété

### 💳 Système de Paiement
- **Intégration Stripe** pour les paiements sécurisés
- **Click to Pay** pour une expérience fluide
- **Gestion des remboursements** automatique
- **Historique des transactions** détaillé
- **Factures PDF** générées automatiquement

### 📊 Tableau de Bord
- **Statistiques en temps réel** pour les propriétaires
- **Graphiques interactifs** des performances
- **Gestion centralisée** des propriétés et réservations
- **Notifications** et alertes importantes

## 🛠️ Technologies Utilisées

### Backend
- **Node.js** + **Express.js** - Serveur API REST
- **MongoDB** + **Mongoose** - Base de données NoSQL
- **Socket.io** - Communication temps réel
- **JWT** - Authentification sécurisée
- **Stripe** - Traitement des paiements
- **Cloudinary** - Gestion des images
- **Nodemailer** - Envoi d'emails
- **Helmet** + **CORS** - Sécurité

### Frontend
- **React 19** + **Vite** - Interface utilisateur moderne
- **React Router** - Navigation SPA
- **Zustand** - Gestion d'état globale
- **React Query** - Cache et synchronisation des données
- **Tailwind CSS** - Styles utilitaires
- **Framer Motion** - Animations fluides
- **React Hook Form** - Gestion des formulaires
- **Lucide React** - Icônes modernes

### Design System
- **Radix UI** - Composants accessibles
- **Tailwind CSS** - Design system personnalisé
- **Responsive Design** - Adaptatif mobile-first
- **Dark Mode** - Support du mode sombre
- **Animations** - Micro-interactions élégantes

## 🚀 Installation et Configuration

### Prérequis
- Node.js (v18+)
- MongoDB (v5+)
- npm ou yarn

### 1. Cloner le projet
```bash
git clone <repository-url>
cd my-fullstack
```

### 2. Configuration Backend
```bash
cd backend
npm install

# Copier et configurer les variables d'environnement
cp .env.example .env
# Éditer .env avec vos configurations
```

### 3. Configuration Frontend
```bash
cd ../frontend
npm install

# Copier et configurer les variables d'environnement
cp .env.example .env
# Éditer .env avec vos configurations
```

### 4. Variables d'Environnement

#### Backend (.env)
```env
# Database
MONGODB_URI=mongodb://localhost:27017/immobilier_app

# JWT
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRES_IN=7d

# Cloudinary
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Stripe
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key

# Email
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password

# App
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:3000
```

#### Frontend (.env)
```env
VITE_API_URL=http://localhost:5000
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key
```

### 5. Démarrage
```bash
# Démarrer le backend et frontend simultanément
npm run dev

# Ou séparément :
# Backend
cd backend && npm run dev

# Frontend (nouveau terminal)
cd frontend && npm run dev
```

## 📁 Structure du Projet

```
my-fullstack/
├── backend/                 # API Node.js/Express
│   ├── config/             # Configuration (DB, Cloudinary)
│   ├── controllers/        # Logique métier
│   ├── middleware/         # Middlewares (auth, validation, upload)
│   ├── models/            # Modèles MongoDB/Mongoose
│   ├── routes/            # Routes API
│   ├── socket/            # Gestion Socket.io
│   └── bin/www            # Point d'entrée serveur
├── frontend/               # Application React
│   ├── public/            # Fichiers statiques
│   ├── src/
│   │   ├── components/    # Composants réutilisables
│   │   │   ├── ui/        # Composants UI de base
│   │   │   ├── layout/    # Layout et navigation
│   │   │   └── auth/      # Composants d'authentification
│   │   ├── pages/         # Pages de l'application
│   │   ├── stores/        # Gestion d'état (Zustand)
│   │   ├── lib/           # Utilitaires et API
│   │   └── styles/        # Styles globaux
└── package.json           # Configuration workspace
```

## 🎨 Design System

### Couleurs
- **Primary** : Bleu moderne (#0ea5e9)
- **Secondary** : Gris élégant (#64748b)
- **Accent** : Orange chaleureux (#f59e0b)
- **Success** : Vert (#22c55e)
- **Warning** : Jaune (#f59e0b)
- **Error** : Rouge (#ef4444)

### Typographie
- **Display** : Poppins (titres)
- **Body** : Inter (texte)
- **Responsive** : Tailles adaptatives

### Composants
- **Buttons** : 6 variantes avec animations
- **Cards** : Effets hover élégants
- **Forms** : Validation en temps réel
- **Modals** : Animations fluides
- **Notifications** : Toast personnalisés

## 🔧 Scripts Disponibles

### Workspace (racine)
```bash
npm run install-all    # Installer toutes les dépendances
npm run dev            # Démarrer backend + frontend
npm run build          # Build production
npm start              # Démarrer en production
```

### Backend
```bash
npm run dev            # Mode développement avec nodemon
npm start              # Mode production
npm run build          # Pas de build nécessaire
```

### Frontend
```bash
npm run dev            # Serveur de développement Vite
npm run build          # Build de production
npm run preview        # Prévisualiser le build
npm run lint           # Linter ESLint
```

## 🚀 Déploiement

### Backend (Railway/Heroku)
1. Configurer les variables d'environnement
2. Connecter MongoDB Atlas
3. Configurer Cloudinary et Stripe
4. Déployer depuis Git

### Frontend (Vercel/Netlify)
1. Configurer les variables d'environnement
2. Build automatique depuis Git
3. Redirection SPA configurée

## 🔐 Sécurité

- **Authentification JWT** avec refresh tokens
- **Validation des données** côté client et serveur
- **Protection CORS** configurée
- **Rate limiting** pour prévenir les abus
- **Sanitisation** des entrées utilisateur
- **Chiffrement** des mots de passe avec bcrypt
- **Headers de sécurité** avec Helmet

## 📱 Responsive Design

- **Mobile First** - Optimisé pour mobile
- **Breakpoints** : sm (640px), md (768px), lg (1024px), xl (1280px)
- **Navigation** adaptative avec menu hamburger
- **Images** optimisées pour tous les écrans
- **Touch** interactions pour mobile

## 🧪 Tests

```bash
# Tests backend
cd backend && npm test

# Tests frontend
cd frontend && npm test

# Tests e2e
npm run test:e2e
```

## 📈 Performance

- **Lazy Loading** des composants React
- **Image Optimization** avec Cloudinary
- **Caching** intelligent avec React Query
- **Code Splitting** automatique avec Vite
- **Compression** gzip/brotli
- **CDN** pour les assets statiques

## 🤝 Contribution

1. Fork le projet
2. Créer une branche feature (`git checkout -b feature/AmazingFeature`)
3. Commit les changements (`git commit -m 'Add AmazingFeature'`)
4. Push vers la branche (`git push origin feature/AmazingFeature`)
5. Ouvrir une Pull Request

## 📄 Licence

Ce projet est sous licence MIT. Voir le fichier `LICENSE` pour plus de détails.

## 👥 Équipe

- **Développeur Full-Stack** - Architecture et développement
- **UI/UX Designer** - Design et expérience utilisateur
- **DevOps** - Déploiement et infrastructure

## 📞 Support

Pour toute question ou support :
- 📧 Email : support@immopro.com
- 📱 Téléphone : +216 XX XXX XXX
- 💬 Chat : Disponible dans l'application

---

**ImmoPro** - Révolutionner l'immobilier avec la technologie moderne 🚀
