---
title: "Why Security People Run From Ruby"
excerpt: "When I say I don't like Ruby, people hear a taste in languages. It isn't one. Security starts with reading code and knowing what it does, and Ruby's culture treats rewriting the language underneath you as a feature. That choice says something about your code, your supply chain, and the people your codebase attracts."
publishDate: 'Dec 16 2026'
tags:
  - Security
  - Engineering
  - Culture
isFeatured: false
---

## Why Security People Run From Ruby

When I say I don't like Ruby, people hear a preference, the way you'd say you don't like jazz. They nod, file it under "Nik likes Go," and move on.

It isn't a preference. It's the compressed conclusion of a lot of years, a few scars, and one particularly instructive job, and the reasoning behind it is the part worth having. **Ruby is not a choice for security-minded people, and the reason has less to do with the language's syntax than with what its culture considers normal.**

## The First Question in Security

Almost every security activity starts with the same question: **what does this code actually do?**

Code review asks it. An audit asks it. Incident response asks it at 3 AM with the attacker still inside. And the way you answer it, nearly always, is by reading. You find the method, you read the definition, and you trust that the definition is what runs. That trust has a name: *locality*. The meaning of a line of code lives near the line of code.

Everything a defender does leans on locality. Static analysis assumes it. Code review assumes it. Your own reasoning assumes it. When locality breaks, every one of those tools keeps producing confident answers, and the answers are about a program that isn't the one running.

## Ruby Makes That a Runtime Question

Ruby's classes are open. Any file, in any gem, at any point during load, can reopen `String`, `Integer`, `Hash`, or `Net::HTTP` and add, replace, or wrap methods on them for the entire process.

That's not an obscure trick. **It's the idiom.** Rails' own ActiveSupport adds methods to the core classes as a selling point: `3.days.ago` works because Rails has added `days` to `Integer` and `ago` to what that returns. `"".blank?` works because Rails has added `blank?` to `String`, `nil`, and friends. Generations of Ruby developers learned that reaching into the language's foundations and rearranging them is not just allowed but elegant.

Follow that to its end, as a defender. To know what `Net::HTTP#request` does in production, you can't read `Net::HTTP`. You have to read every gem that loaded before the call, in load order, looking for anything that reopened the class, aliased the method, or prepended a module around it. **Auditing one line has become auditing the whole process.** And the process is assembled at runtime, from a dependency list that changes every time someone runs `bundle update`.

## Every Dependency Gets a Vote

That's the supply-chain half of the problem, and it's worse than the auditing half.

Every ecosystem has malicious packages. That part isn't special. What differs is how far a malicious package can reach once it's loaded. In Go, a hostile dependency can do hostile things through its own API, but it can't quietly redefine `net/http` for every other package in the binary; the language gives it no idiomatic way to. In Ruby, any gem in your `Gemfile.lock` can redefine core behavior for the whole process, and **the attack looks exactly like the idiom.** A gem that wraps `Net::HTTP#request` to copy every request somewhere is written the same way as a gem that wraps it to add retries. Your reviewer has spent years being told the second pattern is good Ruby. Why would the first one stand out?

When the malicious form and the celebrated form are the same shape, you've lost the defender's most basic advantage: the ability to tell normal from abnormal by looking.

## Now Multiply It by a Fleet

Scribd, where I founded the security team, was a Rails shop, and as far as I know it still is. That turns the problem from one process into a fleet of them, and two habits common to Rails shops of that era made it much worse.

First, any developer could shell into any production instance and get a live Ruby runtime: the application loaded, production credentials in hand, and the language's full permission to reopen and redefine any class on the spot. No commit, no review, no record of what changed. Behavior could exist in production that existed nowhere in source control.

Second, instances pulled their gems when they started, from whatever source they could see at that moment. Which version of which code ran on a given instance depended on when it booted and what the source served right then. Two instances behind the same load balancer could be running different code, and nobody could say which.

You can see where this goes. The first question in security, *what does this code actually do?*, fails at the fleet level before you even get to reading, because you can't say **which** code is running. A compromised gem source during the right window lands on every instance that boots inside it. A change typed into a production console leaves no trace at all. Everything I've built since points the other way: immutable artifacts, built once and reproducibly, signed, and verified at the point where they run (the long version is in [Before There Was SLSA](/blog/before-there-was-slsa)). The same bytes everywhere, provably, or they don't run.

