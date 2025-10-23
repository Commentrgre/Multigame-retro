# Multigame Retro - Plateforme de Jeux Multijoueurs

Une plateforme moderne de jeux multijoueurs classiques jouable en local et dans le navigateur. Construite avec Node.js, Express, Socket.IO et React.

## 🎮 Jeux Disponibles

- **Ludo** - Jeu de course classique pour 2-4 joueurs avec 4 pions par joueur
- **Tic-Tac-Toe** - Morpion pour 2 joueurs
- **Domino** - Jeu de dominos pour 2-4 joueurs
- **Pierre-Feuille-Ciseaux** - Best-of pour 2 joueurs

## 🚀 Démarrage Rapide

### Prérequis

- Node.js 18+ et npm/pnpm
- Un navigateur moderne (Chrome, Firefox, Safari, Edge)

### Installation

```bash
# Cloner ou créer le dossier du projet
cd multigame-retro

# Installer les dépendances
npm install:all
# ou manuellement:
cd server && npm install && cd ../client && npm install && cd ..
```

### Lancement en Développement

#### Option 1 : Lancement simultané (recommandé)

```bash
npm run dev
```

Cela démarre le serveur (port 4000) et le client (port 5173) en parallèle.

#### Option 2 : Lancement séparé

Terminal 1 - Serveur :
```bash
cd server
npm start
```

Terminal 2 - Client :
```bash
cd client
npm run dev
```

### Accès à l'Application

- **Développement** : http://localhost:5173
- **Serveur** : http://localhost:4000

## 📁 Structure du Projet

```
multigame-retro/
├── server/                    # Backend Node.js + Express + Socket.IO
│   ├── index.js              # Point d'entrée du serveur
│   ├── socketManager.js       # Gestion des événements WebSocket
│   ├── rooms.js              # Gestion des salles de jeu
│   ├── db.js                 # Persistance SQLite
│   ├── games/                # Logique des jeux
│   │   ├── ludo.js
│   │   ├── tictactoe.js
│   │   ├── domino.js
│   │   └── rps.js
│   └── package.json
│
├── client/                    # Frontend React + Redux
│   ├── src/
│   │   ├── App.jsx           # Composant principal
│   │   ├── main.jsx          # Point d'entrée
│   │   ├── store/            # Redux store
│   │   │   ├── store.js
│   │   │   └── slices/       # Redux slices
│   │   │       ├── lobbySlice.js
│   │   │       ├── roomSlice.js
│   │   │       └── gameSlice.js
│   │   ├── components/       # Composants React
│   │   │   ├── Lobby.jsx
│   │   │   ├── Room.jsx
│   │   │   ├── GameLoader.jsx
│   │   │   └── games/        # Composants de jeux
│   │   │       ├── LudoGame.jsx
│   │   │       ├── TicTacToeGame.jsx
│   │   │       ├── DominoGame.jsx
│   │   │       └── RPSGame.jsx
│   │   ├── api/
│   │   │   └── socket.js     # Client Socket.IO
│   │   └── styles/
│   │       └── App.css
│   └── package.json
│
├── tests/                     # Tests unitaires (Jest)
├── .github/workflows/         # CI/CD (GitHub Actions)
├── deploy/                    # Documentation de déploiement
└── README.md
```

## 🎯 Fonctionnalités

### Architecture

- **Backend Robuste** : Node.js avec Express et Socket.IO pour la communication temps réel
- **Autorité Serveur** : Toute la logique de jeu s'exécute côté serveur (anti-triche)
- **Synchronisation Temps Réel** : WebSocket pour les mises à jour instantanées
- **Persistance** : Base de données SQLite pour les statistiques et l'historique
- **Reconnexion Automatique** : Gestion des déconnexions/reconnexions

### Frontend

- **React 19** : Interface moderne et réactive
- **Redux Toolkit** : Gestion d'état centralisée
- **Tailwind CSS** : Design responsive et élégant
- **shadcn/ui** : Composants UI professionnels
- **Socket.IO Client** : Communication temps réel

### Multijoueur Local

- Création de rooms publiques et privées
- Jusqu'à 4 joueurs par partie
- Chat en temps réel (optionnel)
- Synchronisation d'état complète

## 🎲 Comment Jouer

### 1. Accéder à l'application

Ouvrez http://localhost:5173 dans votre navigateur.

### 2. Entrer un pseudo

Tapez votre nom d'utilisateur dans le champ "Pseudo".

### 3. Créer ou rejoindre une partie

- **Créer** : Sélectionnez un jeu et cliquez "Créer une partie"
- **Rejoindre** : Cliquez sur une partie disponible dans la liste

### 4. Attendre les autres joueurs

