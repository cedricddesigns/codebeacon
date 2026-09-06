# Manifeste pour l'usage des balises de code — résumé de référence

Source et texte de référence : <https://codebeacon.org>. Anglais : [manifesto.md](manifesto.md).

Un code source est un océan : vaste, en partie inexploré, en mouvement permanent. Un marin
avisé fait bon usage des balises pour trouver sa route. Ni les considérations de management ni
de carrière ne doivent motiver la pose ou la recherche d'une balise ; la qualité, la
maintenabilité et la facilité de travail, oui.

```
// HOWTO Authorization: Where the password is hashed
// RULE  SPEC_AUTH_03: Users must re-authenticate after 30min of inactivity
// TEST  SPEC_AUTH_03: Verifies session expiry triggers re-authentication
```

Les balises de code (code beacons) sont des commentaires particuliers qui suivent ces
conventions.

## Recherchabilité

Le but premier des balises est d'être trouvées facilement par une recherche plein texte du
dépôt. Les balises rendent le code plus recherchable. Aucun outillage spécifique ne doit être
nécessaire pour les utiliser : un simple `grep`, Ctrl+Maj+F ou « Rechercher dans les
sous-dossiers » doit suffire. On parcourt ensuite le résultat pour trouver la balise cherchée.
Un outillage supplémentaire peut aider, mais il ne doit jamais être indispensable, pour que les
balises restent opérationnelles dans un environnement minimal comme un conteneur en production.

## Rareté

Une même balise ne doit apparaître qu'une seule fois dans un code source. Attention à ne pas
copier/coller une balise en copiant/collant du code. Un outillage IDE ou CI peut aider à
vérifier et faire respecter cette règle.

Les balises ne doivent pas devenir trop nombreuses. Elles doivent être réfléchies et apporter
une réelle valeur de maintenance. Pour trouver un `HOWTO`, on cherche `// HOWTO` et on parcourt
la liste : plus elle est courte, plus vite on trouve. Constater qu'une balise est ABSENTE doit
aussi rester facile : une recherche plein texte des balises doit rester rapide à parcourir.

## Poser une balise

Ce n'est pas facile. Le marin doit s'arrêter, réfléchir et être très attentif. Se demander :

- Où aimerais-je me téléporter, téléporter un collègue ou une IA si je retombe sur ce problème ?
- Quels mots-clés mettre dans la description pour qu'elle soit facile à trouver quand moi, ou
  d'autres, la chercherons ?
- Si vous avez passé longtemps à résoudre un problème, si une IA a dû s'y reprendre à plusieurs
  fois, s'il a fallu fouiller Stack Overflow ou y poser une question, ou si c'était difficile à
  trouver dans un code que vous découvriez : posez une balise là.

## Types de balises

- `// HOWTO` est technique. Elle marque l'endroit où un sujet technique précis est géré, ajusté
  et maintenu.
- `// RULE` est fonctionnelle. Elle est libellée dans la langue principale de l'équipe qui
  maintient le code et renvoie à l'identifiant d'une règle métier, par exemple
  `// RULE SPEC_MSG_WELCOME_SENT_03: The user welcome message is sent.`
  (une équipe française pourra la libeller `REGLE`).
- `// TEST` renvoie à un test unitaire ou de bout en bout et, comme `RULE`, est suivie de
  l'identifiant de la règle métier vérifiée. Une `RULE`, un `TEST` et une règle de spécification
  partageant le même identifiant lient étroitement la spécification au code.

Des types personnalisés (par exemple `// PROMPT`) sont acceptables tant que l'ensemble reste
simple, évident et auto-explicatif pour un nouveau membre de l'équipe.

## Anatomie d'une balise

`// HOWTO Authorization: Where the password is hashed` comporte trois à quatre parties :

1. Le marqueur de commentaire du langage (`//` en langages de type C, `--` en SQL, ...).
2. La balise elle-même : `HOWTO`, `RULE`, `TEST`...
3. `Authorization` : la partie optionnelle avant `:`. Pour `HOWTO`, elle regroupe des balises
   liées ; pour `RULE` et `TEST`, c'est l'identifiant de la règle métier.
4. La description, sur une seule ligne.

Bien renseigner les troisième et quatrième parties rend le résultat d'une recherche plein texte
facile à filtrer et à parcourir. Le marin, posant des balises au fil de son voyage, construit
une carte bien étiquetée du code et un excellent outil pour tracer sa route.
