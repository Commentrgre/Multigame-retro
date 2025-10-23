# Guide de Démarrage Rapide - Multigame Retro

## 🎮 Qu'est-ce que c'est ?

**Multigame Retro** est une plateforme de jeux multijoueurs classiques jouable directement dans votre navigateur. Vous pouvez jouer en local avec vos amis sur le même réseau.

### Jeux disponibles :
- 🎲 **Ludo** - Jeu de course pour 2-4 joueurs
- ⭕ **Tic-Tac-Toe** - Morpion pour 2 joueurs
- 🀄 **Domino** - Jeu de dominos pour 2-4 joueurs
- ✋ **Pierre-Feuille-Ciseaux** - Best-of pour 2 joueurs

## ⚡ Démarrage en 3 Étapes

### Étape 1 : Installation

```bash
cd multigame-retro
npm install:all
```

Cela installe toutes les dépendances du serveur et du client.

### Étape 2 : Lancement

```bash
npm run dev
```

Cela démarre automatiquement :
- ✅ Le serveur sur http://localhost:4000
- ✅ Le client sur http://localhost:5173

### Étape 3 : Jouer

1. Ouvrez http://localhost:5173 dans votre navigateur
2. Entrez votre pseudo
3. Créez une partie ou rejoignez-en une existante
4. Attendez que d'autres joueurs rejoignent
5. Démarrez la partie et amusez-vous !

## 🎯 Utilisation Détaillée

### Créer une Partie

1. **Entrez votre pseudo** dans le champ en haut
2. **Sélectionnez un jeu** parmi les 4 disponibles
3. **Cliquez "Créer une partie"**
4. **Partagez le lien** avec vos amis ou attendez qu'ils rejoignent

### Rejoindre une Partie

1. **Entrez votre pseudo**
2. **Consultez la liste** des parties disponibles
3. **Cliquez "Rejoindre"** sur la partie de votre choix
4. **Attendez le démarrage**

### Jouer

Les règles varient selon le jeu :

#### Ludo
- Lancez le dé en cliquant le bouton
- Sélectionnez un pion à déplacer
- Premier à avoir tous les pions au home gagne

#### Tic-Tac-Toe
- Cliquez sur une case vide
- Alignez 3 symboles pour gagner

#### Domino
- Posez un domino qui correspond aux extrémités
- Premier à vider sa main gagne

#### Pierre-Feuille-Ciseaux
- Choisissez votre coup
- Premier à 3 victoires gagne

## 🔧 Dépannage

### Le serveur ne démarre pas

```bash
# Vérifier que le port 4000 est libre
lsof -i :4000

# Si occupé, utiliser un autre port
PORT=5000 npm run dev
```

### Le client ne se connecte pas

1. Vérifier que le serveur est bien démarré
2. Vérifier la console du navigateur (F12) pour les erreurs
3. Essayer de rafraîchir la page

### Les autres joueurs ne voient pas mes mouvements

- Vérifier la connexion Internet
- Vérifier que vous êtes dans la même room
- Essayer de vous reconnecter

## 📱 Jouer sur Plusieurs Appareils

Pour jouer avec d'autres personnes sur le même réseau :

1. **Trouvez l'adresse IP** de votre ordinateur :
   ```bash
   # Sur Mac/Linux
   ifconfig | grep "inet "
   
   # Sur Windows
   ipconfig
   ```

2. **Partagez l'adresse** avec vos amis :
   ```
   http://<votre-ip>:5173
   ```

3. **Ils peuvent accéder** à la plateforme depuis leur navigateur

## 📚 Structure du Projet

```
multigame-retro/
├── server/          # Backend (Node.js + Socket.IO)
├── client/          # Frontend (React + Redux)
├── README.md        # Documentation complète
└── start.sh         # Script de démarrage
```

## 🚀 Commandes Utiles

```bash
# Démarrer en développement
npm run dev

# Démarrer le serveur uniquement
npm run start:server

# Démarrer le client uniquement
npm run start:client

# Build pour production
npm run build:client

# Lancer les tests
npm run test
```

## 🌐 Déploiement

Pour déployer sur Internet (au lieu de jouer en local) :

1. **Créer un compte** sur [Railway.app](https://railway.app)
2. **Connecter votre repository** GitHub
3. **Déployer** automatiquement

Voir `README.md` pour les instructions détaillées.

## 💡 Conseils

- 🎮 Jouez avec vos amis en local pour une meilleure expérience
- 🔊 Utilisez un microphone pour communiquer
- 🎯 Essayez tous les jeux pour trouver vos préférés
- 📊 Les statistiques sont sauvegardées localement

## 🆘 Besoin d'Aide ?

- Consultez `README.md` pour la documentation complète
- Vérifiez les logs du serveur pour les erreurs
- Ouvrez les outils de développement du navigateur (F12)

## 🎉 Bon Jeu !

Amusez-vous bien avec Multigame Retro ! 🎮

---

**Questions ?** Consultez le README.md pour plus de détails.