Attendez que suffisamment de joueurs rejoignent la room (minimum 2).

### 5. Démarrer la partie

Le créateur de la room peut démarrer la partie une fois que tous les joueurs sont prêts.

### 6. Jouer

Suivez les règles du jeu sélectionné et amusez-vous !

## 🔧 Configuration

### Variables d'Environnement

Créez un fichier `.env` à la racine du projet :

```env
# Serveur
PORT=4000
NODE_ENV=development

# Client
VITE_SERVER_URL=http://localhost:4000
```

## 📊 Règles des Jeux

### Ludo

- **Joueurs** : 2-4
- **Objectif** : Amener tous vos pions au home
- **Règles** :
  - Sortir un pion nécessite un 6
  - Capturer un pion ennemi le renvoie à la base
  - Safe zones autour des départs
  - Faire un 6 permet de rejouer

### Tic-Tac-Toe

- **Joueurs** : 2
- **Objectif** : Aligner 3 symboles
- **Règles** : Jeu classique du morpion

### Domino

- **Joueurs** : 2-4
- **Objectif** : Vider sa main
- **Règles** : Poser des dominos correspondant aux extrémités

### Pierre-Feuille-Ciseaux

- **Joueurs** : 2
- **Objectif** : Remporter 3 manches
- **Règles** : Jeu classique best-of-3

## 🧪 Tests

```bash
# Lancer les tests
npm run test

# Tests avec couverture
npm run test:coverage
```

## 📦 Build pour Production

```bash
# Build du client
cd client
npm run build

# Le serveur sert le client build
cd ../server
npm start
```

## 🚢 Déploiement

### Déploiement sur Railway

1. Créer un compte sur [Railway.app](https://railway.app)
2. Connecter votre repository GitHub
3. Configurer les variables d'environnement
4. Railway détecte automatiquement Node.js et démarre le serveur

Voir [deploy/railway.md](deploy/railway.md) pour les instructions détaillées.

### Déploiement sur Heroku

```bash
# Créer une app Heroku
heroku create multigame-retro

# Déployer
git push heroku main
```

## 🔐 Sécurité

- **Validation Côté Serveur** : Toutes les actions sont validées
- **Autorité Serveur** : Pas de confiance au client
- **CORS** : Configuré pour les domaines autorisés
- **Rate Limiting** : À implémenter pour éviter les abus

## 🐛 Dépannage

### Le serveur ne démarre pas

```bash
# Vérifier que le port 4000 est disponible
lsof -i :4000

# Ou utiliser un autre port
PORT=5000 npm start
```

### Le client ne se connecte pas au serveur

- Vérifier que le serveur est démarré sur le port 4000
- Vérifier la variable `VITE_SERVER_URL` dans le fichier `.env`
- Vérifier les erreurs dans la console du navigateur

### Les parties ne se synchronisent pas

- Vérifier la connexion WebSocket dans les outils de développement
- Vérifier les logs du serveur pour les erreurs

## 📝 Logs

### Serveur

Les logs du serveur s'affichent dans le terminal :

```
✅ Connecté au serveur
🎮 Room créée: <room-id>
👤 <username> a rejoint la room
🎲 Partie démarrée
🏆 Partie terminée
```

### Client

Les logs du client s'affichent dans la console du navigateur (F12).

## 🎨 Personnalisation

### Ajouter un nouveau jeu

1. Créer `server/games/mygame.js` avec la logique du jeu
2. Créer `client/src/components/games/MyGameComponent.jsx`
3. Ajouter le jeu à `GAMES` dans `Lobby.jsx`
4. Ajouter le cas dans `GameLoader.jsx`

### Modifier les couleurs

Éditer les variables CSS dans `client/src/App.css`.

## 🤝 Contribution

Les contributions sont bienvenues ! N'hésitez pas à :

1. Fork le projet
2. Créer une branche (`git checkout -b feature/AmazingFeature`)
3. Commit vos changements (`git commit -m 'Add some AmazingFeature'`)
4. Push vers la branche (`git push origin feature/AmazingFeature`)
5. Ouvrir une Pull Request

## 📄 Licence

Ce projet est sous licence MIT. Voir le fichier `LICENSE` pour plus de détails.

## 🙏 Remerciements

- [Socket.IO](https://socket.io/) pour la communication temps réel
- [React](https://react.dev/) pour l'interface utilisateur
- [Redux](https://redux.js.org/) pour la gestion d'état
- [Tailwind CSS](https://tailwindcss.com/) pour le design
- [shadcn/ui](https://ui.shadcn.com/) pour les composants

## 📞 Support

Pour toute question ou problème, veuillez ouvrir une issue sur GitHub.

---

**Bon jeu ! 🎮**

