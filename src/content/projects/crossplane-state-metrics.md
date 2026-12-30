---
title: 'Crossplane State Metrics'
description: Per-object health and configuration drift for every Crossplane object in a cluster, exported as Prometheus metrics.
publishDate: 'Sep 04 2026'
isFeatured: false
seo:
  title: 'Crossplane State Metrics'
  description: Prometheus exporter for per-object Crossplane health and drift, built for Crossplane v2.
---

Crossplane reports plenty about itself in aggregate and almost nothing about individual objects. Native provider metrics tell you that seven of nine Roles are ready, never which one is broken, and they carry no drift signal at all. kube-state-metrics can emit per-object conditions, but every kind has to be listed by hand, and past a few dozen Crossplane kinds it churns and quietly drops data. Crossplane State Metrics answers the two questions that go unanswered per object: is this one healthy, and has it drifted from what git declares?

Kinds are discovered, never enumerated. A new provider brings dozens of new kinds, and they appear with no configuration change and no restart, including composites in whatever API group their definition chose. Conditions are read generically, so managed resources, composites, packages, and Crossplane v2 operations all report through one path, and a condition type Crossplane adds tomorrow shows up without a code change.

Covering packages as well as resources puts the causal chain on one board: provider health explains composite health, which explains managed-resource health, which explains drift. Cardinality is bounded by design. State lives in labels with a constant value, condition messages are never emitted, drift is a single bit per object, and kinds that cannot drift emit no drift series at all. A metric flags an incomplete scrape, so a partial picture never passes for a healthy one.

GitHub: [https://github.com/nikogura/crossplane-state-metrics](https://github.com/nikogura/crossplane-state-metrics)
