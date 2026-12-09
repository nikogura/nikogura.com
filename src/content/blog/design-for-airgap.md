---
title: "Design for Air-Gap Even When You Don't Need It"
excerpt: "Air-gap is the hardest deployment target there is: no internet, no phoning home, no vendor to lean on — everything owned, bundled, and verifiable offline. Most products will never ship to one. Design as if they will anyway. The discipline the hardest target forces — a complete dependency closure, trust roots you've chosen on purpose, deterministic installs, no hidden coupling to anyone's control plane — is exactly what makes the easy targets excellent. I've designed three platforms this way at three companies, from an engineer's laptop to a classified site, and the pattern holds: the constraint is the quality mechanism, not an edge-case tax."
publishDate: 'Dec 08 2026'
tags:
  - Architecture
  - Platform Engineering
  - Kubernetes
  - Design
isFeatured: false
---

Here's a design rule I've arrived at after building the same class of platform three times, at three different companies: **every platform should be designed to run anywhere on the spectrum from an engineer's laptop to a fully air-gapped site — even when nobody is asking for either end.**

Not *deployed* everywhere. *Designed* so it can be. The difference matters, and the payoff lands somewhere you might not expect: in your plain-vanilla cloud deployment, the one you actually ship every day.

At this point in my career I wouldn't put my name on a design that couldn't do this. Not because every product needs an air-gapped install — though more of them do than will admit it — but because the ability itself is the signature of a good design, and the inability is the signature of a bad one.

## What Air-Gap Actually Demands

An **air-gapped** environment is one with no connection to the public internet — physically none. Classified government networks, defense programs, industrial control systems, ships at sea, mines, hospitals that take segmentation seriously. Software gets in on approved media through a controlled process, and nothing inside ever phones out.

Think through what that does to a software delivery, because every comfortable habit of modern development dies at that boundary:

- **You cannot fetch anything at install or run time.** No `docker pull` from a public registry, no Helm chart from a public repo, no `pip install`, no `go get`, no CDN, no fonts from Google. If your product needs a part, the part arrives in the bundle or the product doesn't run.
- **You cannot phone home.** No license-check callbacks, no telemetry, no update checks, no "sign in with" anything, no vendor SaaS on the critical path. If a feature quietly depends on somebody's hosted control plane, that feature is dead on arrival.
- **You cannot lean on public trust infrastructure.** No Let's Encrypt, no public certificate transparency, no public signature logs. If you sign and verify your artifacts — and you'd better — the entire trust root travels with the product and verification works offline.
- **You cannot hand-fix the install.** The person deploying your product may be on the far side of a clearance you don't hold, following your runbook verbatim. The install is deterministic and self-contained or the install fails in a room you will never enter.

To satisfy that environment you are forced to know, precisely, three things: **everything your product is made of, everything your product talks to, and everything your product trusts.** A complete dependency closure, enumerated and bundled. Every external service behind a seam, with a self-hosted implementation or an honest absence. Trust roots you own.

Sit with that list for a second. That's not an edge-case accommodation. That's just *rigor* — the kind every architect claims to have until you ask them to actually show the dependency graph.

## The Laptop Is the Same Problem

Here's the symmetry most people miss: **local development on a laptop imposes the same constraints as the classified site.**

A laptop on a plane has no reliable connection to your cloud account. It has no managed database, no cloud load balancer, no vendor's identity provider. If an engineer can stand up the entire product on their own machine — the real product, not a mocked husk of it — then the product, by construction, has a complete bundle, no mandatory phone-home, and no hidden dependency on anyone's control plane.

The laptop and the air-gap are the two ends of one spectrum, and they are the *same test*. Pass either honestly and you've mostly passed the other. In between sit all the ordinary targets — managed Kubernetes in a public cloud, bare metal in a colo, somebody's private cloud — and every one of them is an easier version of the air-gap problem.

