---
title: "Convergent Code: Why Good Go Looks Like Everyone Else's"
excerpt: "Give two competent engineers the same published APIs, the same job, and a strongly typed language with few ways to do anything, and they'll write nearly the same code. I've watched it happen three times across eight years. That convergence is why glue code isn't intellectual property, why convergent code is reviewable code, and why divergence is worth a second look."
publishDate: 'Dec 16 2026'
tags:
  - Golang
  - Engineering
  - Architecture
isFeatured: false
---

## Convergent Code: Why Good Go Looks Like Everyone Else's

Years ago at Scribd, I wrote an event correlation engine for the Fastly WAF in Go, in under four hours on a Friday afternoon. I told that story in [Why Security People Run From Ruby](/blog/why-security-people-run-from-ruby). The part I want to dwell on here is what happened later, when I saw what Fastly themselves had written internally to do the same job.

The two were very nearly identical. Almost character for character.

It would be flattering to read that as evidence that I'm brilliant, or that Fastly's engineers are. It isn't either. It's evidence of something more useful: **when the inputs are fixed and the language leaves little room to improvise, competent code converges.** I've seen it happen at least three times now, and once you notice it, it changes how you think about ownership, review, and trust.

## Why Go Converges

Go is strongly typed, small, and terse by design. It has 25 keywords. It has one loop construct. It has one standard formatter, `gofmt`, which settles every argument about layout before it starts; as the Go proverb puts it, *gofmt's style is no one's favorite, yet gofmt is everyone's favorite.* Errors are values you check, right there, every time. There's no inheritance hierarchy to design, no metaprogramming to reach for, and very little syntax for cleverness to hide in. (More on that discipline in [Golang Design Tips](/blog/golang-design-tips).)

That's deliberate. Go was built for large teams working on large codebases, where the cost that matters is the cost of reading code someone else wrote. A language with one obvious way to do most things makes everyone's code look like everyone else's, and that's the point.

Now fix the other inputs. Take two published APIs that you don't control: their types, their endpoints, their error shapes are all given. Take one logical job: move events from here to there, reconcile this resource against that one. Put a strongly typed, terse language in the middle. **There just isn't much wiggle room.** The types on each side dictate the conversions. The job dictates the flow. The language dictates the idiom. What's left over is naming and comments.

## The WAF Operator

The second time I saw this, it turned into business advice.

At AWS Professional Services, an enterprise client asked me to build a Kubernetes operator for AWS WAF: declare WAF rules as Kubernetes resources, and let a controller reconcile the actual WAF to match. When the conversation turned to intellectual property, who would own the code and how to protect it, I advised them to just open source it.

Look at the inputs. The AWS WAF API is published. The Kubernetes API is open source. The operator framework and kubebuilder, which scaffold the controller and dictate the shape of the reconcile loop, are open source. Anything I wrote in Go to stitch the Kubernetes API to the WAF API was going to look a lot like anything anyone else wrote to do the same thing. There was nothing in that code a competitor couldn't reproduce in a few days by reading the same public documentation, and nothing they'd need to copy from us to do it.

So the code was never the asset. Keeping it private would have bought nothing but the cost of maintaining it alone.

## Provider-Rootly

The third time is happening now. I wrote [provider-rootly](https://github.com/nikogura/provider-rootly), a Crossplane provider for Rootly, so that incident-management configuration can live in git and be reconciled like everything else.

The inputs: Crossplane's provider model, upjet, which generates a Crossplane provider from a Terraform provider's schema, and Rootly's own published Terraform provider. Upjet makes the convergence almost literal, since much of the provider is generated from the schema, and the hand-written parts are shaped by the same framework everyone uses. Anyone could build the same thing, and apart from cosmetic differences, theirs would be much the same as mine.

That's not modesty. It's the same structural fact three times over: fixed APIs plus one job plus a language without wiggle room equals convergent code.

## Glue Code Isn't Intellectual Property

This is the first consequence, and it's worth saying plainly to anyone who has ever argued over who owns an integration: **code that any competent engineer would write the same way is not a meaningful asset.** It's a commodity with a maintenance bill attached.

The value was never in the keystrokes. It's in recognizing what's worth building, choosing the right inputs to stitch together, and getting the behavior right where the APIs leave room for judgment: retries, failure handling, what to reconcile and what to leave alone. Those decisions are real expertise. The code that expresses them, in a convergent language, mostly writes itself.

So for glue code built entirely on published interfaces, my advice hasn't changed since that WAF conversation: open source it. You lose nothing a competitor couldn't rebuild in days, and you gain users who find your bugs, contributors who fix them, and a public record that you know what you're doing.

## Convergent Code Is Reviewable Code

The second consequence is the one that matters most to me as a security person.

If any competent Go developer would have written a piece of code roughly this way, then any competent Go developer can read it, review it, and audit it, quickly and with confidence. Convergence is what readability looks like at scale. It's the opposite of the problem I described in the Ruby post, where a codebase's meaning can be rearranged at runtime by any dependency and reading the code stops telling you what it does. In a convergent language working on a convergent problem, reading the code tells you what it does, and the reader already knows what the code should look like before they open the file.

## Divergence Is a Signal

The third consequence follows from the second. If you know what the obvious implementation of an integration looks like, then **an implementation that doesn't look like it deserves a second look.**

Sometimes the divergence is legitimate: a requirement the APIs don't show, a performance constraint, a failure mode someone learned about the hard way. Then it deserves a comment explaining why. Sometimes it's cleverness, an engineer having what I call an attack of the clevers, which costs every future reader. And sometimes, in the worst case, it's something that doesn't want to be noticed. In all three cases the divergence is information. A reviewer who knows the convergent shape can see it, and a language that converges makes the shape knowable.

## Conclusion

Fix the APIs, fix the job, and pick a language that leaves little room to improvise, and competent engineers will write nearly the same code. I've watched it happen with a WAF correlation engine, a Kubernetes operator, and a Crossplane provider, eight years apart.

That isn't a limitation of Go. It's the feature. It tells you what not to bother protecting, makes code anyone can review, and turns divergence into a signal instead of noise. Spend your cleverness on the problem, not the code. The code should look like everyone else's.
