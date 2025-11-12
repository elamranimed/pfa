# 🚀 Quick Start Guide

## ⚡ Démarrage Rapide (5 minutes)

### 1️⃣ Installation des dépendances

```bash
cd backend
npm install
```

### 2️⃣ Configuration

Le fichier `.env` est déjà configuré avec des valeurs par défaut.

**Important:** Pour l'envoi d'emails, configurez ces variables dans `.env`:

```env
EMAIL_USER=votre_email@gmail.com
EMAIL_PASSWORD=votre_mot_de_passe_application
```

### 3️⃣ Démarrer MongoDB

Assurez-vous que MongoDB est en cours d'exécution:

```bash
mongod
```

Ou utilisez MongoDB Atlas (cloud) et modifiez `MONGODB_URI` dans `.env`

### 4️⃣ Initialiser la base de données

```bash
npm run seed
```

Cela créera des comptes de test:

- **Admin:** admin@cabinet.com / admin123456
- **Médecin:** doctor@cabinet.com / doctor123456
- **Secrétaire:** secretary@cabinet.com / secretary123456

### 5️⃣ Démarrer le serveur

```bash
npm run dev
```

Le serveur démarre sur: `http://localhost:5000`

---

## ✅ Vérification

Testez que tout fonctionne:

```bash
# Test de base
curl http://localhost:5000

# Login Admin
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@cabinet.com","password":"admin123456"}'
```

---

## 📁 Structure du Projet

```
backend/
├── config/          # Configuration (DB)
├── controllers/     # Logique métier
├── middleware/      # Auth, validation, erreurs
├── models/          # Modèles Mongoose
├── routes/          # Routes Express
├── utils/           # Utilitaires (JWT, Email, Seed)
├── server.js        # Point d'entrée
├── .env             # Variables d'environnement
└── package.json     # Dépendances
```

---

## 🎯 Prochaines Étapes

1. **Testez l'API** avec Postman ou Thunder Client

   - Voir `API_GUIDE.md` pour tous les endpoints

2. **Personnalisez** les données de seed dans `utils/seed.js`

3. **Configurez l'email** pour les fonctionnalités de mot de passe oublié

4. **Développez le frontend** en utilisant les APIs

---

## 🔧 Scripts Disponibles

```bash
npm start        # Démarre en production
npm run dev      # Démarre en développement (auto-reload)
npm run seed     # Initialise la base de données
```

---

## 🌐 URLs Principales

- **API Base:** http://localhost:5000
- **API Docs:** Voir README.md et API_GUIDE.md
- **MongoDB:** mongodb://localhost:27017/gestion-cabinet-medicale

---

## 💡 Conseils

### Pour le développement:

- Utilisez `npm run dev` pour le hot-reload
- Installez MongoDB Compass pour visualiser la base de données
- Utilisez Postman pour tester les APIs

### Pour la production:

- Changez tous les secrets dans `.env`
- Configurez CORS selon votre domaine frontend
- Utilisez MongoDB Atlas pour la base de données
- Configurez un vrai service d'email (Gmail, SendGrid, etc.)

---

## 🐛 Problèmes Courants

### MongoDB ne démarre pas

```bash
# Windows
net start MongoDB

# macOS
brew services start mongodb-community

# Linux
sudo systemctl start mongod
```

### Port 5000 déjà utilisé

Changez `PORT=5000` dans `.env` vers un autre port

### Erreur de connexion MongoDB

Vérifiez que MongoDB est démarré et que `MONGODB_URI` est correct

---

## 📚 Documentation Complète

- **README.md** - Documentation générale
- **API_GUIDE.md** - Guide complet des APIs avec exemples
- **.env.example** - Variables d'environnement

---

## 🎉 C'est Tout !

Votre backend est maintenant prêt. Commencez à développer votre frontend !

**Questions?** Consultez la documentation ou les commentaires dans le code.
