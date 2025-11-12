# Configuration Email Gmail pour Mot de Passe Oublié

## 🔐 Génération d'un Mot de Passe d'Application Gmail

Pour que l'application puisse envoyer des emails via Gmail, vous devez créer un **Mot de passe d'application** :

### Étape 1 : Activer la validation en deux étapes
1. Allez sur https://myaccount.google.com/security
2. Cliquez sur **Validation en deux étapes**
3. Suivez les instructions pour l'activer si ce n'est pas déjà fait

### Étape 2 : Créer un mot de passe d'application
1. Allez sur https://myaccount.google.com/apppasswords
2. Connectez-vous avec votre compte Gmail (elamranimed84@gmail.com)
3. Dans "Sélectionner l'application", choisissez **"Autre (nom personnalisé)"**
4. Entrez : **"Cabinet Medical App"**
5. Cliquez sur **Générer**
6. Google affichera un mot de passe de 16 caractères (ex: `xxxx xxxx xxxx xxxx`)
7. **Copiez ce mot de passe** (sans les espaces)

### Étape 3 : Configurer le fichier .env
1. Ouvrez le fichier `backend/.env`
2. Remplacez `YOUR_GMAIL_APP_PASSWORD` par le mot de passe d'application généré :

```env
EMAIL_USER=elamranimed84@gmail.com
EMAIL_PASSWORD=xxxxxxxxxxxxxxxx
EMAIL_FROM=elamranimed84@gmail.com
```

**Important:** Utilisez le mot de passe d'application (16 caractères), PAS votre mot de passe Gmail habituel !

## 📧 Votre Nouveau Compte Admin

Un compte administrateur a été créé pour vous :

- **Nom:** Mohamed EL AMRANI
- **Email:** elamranimed84@gmail.com
- **Mot de passe:** plainPassword
- **Rôle:** Admin

## 🔄 Test de la Fonctionnalité

### 1. Tester "Mot de passe oublié"

1. Allez sur http://localhost:5173/login
2. Cliquez sur **"Mot de passe oublié?"**
3. Entrez votre email : `elamranimed84@gmail.com`
4. Cliquez sur **"Envoyer"**
5. Vérifiez votre boîte email Gmail
6. Cliquez sur le lien dans l'email
7. Entrez un nouveau mot de passe
8. Connectez-vous avec le nouveau mot de passe

### 2. Flux complet

```
┌─────────────────────┐
│  Page de Login      │
│                     │
│  [Mot de passe     │
│   oublié?]         │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│  Saisir Email       │
│                     │
│  [Envoyer]         │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│  Email envoyé       │
│  (vérifier inbox)   │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│  Clic sur lien      │
│  dans l'email       │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│  Nouveau mot        │
│  de passe           │
│  [Réinitialiser]   │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│  Connexion avec     │
│  nouveau mot        │
│  de passe           │
└─────────────────────┘
```

## 📝 Code Backend Déjà Implémenté

Le système est complètement fonctionnel avec :

### Routes configurées :
- `POST /api/auth/forgot-password` - Demande de réinitialisation
- `PUT /api/auth/reset-password/:resetToken` - Réinitialisation avec token

### Fonctionnalités :
- ✅ Génération de token sécurisé (crypto)
- ✅ Expiration du token après 10 minutes
- ✅ Envoi d'email avec lien de réinitialisation
- ✅ Template HTML professionnel pour l'email
- ✅ Validation du token
- ✅ Hachage sécurisé du nouveau mot de passe

## 🚀 Démarrage

1. **Configurer le mot de passe d'application Gmail** (voir ci-dessus)

2. **Démarrer le backend:**
```bash
cd backend
node server.js
```

3. **Démarrer le frontend:**
```bash
cd frontend
npm run dev
```

4. **Tester la fonctionnalité** avec votre email : elamranimed84@gmail.com

## ⚠️ Sécurité

- Le token de réinitialisation expire après **10 minutes**
- Le token est haché (SHA256) avant stockage en base
- Le mot de passe est haché avec bcrypt (10 rounds)
- Le lien de réinitialisation est à usage unique
- Le mot de passe d'application Gmail est différent du mot de passe du compte

## 📱 Format de l'Email Envoyé

```
Sujet: Réinitialisation de mot de passe

Bonjour Mohamed EL AMRANI,

Vous avez demandé la réinitialisation de votre mot de passe.

Cliquez sur le lien ci-dessous pour réinitialiser votre mot de passe:

[Réinitialiser le mot de passe]

Ce lien expirera dans 10 minutes.

Si vous n'avez pas demandé cette réinitialisation, veuillez ignorer cet email.

---
Cabinet Médical - Système de Gestion
```

## 🔧 Dépannage

### Email non reçu ?
- Vérifiez le dossier Spam/Courrier indésirable
- Vérifiez que le mot de passe d'application est correct
- Vérifiez les logs du backend pour voir les erreurs
- Assurez-vous que la validation en deux étapes est activée

### Erreur "Token invalide" ?
- Le token a peut-être expiré (10 minutes)
- Demandez un nouveau lien de réinitialisation

### Backend ne démarre pas ?
- Vérifiez que MongoDB est lancé
- Vérifiez le fichier `.env`
- Vérifiez les logs pour les erreurs

## 📞 Support

En cas de problème, vérifiez :
1. La console du backend pour les erreurs
2. La console du navigateur (F12)
3. Que tous les services sont démarrés (MongoDB, Backend, Frontend)
