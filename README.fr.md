# codebeacon — plugin Claude Code

*English version: [README.md](README.md)*

Les balises de code (code beacons) rendent un code source navigable avec une simple recherche
plein texte. Ce sont quelques commentaires bien choisis qui suivent le manifeste
[codebeacon.org](https://codebeacon.org) :

```
// HOWTO Authorization: Where the password is hashed
// RULE  SPEC_AUTH_03: Users must re-authenticate after 30 min of inactivity
// TEST  SPEC_AUTH_03: Verifies session expiry triggers re-authentication
```

- `HOWTO` est technique : où un sujet est géré et peut être ajusté.
- `RULE` est fonctionnelle : elle implémente la règle métier `SPEC_AUTH_03` écrite dans vos specs.
- `TEST` pointe vers le test qui vérifie cette règle.
- Une balise apparaît **une seule fois** dans le code, et les balises restent **rares** et utiles.

Ce plugin donne à Claude Code le manifeste sous forme de skill, trois commandes, un hook, et un
vérificateur sans dépendance que vous copiez dans votre dépôt pour que la CI fasse respecter les
règles sans le plugin.

## Installation

Depuis une marketplace (le dépôt est sa propre marketplace) :

```
claude plugin marketplace add https://github.com/cedricddesigns/codebeacon.git
claude plugin install codebeacon@codebeacon
```

Ou depuis un clone local, pour le développement :

```
claude --plugin-dir c:/repos/codebeacon
```

Nécessite Node >= 18 (déjà requis par Claude Code).

## Contenu

| Composant | Rôle |
|-----------|------|
| Skill `codebeacon` | Chargé quand Claude pose, modifie, cherche ou relit des balises, ou après avoir résolu un problème difficile qui mérite d'être marqué. Contient le manifeste ([EN](skills/codebeacon/manifesto.md), [FR](skills/codebeacon/manifesto.fr.md)) et les règles de travail. |
| `/codebeacon:init` | Prépare un dépôt : `codebeacon.json`, dossier de specs, copie locale du vérificateur, job CI (GitHub Actions ou GitLab CI), surlignage VS Code, section CLAUDE.md. |
| `/codebeacon:lint` | Lance le vérificateur et explique chaque violation. |
| `/codebeacon:audit` | Passe en revue commentaires et balises existants : garder, reformater, rétrograder, fusionner, promouvoir ; rédige les règles de spec manquantes. |
| Hook `PostToolUse` | Après chaque Edit/Write dans un projet qui possède un `codebeacon.json`, relance le vérificateur et renvoie les violations à Claude. Silencieux sinon. |
| `scripts/check_beacons.js` | Le vérificateur. À copier dans votre dépôt (`/codebeacon:init` le fait). |
| `templates/` | `codebeacon.json`, README de specs, jobs CI, réglages VS Code. |
| `_Specifications/` | Les règles que le code de ce dépôt implémente (voir plus bas). |

## Le vérificateur

```
node _Specifications/check_beacons.js            # depuis la racine du dépôt
node scripts/check_beacons.js --root ../mon-depot  # depuis ce plugin
```

Sortie : `fichier:ligne: [CHECK] message`, une par violation. Code de sortie 0 = propre, 1 = violations, 2 = erreur de configuration.

| Contrôle | Règle |
|----------|-------|
| `FORMAT` | `// RULE ID: description` et `// TEST ID: description` (ID en majuscules, deux-points, description non vide) ; `// HOWTO [Groupe:] description`. Une description ne doit pas commencer par un autre marqueur de commentaire (ancien format `// HOWTO // REGLE ...`). |
| `ORPHAN` | Tout ID `RULE` / `TEST` existe comme titre `## ID` (ou `### ID — titre`) dans un fichier Markdown de premier niveau du dossier de specs. |
| `UNIQUE` | Un ID apparaît une fois par type ; un texte `HOWTO` apparaît une fois (casse et espaces ignorés). |
| `COVERAGE` | Chaque ID de spec a sa balise `RULE` dans le code. |

Configuration, `codebeacon.json` à la racine du dépôt (toutes les clés sont optionnelles) :

```json
{
  "specDir": "_Specifications",
  "srcDirs": ["."],
  "extensions": [".js", ".ts", ".java", ".cs", ".php", ".py", ".html", "..."],
  "exclude": ["**/node_modules/**", "**/dist/**", "**/*.min.js"],
  "markers": ["//", "#", "--", "<!--", "/*", "*", ";"],
  "types": { "HOWTO": "free", "RULE": "id", "TEST": "id" },
  "coverageType": "RULE",
  "idPattern": "[A-Z][A-Z0-9]*(?:_[A-Z0-9]+)+"
}
```

`types` associe un type de balise à `id` (porte un identifiant de règle) ou `free` (groupe optionnel +
description). Ajoutez les vôtres, par exemple `"REGLE": "id"` pour une équipe française ou `"PROMPT": "free"`.
Les traductions des specs vont dans un sous-dossier de `specDir` (par exemple `fr/`) : seuls les
fichiers de premier niveau définissent les IDs, les mêmes titres peuvent donc être repris dans la traduction.

Notes sur les valeurs par défaut : une clé définie remplace la valeur par défaut en bloc (listez
toutes les exclusions voulues). `**/check_beacons.js` est exclu par défaut pour qu'une copie du
vérificateur ne propage jamais les IDs de règles de ce dépôt dans le vôtre. `'` (Visual Basic) n'est
pas un marqueur par défaut car il transformerait les chaînes littérales en balises : l'ajouter à
`markers` pour un projet VB.

## Ce dépôt suit son propre manifeste

Le vérificateur et le hook portent des balises `// RULE CHECK_*` / `// RULE HOOK_*`, les tests les
balises `// TEST` correspondantes, et les règles sont rédigées dans [_Specifications/](_Specifications/)
(français : [_Specifications/fr/](_Specifications/fr/)). `npm test` lance les tests unitaires, puis le
vérificateur sur ce dépôt. Il sert aussi d'exemple concret de code lié à ses spécifications.

## Projet exemple

[ajapsms](https://github.com/cedricddesigns/ajapsms) est l'exemple de référence : une passerelle SMS
Android (Java) et son back-end Google Apps Script, tous deux listés dans `srcDirs`. Cinq groupes
de règles dans `_Specifications/` (anglais) avec une traduction `fr/`, des balises `HOWTO` à côté
des `RULE`, une copie locale du vérificateur et le workflow GitHub Actions issu de `templates/`.

## Fichiers de spec

Un fichier Markdown par groupe de règles, un titre par règle :

```markdown
## SPEC_AUTH_03 — Ré-authentification après inactivité

L'utilisateur doit se ré-authentifier après 30 minutes d'inactivité. ...
```

Voir [templates/spec-README.md](templates/spec-README.md).

## Développement

```
npm test
```

## Licence

MIT.
