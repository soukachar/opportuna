Opportuna — Suivi des stages et des missions freelance

Opportuna permet de suivre ses candidatures à des stages à distance et ses propositions freelance en développement web. La version locale enregistre les fiches et les modèles de messages dans SQLite.

Démarrage rapide

Utilisez Node.js 22.23.2 ou 24 avec npm. Le projet utilise le module intégré node:sqlite. Aucune installation séparée de SQLite ou de dépendances npm n’est nécessaire.

Téléchargez et décompressez le projet, ou clonez ce dépôt.

Ouvrez le dossier contenant package.json dans VS Code.

Exécutez ces commandes dans le terminal.

node -v
npm run dev

Ouvrez Opportuna sur localhost et laissez le terminal ouvert.

Pour arrêter le serveur, appuyez sur Ctrl + C. Relancez npm run dev après une modification du code pour reconstruire les fichiers servis.

Utilisation

Tableau de bord — Consultez les candidatures envoyées, les réponses reçues, les refus et les missions en cours. Un refus compte aussi comme une réponse.

Opportunités — Ajoutez une fiche avec le poste ou la mission, l’entreprise ou le client, la plateforme, le lien, les dates, le statut, la priorité, le montant, les technologies et vos notes. Cliquez sur une fiche pour la modifier.

Filtres — Combinez statut, priorité, technologie et plateforme. Séparez les technologies par des virgules, par exemple Java, Spring Boot, Angular.

Relances — Choisissez une date de suivi pour repérer les échéances du jour et les retards.

Modèles — Créez, modifiez et copiez vos propositions et messages de relance.

Au premier lancement, des exemples illustrent le tableau de bord. Cliquez sur Masquer les exemples pour commencer avec une liste vide. L’enregistrement de votre première fiche les remplace également.

Stockage SQLite

Au démarrage, dev.js ouvre ou crée le fichier opportuna.sqlite à la racine du projet. Lors du premier appel à /api/data, le serveur crée automatiquement la table suivante.

CREATE TABLE IF NOT EXISTS tracker (
    id INTEGER PRIMARY KEY,
    rev INTEGER,
    data TEXT
);

L’application conserve l’ensemble du tableau de bord dans une seule ligne.

Colonne

Rôle

id

Identifiant fixe égal à 1

rev

Numéro de révision incrémenté à chaque enregistrement

data

Document JSON contenant notamment les fiches (rows) et les modèles (templates)

Le navigateur lit les données avec GET /api/data et envoie les modifications avec POST /api/data. Si un autre onglet a déjà enregistré une nouvelle révision, le serveur renvoie le code HTTP 409 pour éviter d’écraser ses modifications. Copiez vos changements en cours avant d’actualiser la page.

Vérifier la sauvegarde

Créez une fiche de test et enregistrez-la. Arrêtez le serveur, relancez-le depuis le même dossier et actualisez la page. La fiche doit réapparaître.

Pour consulter la révision et le nombre de fiches sans afficher les notes, ouvrez la base dans un outil SQLite et exécutez cette requête après le premier enregistrement.

SELECT rev, json_array_length(data, '$.rows') AS nombre_opportunites
FROM tracker
WHERE id = 1;

Sauvegarder ses données et protéger sa vie privée

Arrêtez le serveur avant de copier opportuna.sqlite dans un dossier privé en dehors du dépôt. Pour restaurer une copie, arrêtez le serveur, conservez une copie du fichier actuel, puis remettez la sauvegarde à sa place.

Gardez cette règle dans .gitignore pour exclure la base et ses fichiers auxiliaires.

*.sqlite*

Avant de publier, vérifiez que la première commande indique la règle d’exclusion et que la seconde ne liste aucun fichier.

git check-ignore -v opportuna.sqlite
git ls-files -- "*.sqlite*"

Si la seconde commande affiche un fichier, il est déjà suivi par Git. Retirez-le de l’index avant de publier.

Démonstration sur GitHub Pages

Avec le correctif GitHub Pages, la démo sur github.io conserve les données dans le localStorage du navigateur. Utilisez des exemples fictifs pour cette démonstration. Les données de la démo ne se synchronisent pas avec SQLite et peuvent disparaître si vous effacez les données du navigateur.

Pour utiliser votre base SQLite, lancez toujours le serveur local et ouvrez http://localhost:5173.

Structure du projet

Fichier

Fonction

index.html, style.css

Structure et mise en page adaptée aux écrans mobiles

app.js, icons.js

Interface JavaScript et icônes Lucide

dev.js

Serveur HTTP local et connexion SQLite

server.js

API de lecture et d’enregistrement

build.js

Génération des fichiers dans dist/

drizzle/0001_tracker.sql
## 🗄️ Database – SQLite

Opportuna uses SQLite for local data persistence through
the built-in Node.js `node:sqlite` module.

### Database features

- Automatic database creation
- Persistent storage of applications and freelance opportunities
- Storage of reusable message templates
- Data retrieval through REST API endpoints
- Protection against conflicting updates

### Database structure

| Column | Type | Description |
|--------|------|-------------|
| id | INTEGER | Primary key |
| rev | INTEGER | Revision number |
| data | TEXT | Application data stored as JSON |

### Database configuration

The `opportuna.sqlite` file is automatically created
when the application starts.

No additional database installation is required.

### Data privacy

The SQLite database is excluded from version control
using `.gitignore` to protect personal information.

### GitHub Pages

The GitHub Pages demo uses localStorage, while the
local Node.js application uses SQLite.

Définition de la table SQLite

LICENSE-icons

Licence des icônes Lucide
