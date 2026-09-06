# Manifesto for code beacons use — reference summary

Source and authoritative text: <https://codebeacon.org>. French: [manifesto.fr.md](manifesto.fr.md).

A codebase is an ocean: vast, partly undiscovered, ever moving. A wise sailor makes good use
of beacons to find their way. Management and career concerns should not motivate placing or
searching for a beacon; quality, maintainability and ease of work should.

```
// HOWTO Authorization: Where the password is hashed
// RULE  SPEC_AUTH_03: Users must re-authenticate after 30min of inactivity
// TEST  SPEC_AUTH_03: Verifies session expiry triggers re-authentication
```

Code beacons are specific comments that follow these conventions.

## Searchability

The main goal of beacons is to be easily found by a full-text search of the repository.
Beacons make a codebase more searchable. No specific tooling shall be needed to use them:
a simple `grep`, Ctrl+Shift+F or "Find in subfolders" must stay enough. You then browse the
search result for the beacon you are looking for. Additional tooling can be handy, but it
shall never be essential, so beacons stay operational in lean environments such as a
production container.

## Rarity

There must be only one occurrence of the same beacon in a codebase. Beware not to
copy/paste a beacon when you copy/paste code. IDE or CI tooling can help enforce that rule.

Beacons shall not get too numerous. They must be well thought and carry real maintenance
value. Looking for a `HOWTO`, you will search `// HOWTO` and browse the list: the shorter
the list, the faster you find it. Finding out that a beacon is NOT present must also stay
easy: a full-text search of beacons must be quickly browsable.

## Placing a beacon

It is not easy. The sailor must stop, think and pay close attention. Ask yourself:

- Where would I prefer to teleport myself, a colleague or an AI if I run into this problem again?
- What keywords should the description carry so it is easy to find when I, or others, look for it?
- If you spent a long time figuring out how to solve a problem, had an AI try and try again
  before nailing it, had to dig into Stack Overflow or ask a question there, or found something
  hard to locate in a codebase you were new to: place a beacon there.

## Beacon types

- `// HOWTO` is technical. It marks the place where a specific technical subject is managed,
  tweaked and maintained.
- `// RULE` is functional. It is labeled in the main language of the maintaining team and refers
  to the identifier of a business rule, e.g.
  `// RULE SPEC_MSG_WELCOME_SENT_03: The user welcome message is sent.`
  (a French team may label it `REGLE`).
- `// TEST` refers to a unit or end-to-end test and, like `RULE`, is followed by the business
  rule identifier being verified. A `RULE`, a `TEST` and a rule in a specification sharing the
  same identifier tightly bind the specification to the code.

Custom types (for example `// PROMPT`) are fine as long as the whole thing stays easy,
obvious and self-explaining to a new team member.

## Anatomy of a beacon

`// HOWTO Authorization: Where the password is hashed` is made of three to four parts:

1. The comment marker of the language (`//` in C-like languages, `--` in SQL, ...).
2. The beacon itself: `HOWTO`, `RULE`, `TEST`...
3. `Authorization`: the optional part before `:`. For `HOWTO` it groups related beacons; for
   `RULE` and `TEST` it is the business rule identifier.
4. The description, on one line only.

Setting the third and fourth parts well makes the result of a full-text search easy to
search and browse. The sailor, placing beacons along the journey, builds a well-labeled
map of the codebase and a great tool to set a course.
