---
title: 'Crossplane Provider for Rootly'
description: Crossplane provider for Rootly, generated with Upjet, so incident-management configuration lives in git and reconciles like the rest of your infrastructure.
publishDate: 'Sep 25 2026'
isFeatured: false
seo:
  title: 'provider-rootly - Crossplane Provider for Rootly'
  description: Manage Rootly teams, on-call schedules, escalation, alert routing, workflows, and status pages as Crossplane managed resources.
---

provider-rootly is a [Crossplane](https://crossplane.io) provider for [Rootly](https://rootly.com), generated with [Upjet](https://github.com/crossplane/upjet) from Rootly's official Terraform provider. It turns incident-management configuration into managed resources, so on-call and incident tooling is driven from git and reconciled by the same loop that runs everything else.

It covers the path an alert takes to a status page: teams, schedules and rotations, escalation policies and levels, heartbeats, alert sources, routes, and urgencies, services and functionalities, incident types and severities, the workflows that create incidents and page responders, and status pages with their components. Every kind is available both cluster-scoped and namespaced, for Crossplane v2.

An existing Rootly organization can be adopted rather than rebuilt. The documented path starts observe-only, binding each managed resource to its real Rootly object and watching everything come up synced and ready against reality, and widens to full management only after that, because a wrong binding wouldn't fail loudly. It would quietly create a duplicate beside the real thing.

The story behind it, and why integration code like this converges no matter who writes it, is in [Convergent Code](/blog/convergent-code).

GitHub: [https://github.com/nikogura/provider-rootly](https://github.com/nikogura/provider-rootly)
