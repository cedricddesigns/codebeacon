# HOOK — Le hook PostToolUse

> Le format des balises suit le manifeste [codebeacon.org](https://codebeacon.org).
> Code : `scripts/hook-post-edit.js`, câblé par `hooks/hooks.json` sur `Edit|Write|MultiEdit`.
> Tests : `tests/hook.test.js`.

---

## HOOK_01 — Silencieux sauf si le projet a opté pour les balises

Le hook lit la charge utile de l'outil sur stdin et cherche un `codebeacon.json` en remontant
depuis le dossier du fichier modifié, puis depuis `CLAUDE_PROJECT_DIR`. S'il n'en trouve pas, il
sort en 0 sans rien afficher : installer le plugin n'ajoute jamais de bruit aux projets qui
n'utilisent pas les balises.

---

## HOOK_02 — Les violations sont renvoyées à Claude, pas les erreurs de configuration

Quand le vérificateur renvoie 1, le rapport complet est écrit sur stderr sous la bannière
`[codebeacon] beacon violations after your edit` et le hook sort en 2, ce que Claude Code montre à
Claude pour qu'il corrige les balises qu'il vient de toucher. Une exécution propre (0) ou une erreur
de configuration (2, ex. dossier de specs absent) sort en 0 silencieusement : le hook fait respecter
la conformité, il ne harcèle pas sur la configuration.
