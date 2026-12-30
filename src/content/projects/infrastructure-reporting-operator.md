---
title: 'Infrastructure Reporting Operator'
description: Kubernetes operator that publishes a scheduled in-house magazine about your infrastructure, with per-application scorecards, cost, operations work, and incident records.
publishDate: 'Nov 16 2026'
isFeatured: true
seo:
  title: 'Infrastructure Reporting Operator'
  description: Kubernetes operator that publishes scheduled, archived infrastructure reports from metrics, ticketing, and incident data.
---

The Infrastructure Reporting Operator publishes an in-house magazine about your infrastructure. On a schedule, it cuts an issue: it gathers operational data from metrics, ticketing, and incident systems into snapshots, renders articles from those snapshots alone, publishes the issue and its raw data to object storage that never expires, serves it behind your SSO, and announces it in chat with a link.

The flagship is a monthly infrastructure issue. Every application gets a scorecard (requests, error rate, bytes in and out, deployments, restarts, estimated cost, and efficiency), with fleet roll-ups per environment, the requested-versus-used cost record, the operations work record from ticketing, and the incident record with MTTA and MTTR by severity. Every number carries its change from the previous issue.

Two custom resources drive it. A `Publication` sets the masthead, schedule, period, audience, and publish deadline; an `Article` names its sources and its renderer. Renderers read snapshots, never live sources, so any past issue re-renders exactly from its stored data. An issue that misses its deadline is marked failed with the blocking article in its status, and an alert fires. A missed issue is an incident, never a silence.

The reasoning behind it is in [Work Is Not Done Until It Is Visibly Working](/blog/visibly-working): a system running perfectly and a system that died an hour ago both look like silence to anyone not watching, and so does the work of the people who keep them alive.

GitHub: [https://github.com/nikogura/infrastructure-reporting-operator](https://github.com/nikogura/infrastructure-reporting-operator)
