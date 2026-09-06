# Spécifications — codebeacon (traduction française)

> Le format des balises suit le manifeste [codebeacon.org](https://codebeacon.org).
> Identifiants : `CHECK_<GROUPE>_NN` (le vérificateur) et `HOOK_NN` (le hook Claude Code).
> Types de balises dans le code : `RULE` (dans `scripts/`), `TEST` (dans `tests/`).
> Version de référence (anglais) : [../](../). Seuls les fichiers anglais sont lus par le vérificateur.

Ce dépôt s'applique le manifeste à lui-même : chaque règle ci-dessous a exactement une balise
`// RULE <ID>: ...` dans `scripts/` et une balise `// TEST <ID>: ...` dans `tests/` sur le test qui
la vérifie. `npm test` lance les tests, puis le vérificateur sur ce dépôt (`codebeacon.json` à la
racine : il analyse `scripts/` et `tests/`, et surcharge l'exclusion par défaut `**/check_beacons.js`,
qui existe pour que les copies du vérificateur déposées dans d'autres dépôts n'y propagent pas ces IDs).

| Fichier | Groupe | Sujet |
|---------|--------|-------|
| [CHECK.md](CHECK.md) | `CHECK` | Ce que le vérificateur `scripts/check_beacons.js` analyse, contrôle et rapporte |
| [HOOK.md](HOOK.md) | `HOOK` | Comportement du hook PostToolUse `scripts/hook-post-edit.js` |

## Vérifier la conformité

```
npm test                          # tests unitaires + auto-vérification
node scripts/check_beacons.js     # auto-vérification seule
```

## Ajouter une règle

1. Ajouter un titre `## <ID> — titre` dans le fichier anglais (et sa traduction ici).
2. Placer exactement une balise `// RULE <ID>: description` dans `scripts/` et une balise
   `// TEST <ID>: description` sur le test qui la couvre.
3. Lancer `npm test`.
