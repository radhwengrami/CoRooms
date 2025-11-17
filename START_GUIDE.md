# 🚀 Guide de Démarrage - ImmoPro

## ⚡ Démarrage Rapide (2 minutes)

### 1. Vérifier les Ports
- **Backend** : Port 5001 (configuré dans `backend/.env`)
- **Frontend** : Port 5173 (automatique Vite)
- **API URL** : http://localhost:5001 (configuré dans `frontend/.env`)

### 2. Démarrer les Serveurs

#### Terminal 1 - Backend
```bash
cd backend
npm run dev
```
✅ Vous devriez voir : `🚀 Serveur démarré sur le port 5001`

#### Terminal 2 - Frontend  
```bash
cd frontend
npm run dev
```
✅ Vous devriez voir : `Local: http://localhost:5173/`

### 3. Vérifier le Fonctionnement

1. **Ouvrir** : http://localhost:5173
2. **Tester l'API** : http://localhost:5001/api/health
3. **Console Browser** : Vérifier les logs de debug API

## 🔧 Résolution des Problèmes

### Erreur: `net::ERR_FAILED`
**Cause** : Le frontend ne peut pas se connecter au backend

**Solutions** :
1. Vérifier que le backend fonctionne sur le port 5001
2. Vérifier que `frontend/.env` contient `VITE_API_URL=http://localhost:5001`
3. Redémarrer le frontend après modification du `.env`

### Erreur: `Port already in use`
**Solution** :
```bash
# Arrêter tous les processus Node.js
taskkill /f /im node.exe

# Redémarrer les serveurs
npm run dev
```

### Variables d'environnement non prises en compte
**Solution** :
1. Redémarrer le serveur Vite après modification du `.env`
2. Vérifier que le fichier `.env` est à la racine du dossier frontend
3. Les variables doivent commencer par `VITE_`

## 📁 Configuration Actuelle

### Backend (.env)
```env
PORT=5001
MONGODB_URI=mongodb://localhost:27017/immobilier_app
JWT_SECRET=your_super_secret_jwt_key_here
CLIENT_URL=http://localhost:5173
```

### Frontend (.env)
```env
VITE_API_URL=http://localhost:5001
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_...
```

## 🌐 URLs de l'Application

- **Application** : http://localhost:5173
- **API Backend** : http://localhost:5001
- **API Health** : http://localhost:5001/api/health
- **API Docs** : http://localhost:5001/api (page d'accueil API)

## ✅ Checklist de Démarrage

- [ ] Backend démarré sur port 5001
- [ ] Frontend démarré sur port 5173  
- [ ] Variables d'environnement configurées
- [ ] MongoDB connecté (optionnel pour les tests)
- [ ] Console browser sans erreurs

## 🎯 Fonctionnalités Testables

1. **Navigation** - Parcourir les pages
2. **Inscription** - Créer un compte utilisateur
3. **Connexion** - Se connecter avec les identifiants
4. **Interface** - Tester le design responsive

---

**🎉 Une fois ces étapes complétées, votre application ImmoPro est prête !**
