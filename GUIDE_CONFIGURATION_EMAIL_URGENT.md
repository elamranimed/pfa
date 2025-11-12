# 🔧 CONFIGURATION URGENTE - Email Gmail

## ⚠️ PROBLÈME ACTUEL
L'erreur `ECONNREFUSED 127.0.0.1:587` signifie que l'application ne peut pas se connecter au serveur SMTP de Gmail.

## ✅ SOLUTION EN 5 MINUTES

### Étape 1 : Générer un Mot de Passe d'Application Gmail

1. **Ouvrez ce lien directement :**
   👉 https://myaccount.google.com/apppasswords

2. **Si le lien ne fonctionne pas :**
   - Allez sur https://myaccount.google.com
   - Cliquez sur **"Sécurité"** dans le menu de gauche
   - Cherchez **"Validation en deux étapes"**
   - **IMPORTANT:** Si elle n'est pas activée, activez-la d'abord !
   - Une fois activée, retournez dans Sécurité
   - Cherchez **"Mots de passe des applications"**

3. **Création du mot de passe :**
   - Sélectionnez "Autre (nom personnalisé)"
   - Tapez : **Cabinet Medical**
   - Cliquez sur **Générer**
   - Gmail affichera un mot de passe de 16 caractères comme :
     ```
     xxxx xxxx xxxx xxxx
     ```

4. **COPIEZ CE MOT DE PASSE** (enlevez les espaces)

### Étape 2 : Configurer le Fichier .env

1. Ouvrez le fichier : `backend/.env`

2. Trouvez cette ligne :
   ```env
   EMAIL_PASSWORD=
   ```

3. Collez le mot de passe d'application (sans espaces) :
   ```env
   EMAIL_PASSWORD=abcdabcdabcdabcd
   ```

4. **SAUVEGARDEZ** le fichier

### Étape 3 : Redémarrer le Backend

Dans le terminal backend, appuyez sur **Ctrl+C** pour arrêter le serveur, puis relancez :

```bash
node server.js
```

### Étape 4 : Tester

1. Allez sur http://localhost:5173/forgot-password
2. Entrez votre email : **elamranimed84@gmail.com**
3. Cliquez sur "Envoyer le lien"
4. Vérifiez votre boîte Gmail

## 📧 Alternative : Utiliser Mailtrap (Pour Tests)

Si vous voulez tester sans configurer Gmail :

1. **Inscrivez-vous sur Mailtrap (gratuit) :**
   👉 https://mailtrap.io

2. **Dans votre inbox Mailtrap, copiez les identifiants SMTP**

3. **Modifiez le fichier `backend/.env` :**
   ```env
   EMAIL_SERVICE=
   EMAIL_HOST=sandbox.smtp.mailtrap.io
   EMAIL_PORT=2525
   EMAIL_USER=votre_username_mailtrap
   EMAIL_PASSWORD=votre_password_mailtrap
   EMAIL_FROM=noreply@cabinet.ma
   ```

4. **Redémarrez le backend**

Mailtrap interceptera tous les emails - vous pourrez les voir dans leur interface web.

## 🔍 Vérification de Configuration Gmail

### Checklist :
- [ ] Validation en 2 étapes activée sur Gmail
- [ ] Mot de passe d'application généré
- [ ] Mot de passe copié dans `.env` (sans espaces)
- [ ] Fichier `.env` sauvegardé
- [ ] Backend redémarré
- [ ] Aucune erreur dans les logs du backend

## 🐛 Dépannage

### Erreur "Invalid login"
- Le mot de passe d'application est incorrect
- Utilisez le mot de passe d'APPLICATION, pas votre mot de passe Gmail normal

### Erreur "ECONNREFUSED"
- Problème de connexion réseau
- Vérifiez votre connexion Internet
- Vérifiez que le port 587 n'est pas bloqué par un pare-feu

### Email non reçu
- Vérifiez le dossier Spam
- Attendez quelques minutes
- Vérifiez les logs du backend pour voir si l'email a été envoyé

## 📝 Configuration Actuelle

Votre fichier `.env` doit ressembler à ceci :

```env
PORT=5000
NODE_ENV=development

MONGODB_URI=mongodb://localhost:27017/gestion-cabinet-medicale

JWT_SECRET=your_super_secret_jwt_key_change_this_in_production_123456789
JWT_EXPIRE=7d
JWT_REFRESH_SECRET=your_super_secret_refresh_token_key_change_this_in_production_987654321
JWT_REFRESH_EXPIRE=30d

RESET_PASSWORD_EXPIRE=600000

EMAIL_SERVICE=gmail
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=elamranimed84@gmail.com
EMAIL_PASSWORD=VOTRE_MOT_DE_PASSE_DAPPLICATION_ICI
EMAIL_FROM=elamranimed84@gmail.com

FRONTEND_URL=http://localhost:5173

RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=1000
```

## 🎯 Test Rapide

Une fois configuré, testez avec cette commande dans le terminal backend :

```bash
node -e "const nodemailer = require('nodemailer'); const transporter = nodemailer.createTransport({service:'gmail',auth:{user:'elamranimed84@gmail.com',pass:'VOTRE_MOT_DE_PASSE'}}); transporter.verify((err,success)=>{if(err) console.log('❌ Erreur:',err); else console.log('✅ Configuration email OK!')});"
```

Remplacez `VOTRE_MOT_DE_PASSE` par votre mot de passe d'application.

## 💡 Conseil Important

**NE PARTAGEZ JAMAIS votre mot de passe d'application !**  
Si vous devez partager le projet, ajoutez `.env` dans `.gitignore` et créez un fichier `.env.example` avec des valeurs factices.
