---
title: 'Aspis'
description: A proctor for changes. Runs a repository's own checks plus mounted standards, and commits only on green, so no author, human or agent, certifies its own work.
publishDate: 'Dec 14 2026'
isFeatured: true
seo:
  title: 'Aspis - A Proctor for Changes'
  description: A commit gate that runs a repository's checks and mounted standards and commits only on green, so no author certifies its own work.
---

Aspis stands between an author, human or AI agent, and the commit. It runs the repository's own checks, then the standards those checks cannot express, and it records the commit only when everything passes. The author never certifies its own work. An agent working under Aspis never runs `git commit`; it asks the proctor, and the proctor commits under the human's identity, signed, only on green and only on the human's explicit go.

The standards it enforces are mounted into it as documents and policy, never baked in. One binary runs on a personal laptop, a company laptop, or an air-gapped site, with a different rule set each time. Findings come out as location, rule, and reproduction; anything that cannot be stated that way is an opinion and does not block. Waivers live in a per-repository exceptions file with the reason recorded, so exceptions are granted on the record, never taken quietly.

Aspis is the laptop-scale form of a larger design: [declarative, deterministic, continuously reconciled infrastructure](/blog/ddcri), where every change carries signed attestations through change control and independent evaluators check each proposal. The security property is [the one reproducible builds have](/blog/before-there-was-slsa): an attacker has to subvert every evaluator, and one honest result is enough to blow the whistle. Its own releases are built hermetically and attested at SLSA Build Level 3.

GitHub: [https://github.com/nikogura/aspis](https://github.com/nikogura/aspis)
