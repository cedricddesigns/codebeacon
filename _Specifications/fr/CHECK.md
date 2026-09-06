# CHECK — Le vérificateur de balises

> Le format des balises suit le manifeste [codebeacon.org](https://codebeacon.org).
> Code : `scripts/check_beacons.js`. Tests : `tests/check_beacons.test.js`.

---

## CHECK_SPEC_01 — Un ID de spec est un titre Markdown de niveau 2 ou plus

`## ID` ou `### ID — titre` (un texte peut suivre l'ID après une espace, `:`, `—`, `–` ou `-`).
L'ID doit respecter `idPattern` (par défaut : mots en majuscules reliés par des underscores, au
moins un underscore, ex. `SPEC_AUTH_03`). Les titres de niveau 1 (`# ID`) sont des titres, pas des règles.

---

## CHECK_SPEC_02 — Seuls les fichiers de spec de premier niveau définissent des IDs

Seuls les `*.md` directement dans `specDir` sont lus. Les sous-dossiers (`fr/`, `de/`...) contiennent
des traductions et peuvent reprendre les mêmes titres sans créer de doublons.

---

## CHECK_SCAN_01 — Une ligne de balise est un marqueur de commentaire suivi d'un type

Expression régulière : un des `markers` (par défaut `//`, `#`, `--`, `<!--`, `/*`, `*`, `;`), des
espaces optionnelles, un des `types` configurés comme mot entier, puis le reste de la ligne
(`-->` ou `*/` final retiré). La prose qui mentionne un type (`the RULE of thumb`) et les chaînes
littérales comme `'RULE X_01: ...'` ne sont pas des balises. `'` (Visual Basic) n'est volontairement
pas un marqueur par défaut pour cette raison : l'ajouter dans `markers` pour un projet VB.

---

## CHECK_SCAN_02 — Seules les extensions listées sont analysées ; specDir et les exclusions sont ignorés

Les fichiers sont collectés sous chaque `srcDirs`, dédoublonnés, et retenus seulement si leur
extension est dans `extensions`. `specDir` lui-même et tout chemin correspondant à un glob
`exclude` (`**`, `*`, `?`) sont ignorés. Les exclusions par défaut couvrent les dossiers de
dépendances, de build et de sauvegarde, les bundles minifiés, et `**/check_beacons.js`, pour qu'une
copie du vérificateur dans un dépôt n'y propage jamais les IDs `CHECK_*` / `HOOK_*` de ce dépôt.

---

## CHECK_FORMAT_01 — Les balises à identifiant s'écrivent `TYPE ID: description`

Pour chaque type associé à `id` dans `types` (`RULE`, `TEST` par défaut) : le reste de la ligne doit
commencer par un ID conforme à `idPattern`, immédiatement suivi de `:` et d'une description non vide.
Rejeté : deux-points manquant, tiret à la place du deux-points, ID en minuscules, description vide.

---

## CHECK_FORMAT_02 — Les balises libres ont une description qui n'est pas un autre commentaire

Pour chaque type associé à `free` (`HOWTO` par défaut) : le reste de la ligne doit être non vide et
ne doit pas commencer par un marqueur de commentaire. Cela attrape l'ancien format à double
étiquette `HOWTO` + `//` + `REGLE ...` : un seul type par balise.

---

## CHECK_ORPHAN_01 — Une balise à identifiant doit référencer un ID de spec

Tout `RULE` / `TEST` dont l'ID est extractible doit exister parmi les IDs collectés par
`CHECK_SPEC_01`. Les types libres ne sont jamais contrôlés. Une balise à identifiant malformée
(sans ID extractible) n'est signalée que par `CHECK_FORMAT_01`.

---

## CHECK_UNIQUE_01 — Une balise par type et par ID

Un même ID peut apparaître une fois par type à identifiant : un `RULE SPEC_A_01` et un
`TEST SPEC_A_01`, c'est la liaison voulue ; deux `RULE SPEC_A_01`, c'est une violation qui liste
tous les emplacements.

---

## CHECK_UNIQUE_02 — Les balises libres sont uniques par leur texte

Deux balises `HOWTO` de même texte, casse et suites d'espaces ignorées, sont une violation : le
manifeste interdit les balises copiées/collées.

---

## CHECK_COVERAGE_01 — Chaque ID de spec a sa balise du type de couverture

Pour chaque ID du dossier de specs, une balise de `coverageType` (`RULE` par défaut) doit exister
dans le code. Un `TEST` seul ne couvre pas une règle.

---

## CHECK_CONFIG_01 — Les clés de codebeacon.json remplacent les valeurs par défaut en bloc

La configuration est `DEFAULT_CONFIG` surchargée clé par clé par `codebeacon.json` à la racine (ou
le fichier `--config`). Les tableaux comme `exclude` ou `extensions` sont remplacés, pas fusionnés :
un projet qui définit `exclude` doit lister tout ce qu'il veut exclure. `types` est aussi remplacé en bloc.

---

## CHECK_CONFIG_02 — Un dossier de specs absent ou une config illisible est une erreur de configuration

Code de sortie 2, avec un message nommant le dossier attendu. Distinct du code 1 (violations) pour
que la CI distingue une mauvaise configuration d'un contrôle en échec.

---

## CHECK_REPORT_01 — Format du rapport et codes de sortie

Chaque violation est imprimée comme `fichier:ligne: [CHECK] message` (chemins relatifs à la racine,
barres obliques ; les lignes `COVERAGE` n'ont pas d'emplacement). Les contrôles s'exécutent dans
l'ordre FORMAT, ORPHAN, UNIQUE, COVERAGE. Une ligne de résumé termine le rapport ; code 1 en cas de
violations, `OK n beacons, m spec rules — all checks pass.` et code 0 si tout est propre.