And most laptops are pretty hefty these days. Sixteen cores and 64GB of RAM is an unremarkable developer machine; that's more compute than many production clusters I've run entire businesses on. The old excuse — "the product is too big to run locally" — is, for the overwhelming majority of products, no longer an engineering fact. It's a design confession.

True, there are cases where your code needs to run next to your data lake in order to be performant. That's a performance concern, not an architectural limitation. In the AI world you will always need to be able to access vast resources and specialty hardware. I'm not saying "runs well" — I'm saying "runs enough to test and prove your changes".

The teams that have this capability use it every single day. Fast iteration loops, no shared dev environment to corrupt, no cloud bill for experiments, onboarding that's one clone and one command instead of a week of tribal access rituals. Local development isn't the exotic end of the spectrum — it's the end you cash in *daily*, and you get it from exactly the same design discipline the air-gap demands.

## Most Products Need It Even If They Won't Admit It

Every product team believes air-gap is some "nice to have", right up until the sales call where it's a "must have". Government and defense buyers ask first. Then healthcare, banking, industrial operators, critical infrastructure — anyone whose regulator, threat model, or geography makes connectivity a liability. The pattern is always the same: the question arrives *after* the architecture is set, attached to the biggest deal the company has ever seen.

At that moment the design either can or it can't — and if it can't, the honest answer is a rewrite wearing the word "roadmap", and maybe a lost sale.

I've watched this from the inside three times now:

- At **Orion Labs** I built a self-bootstrapping Kubernetes platform that installed the same product as SaaS, cloud-prem, on-prem, and fully air-gapped — the air-gapped delivery under a DARPA grant. Cisco called it the easiest, highest-quality software installation they'd ever seen. A government agency whose name I wasn't cleared to know called the air-gapped install "flawless". Those compliments belong to the constraint, not to me: an install that can survive an air-gap has no choice but to be that clean everywhere.
- At **Terrace** I designed the hybrid platform — multi-cloud and bare metal — air-gap capable, though the company wound down before that capability was ever exercised. The design cost of including it: approximately nothing. It was the same discipline I wanted anyway.
- Today, for an enterprise client, I'm building a platform whose operators stand up the product identically in public cloud, private cloud, on-prem, and air-gapped environments — and the *same operator* gives every engineer local development on their laptop. One codebase, one design, the whole spectrum. It's being productized across all of those targets right now.

Three companies, three very different products, one pattern. The third time isn't a coincidence; it's a conclusion.

## The Constraint Is the Quality Mechanism

Now the real point — the reason to design this way even for a product that will genuinely, truly, never leave a public cloud.

Look back at what the air-gap forced: a complete, enumerated dependency closure. Deterministic, self-contained installation. Every external dependency behind an interface that can be mocked or substituted. Trust roots you own, verification that works offline, nothing on the critical path that phones anyone. Now ask what each of those is worth in a plain cloud deployment:

- **The enumerated closure** is your supply-chain security posture. You cannot secure — or even audit — a dependency set you can't print. The same bundle that would cross an air-gap is the thing you scan, sign, and attest.
- **The deterministic install** is your disaster recovery. "Rebuild the platform from the bundle, from nothing" is precisely the capability you pray you have during the worst incident of your life. Air-gap-capable products rehearse it on every install.
- **The interfaces in front of external services** are your vendor independence. The product that can swap its managed database for an in-cluster one, or its cloud identity provider for a bundled one, is the product that moves between clouds when the pricing, the region, or the acquisition demands it. That portability is negotiating leverage you can measure in dollars.
- **The trust-root inventory** is your actual security model, as opposed to one you've never examined. Owning your trust roots is my preference, and the air-gap forces it — but trusting Microsoft, or Google, or AWS is a legitimate choice too. What's not legitimate is making that choice by accident. Designing for the hard target forces you to enumerate everything you trust, understand each root's limitations, and know in advance what happens the day it's offline, compromised, or discontinued. A verification story that *could* survive with the internet unplugged is one you've actually reasoned about, whoever ends up holding the keys.
- **The laptop story** is your engineering velocity, every day, for every engineer.

