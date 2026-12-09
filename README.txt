BALEDI — PWA (Super Admin + Gestion scolaire)
=============================================

FICHIERS À DÉPOSER (tous à la RACINE du dépôt GESTION-SCOLAIRE-BALEDI, sauf les icônes) :

  index.html                          <- BALEDI SUPER ADMIN (identique à votre INDEX_PWA_MODIFIE.html)
  BALEDI_GESTION_SCOLAIRE-7.html      <- BALEDI GESTION SCOLAIRE (votre fichier + 3 lignes dans <head>)
  manifest-admin.json
  manifest.json
  sw.js                               <- un seul Service Worker pour les deux applications
  README.txt
  icons/baledi-admin-192.png
  icons/baledi-admin-512.png
  icons/baledi-ecole-192.png
  icons/baledi-ecole-512.png

POINTS À RESPECTER
- GitHub Pages distingue majuscules et minuscules : "INDEX.HTML" n'est PAS servi comme page d'accueil.
  Le fichier d'accueil doit s'appeler index.html (minuscules).
- Dans BALEDI SUPER ADMIN > Paramètres > "Fichier école", écrire exactement : BALEDI_GESTION_SCOLAIRE-7.html
  (sinon les liens ?school=... générés pointeront vers un fichier inexistant).
- Ne renommez pas manifest.json, manifest-admin.json ni sw.js : les pages les appellent par ces noms.

DÉPÔT DEPUIS ANDROID (Chrome, navigateur en "Version pour ordinateur" recommandé)
1. Ouvrir github.com > dépôt GESTION-SCOLAIRE-BALEDI.
2. Add file > Upload files : choisir index.html, BALEDI_GESTION_SCOLAIRE-7.html, manifest.json,
   manifest-admin.json, sw.js, README.txt. Si un ancien fichier du même nom existe, il est remplacé.
   Commit changes.
3. Dossier icons : Add file > Create new file, nom : icons/LISEZMOI.txt (contenu : x), Commit.
   Ouvrir ensuite le dossier icons, puis Add file > Upload files : choisir les 4 PNG. Commit.
4. Attendre 1 à 2 minutes (GitHub Pages), puis ouvrir les liens en HTTPS.

INSTALLER
- Super Admin : https://VOTRE-COMPTE.github.io/GESTION-SCOLAIRE-BALEDI/index.html > menu Chrome > Installer l'application.
- École : ouvrir d'abord le lien fourni par le Super Admin (avec ?school=...), se connecter une fois, puis Installer.
  Le lien contenant ?school est mémorisé par l'application (BALEDI_SCHOOL_SLUG) ; l'icône installée l'utilise ensuite.

MISE À JOUR
- Pages : toujours rechargées depuis Internet quand il y a du réseau, copie en cache sinon.
- Pour forcer le renouvellement des fichiers en cache : dans sw.js, changer  const VERSION = 'v1';  en 'v2'.

LIMITES
- Hors ligne : seules les pages déjà visitées s'ouvrent. Tout ce qui dépend de Firebase exige Internet.
- Firebase (base, authentification) n'est jamais mis en cache ni intercepté par le Service Worker.
