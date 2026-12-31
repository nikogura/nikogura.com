---
title: "The Dependencies of a Tier-0 Service Are Tier-0"
excerpt: "A tier-0 service is one that everything else needs in order to run, or in order to recover. Availability multiplies, so anything a tier-0 service depends on is tier-0 too, whether anyone labeled it or not. If you practice GitOps, your git host is production. A blocking gate in your deploy path is production. Staff them, monitor them, and plan their recovery accordingly, or take them out of the path."
publishDate: 'Jan 04 2027'
tags:
  - Reliability
  - SRE
  - Architecture
  - GitOps
isFeatured: false
---

## Tier-0 Is Not a Badge

Every organization ranks its services, formally or not. Tier-0 sits at the top of that list, and the definition is simple: a tier-0 service is one that everything else needs in order to run, or in order to recover. Identity. DNS. The network itself. Secrets. The control plane that deploys everything else — the git host behind your GitOps, your CI/CD, your artifact registry. The monitoring and paging that tell you something is wrong.

The second half of that definition is the one people forget. A tier-0 service isn't only the one whose outage hurts the most. It is the one whose outage takes away your ability to fix the other outages. When identity is down, nobody can log in to repair anything. When the deployment pipeline is down, the fix exists and cannot ship. A tier-1 outage is a bad day. A tier-0 outage is a bad day with your hands tied.

## The Math Doesn't Care What You Labeled It

[Chasing Nines](/blog/chasing-nines#availability-is-a-chain) walked through the arithmetic: availability composes in series. When a request needs every component in a chain to be up, the system's availability is the product of theirs, and it can never exceed the weakest link. Every link you add drags the number down, even the healthy ones.

Apply that to tier-0 and the conclusion follows immediately. If your tier-0 service hard-depends on something, that something is in its chain, and the tier-0 service can be no more available than its dependency. The dependency is therefore a tier-0 service — by arithmetic, not by policy — whether or not anyone wrote that down, staffed it like one, or monitors it like one.

That is the whole thesis, and it should be obvious. The dependencies of a tier-0 service are tier-0. You don't get to decide otherwise. You only get to decide whether you know it.

## Your Git Host Is Production

GitOps is the cleanest example, because GitOps does exactly what it promises: git becomes the source of truth for what runs. That's the point, and I'll defend [the control repository](/blog/control-repositories) as the right design every time. It also means the git host is now part of the control plane. Every deploy, every rollback, and every emergency config change flows through it.

So ask the tier-0 questions of the git host. Where does it run? Who operates it? Is it a SaaS whose outage you'll read about on a status page while your fix sits unpushable? Is every change gated on one human's approval, so that one person on a plane freezes the whole platform? If any of those answers makes you uncomfortable, you have a tier-0 dependency being run like a convenience.

The fix isn't exotic. Mirror your repositories, so the controllers can reconcile from a copy you operate. Make sure the path to recovery doesn't route through the thing that's down. Treat the git host with the same seriousness as the clusters it drives, because it drives them.

## The Gate That Becomes the Outage

The same mistake also comes wearing a security uniform. Someone puts a mandatory, blocking control in the deploy path — an approval service, a scanner, a policy check that every change must pass synchronously before it lands. I like gates. I build them all the time. A gate that fails closed is exactly what you want when the question is whether a change is allowed.

Look at it through the arithmetic, though. A blocking gate in the deploy path is a hard dependency of everything behind it. If the gate is down, nothing deploys — including the fix for whatever is on fire. The gate is now tier-0. If it's run like a side project — one instance, no on-call, no monitoring, no break-glass procedure — the control you installed to reduce risk has become the biggest single point of failure in the platform.

There are two honest options. Hold the gate to tier-0 standards: redundant, monitored, owned, with a tested break-glass path that is itself audited. Or take it out of the path: let changes flow and audit them out of band, continuously, so a broken auditor produces an alert instead of an outage. What you cannot do is put it in the path and run it like it isn't there.

## The Recovery-Path Test

One question finds most of these before they find you: if this is down, what do I need to bring it back, and does any of that depend on it?

Run that question for each tier-0 service and follow the answers. Identity needs DNS. The DNS config lives in git. The git host authenticates through identity. That's a circle.

A circle isn't automatically a mistake. Some of the best systems I build are circular on purpose. My Crossplane platforms often boot with Terraform, then swallow their own tail: Crossplane adopts what Terraform built, and from then on the platform maintains itself. Flux reconciling the repository that defines Flux is the same shape (it's [the seeds you apply once](/blog/ddcri#bootstrapping-the-seeds-you-apply-once)). That circle is exactly what I want — self-sustaining, self-healing, nothing outside it left to drift.

What makes a circle safe is knowing how to start it from the outside. A self-sustaining cycle can't restart itself once it stops, because whatever would restart it stopped too. So the bootstrap has to live out of band: written down, kept current, independent of everything inside the loop, and exercised often enough that you know it still works. Whatever booted the platform the first time shouldn't be scaffolding you throw away — it's the jumper cables.

The day you have to re-bootstrap will always be a bad day. Accept that. A cold start of a self-sustaining platform is a rare event, and it needs qualified hands on the keyboard no matter how you design for it. Bending the whole architecture around making that one day painless gives up a better system on every other day in exchange for a theoretically easier worst day. That trade isn't worth making. Make the bad day survivable — known, documented, rehearsed — and spend the rest of your design budget where you live.

The circle to fear is the accidental one, where nobody knows how to start it cold. In that circle the first failure is also the last, and that's how a fifteen-minute outage becomes a fifteen-hour one. Find those, and give each one a door: break-glass credentials held outside the circle, a mirror that doesn't need the primary, a runbook that works from a laptop.

[Every moving part is a bet](/blog/can-vs-does), and in a tier-0 chain your recovery is the stake. [Betting that a dependency won't fail](/blog/gambling-on-failure) is always a gamble. Betting that a tier-0 dependency won't fail while running it like a tier-2 is a gamble you've already lost — you just don't know the date when the bill will come due.

## It's Just Arithmetic

None of this is new. It's a definition and some multiplication. I'm still surprised how often it needs saying, and how often the thing that takes a platform down turns out to be something nobody thought was important enough to watch.

If it holds up a tier-0 service, it is tier-0. Staff it, monitor it, and design its recovery accordingly, or take it out of the path.