None of that is an air-gap feature. All of it is simply what excellent looks like — and this is what I mean when I say designing for the hardest target enables *excellence in clouds*. The cloud deployment of an air-gap-capable product is faster to install, easier to recover, cheaper to move, and more honest about what it trusts than the same product designed cloud-only. The hardest target sets the bar; every easier target inherits it for free.

There's nothing mystical about why this works. Constraints do the structural work in a design. "Runs in our cloud account with our vendor stack" constrains almost nothing, and a design constrained by almost nothing can hide almost anything — undeclared dependencies, side-channel state, phone-homes nobody remembers adding, installs that only work because the last guy's shell history is still warm. "Runs anywhere, including nowhere near the internet" constrains nearly everything, and the design that survives that constraint is clean because it *had to be*.

## This Is Not Boiling the Ocean

The objection writes itself: "we don't have time to build air-gap support." Good news — that's not what I'm suggesting.

The doctrine is not *build* every target on day one. It's *refuse to preclude them*. Those are wildly different costs. You preclude the spectrum with casual decisions that feel free at the time: a mandatory call to a vendor's API in the install path, a license check that needs the internet, configuration that assumes one cloud's metadata service, a "temporary" dependency on a public registry at runtime, state scattered somewhere no bundle will ever capture. Each one is a door quietly welded shut.

And this puts autonomy — the product's ability to stand on its own, anywhere — in the same family as security and observability: properties you build in from the start, because backporting them ranges from brutal to impossible. You cannot sprinkle security over a finished system, and you cannot instrument your way into observability after the architecture has already hidden all the state. Autonomy behaves exactly the same way. At design time it is truly cheap — an abstraction instead of a hard dependency, a bundled part instead of a fetched one, each choice barely distinguishable from the one you'd have made anyway. Worked backwards, it can be insurmountable: by then the assumptions aren't confined to a module you can swap, they're distributed through every component, every config path, every operational habit, and the cost of unwinding them didn't merely grow while you waited — it compounded.

Keeping the doors open is mostly a matter of habits you should have anyway:

1. **Declare and vendor the closure.** Your build should be able to say exactly what's in the product, and the product should carry its parts with it. (Hermetic builds give you this; so does plain discipline.)
2. **Put an interface in front of every external service.** Managed Postgres in the cloud, in-cluster Postgres operator elsewhere — same contract. Cloud IdP or bundled Dex — same contract. You don't have to build the second implementation today; you have to make it *possible*.
3. **Nothing essential phones home.** Telemetry, license pings, update checks — optional, degradable, and honest when absent.
4. **Know your trust roots; verify offline when it counts.** Sign what you ship. A vendor's root is a deliberate dependency like any other: understand its failure modes, have an answer for the day it's gone, and keep the ability to carry your own roots when a target demands it.
5. **Install from a bundle, configure per target.** One artifact, one install path, differences expressed as configuration — never as forks.
6. **Keep the laptop working.** Put the local bring-up in CI. The day the laptop breaks is the day a hidden dependency snuck in — the laptop is the canary for the whole spectrum.

That's the whole tax. It's small, it's paid in habits rather than headcount, and every line of it is something a well-run platform wants for its own sake.

## Run Anywhere the Business Needs

Here's the summary I'd put in front of any architecture review:

You do not know where your product will need to run in five years. New market, new regulator, data-residency law, an acquisition, a customer with a SCIF, a cloud bill that finally makes the CFO blink. The business will decide, later, and the design you choose *now* determines whether that decision is a configuration change or a rewrite.

Designing for the full spectrum — laptop to air-gap, one artifact, one design — costs you a set of habits that make the product better everywhere it runs today. Declining to costs you nothing today and potentially everything later, and you won't know which until the question arrives.

So design as if the hardest question is coming. Even if it never does, you'll have built the best version of the product you were going to build anyway. You want to be able to run it anywhere — because the design that *can* is simply the better design.