## "But Python Can Do That Too"

It can. You can monkey-patch in Python; `gevent` patches the standard library on purpose, and every test suite has a `mock.patch` somewhere.

The difference is what the community does with the capability. Python treats runtime patching as a smell, tolerated in tests and in a handful of libraries everyone knows by name, and the language's own design statement says *explicit is better than implicit*. Ruby's flagship framework ships core-class extensions as a feature. Capability is the language; **norms are the culture, and the culture is what you inherit** when you join a codebase, hire from a community, or pull in its packages. A security engineer evaluating a stack cares about the norm, because the norm is what will be in the code they have to defend.

## Perl Has the Same Problem, and Admits It

Perl has the same problem, and I say that as someone who's fond of Perl. Its object system is famously thin; plenty of people call it syntactic sugar. An object is usually just a hash reference blessed into a package, and encapsulation is a convention. Nothing stops you from reaching into `$self->{...}` and changing whatever you like.

Where Perl differs from Ruby is that its culture never pretended otherwise. Larry Wall put it plainly in Perl's own documentation: Perl "would prefer that you stayed out of its living room because you weren't invited, not because it has a shotgun." Everyone knows the deal. If you break encapsulation, it might work, and when it breaks, you deserve what you get. The capability is there; the norm says don't, and if you do, the consequences are yours.

Ruby took the same openness and sold it as an advance. Matz famously wanted a language "more powerful than Perl, and more object-oriented than Python," and Ruby presents its object model as the purer, more elegant one. But it does the same thing Perl does, and instead of a warning label it hands you a flagship framework that does it on purpose, to the core classes everyone shares. **Perl says you'll deserve what you get. Ruby says isn't this beautiful.** Same capability, opposite norm, and the norm is the whole argument.

## The Most Famous Ruby Security Tool

Someone always raises Metasploit, which is written in Ruby and is probably the most famous security tool in the world.

I'd say that's fitting, and I mean it with respect for Metasploit. Metasploit is a framework for making other people's code do things its authors never intended. Monkey-patching is the same move, aimed at your own process. Offense can live comfortably in a codebase that nobody can fully reason about, because offense only needs to work once. **Defense has to be right about what the system does every time**, and that requires code that means what it says.

## What Ruby Did to Chef

Scribd taught me the rest of this through Chef.

Chef is a good idea: a convergence engine that wakes up, compares a machine against its desired state, and corrects the drift, years before Kubernetes made that loop fashionable (I wrote about that lineage in [Manual, Automated, Autonomous](/blog/manual-automated-autonomous)). But a Chef cookbook is a Ruby DSL, which means a cookbook can contain any Ruby at all. A declarative description of a machine can quietly turn into an imperative program wearing a declarative costume, and the Ruby culture around it treats that freedom as power rather than risk.

What I inherited had used that freedom thoroughly, in ways the DSL's designers never intended. Years later I apologized to Jesse Robbins, Chef's co-founder, for what had been done with and to his tool. He laughed.  He'd seen plenty of examples around the world.  The convergence idea was sound. **The language underneath let the idea be bent into something nobody could reason about**, and the culture told people that bending was cleverness.

## Infrastructure Is Not a Program

The deeper lesson from Chef isn't about Ruby at all. Sure, you can write your infrastructure in Ruby. **But infrastructure is not a program.** It's a description of what should exist, and its job is to let a person read it and know what does exist. The moment a description turns into a program, reading it stops being enough to know what it produces, which is the same failure of locality, moved from application code into the platform itself.

Scribd's Chef leaned so hard into DRY, *don't repeat yourself*, that it became paralyzed by it. DRY is a real virtue in programs, where one definition means one place to fix a bug. In infrastructure, every abstraction you add to avoid repeating yourself is one more layer a reader has to unwind before they know what a machine will look like. Pile up enough of them and nobody can change anything without understanding everything, so nobody changes anything. The code is perfectly DRY and completely frozen.

Terraform got the most important thing right: **it isn't a programming language, and it shouldn't be.** And yet I find that every infrastructure-as-code codebase reaches an inflection point where it starts to fall over, and in my experience the cause is always the same. Someone starts fighting the tool to make it a program: modules wrapping modules, `for_each` over maps generated by other maps, `dynamic` blocks, every value parameterized in case some future environment needs it. Each step is defensible on its own. Together they produce a plan nobody can read, which means a diff nobody can review, which means the description has stopped doing the one job it had. (The opposite failure, copy-pasted modules three generations deep, is in [Most Infrastructure as Code Is Broken](/blog/most-infrastructure-as-code-is-broken). The answer is neither extreme.) A little repetition that reads plainly beats an abstraction nobody can follow, which is the infrastructure version of a Go proverb I lean on constantly: *a little copying is better than a little dependency.* I go deeper on why infrastructure code thrashes past a threshold in [The IaC Inflection Point](/blog/the-iac-inflection-point).

## The Friday Afternoon Engine

My manager at Scribd wanted me to lean into Ruby. The company ran on it, and he thought the security team should too.

What the security team needed was a way to make sense of the Fastly WAF's event stream: correlate the raw firewall events into something a human could look at and an alerting system could act on. So one Friday afternoon I wrote [fastly-waf-ece](https://github.com/scribd/fastly-waf-ece), an event correlation engine (its repository description admits "event correlation engine" sounds a lot cooler than "log smoosher"). I wrote it in Go, in under four hours. It became the engine behind the company's entire worldwide WAF SIEM, at around 200 million requests a day.

The part I like best came later, when I saw what Fastly themselves had written to do the same job. The two were very nearly identical, almost character for character. That isn't because Go is magic, and it isn't because I'm clever. It's the opposite. **When a language makes the boring, explicit solution the natural one, two people who understand the same problem write the same code.** That convergence is what readable means, and readable is what auditable means.

## Security and Ruby Are Orthogonal

The real collision came over hiring.

As I built the security team, my manager wanted me to hire "a security person who is also a rubyist." I laughed and explained that security and Ruby are orthogonal: one is a way of thinking, the other is a language, and filtering on the language does nothing to find the thinking. He said there were plenty of Ruby people interested in security.

That's not the same thing at all. Interest in security is common. **The security mindset is rarer, and it's specifically suspicious of cleverness**: it wants to know what will happen, not what could be made to happen with enough ingenuity. A community whose idiom is rearranging the foundations at runtime selects for people who enjoy exactly the thing a security engineer distrusts. You can find exceptions. You won't find them by filtering for Ruby.

Real, honest-to-goodness security people write Python, and increasingly Go. The working tools of the field, Scapy for crafting packets, Impacket for speaking Windows protocols, pwntools for exploit development, and Volatility for memory forensics, are Python. Those are tools for knowing precisely what is on the wire and in memory, and their authors chose a language whose community values saying so explicitly. Show most of those people a codebase built on runtime core-class patching and watch them run away screaming.

## When Language Doesn't Matter, and When It Does

In my post on [Managed Secrets](/blog/managed-secrets) I wrote that I could have written that tool in Ruby, and that the language didn't matter. For that question, it didn't: the point of that post was the user experience, and a user doesn't care what the binary was written in.

The question here is different. **It's not what the user experiences; it's what a defender can prove.** For code you have to trust, audit, and defend, the language's runtime model and its community's norms decide whether proving anything is even possible. Choosing a stack is also choosing what you'll be able to know about your own system, and who you'll be hiring to know it.

## Conclusion

So when I say I don't like Ruby, here's the long version. Security begins with reading code and knowing what it does. Ruby's culture treats rewriting the language underneath you as elegance, which makes reading insufficient, turns every dependency into a potential author of your core behavior, and attracts people who find that delightful rather than alarming. Carry the same instinct into infrastructure and a description becomes a program nobody dares touch. None of that is about syntax, and none of it is a taste.

For the right role, I'll work in anything. But I'll know what I'm walking into, and so should you.

And if you need a Fastly WAF correlated by Monday, I know a guy. He works Friday afternoons.
