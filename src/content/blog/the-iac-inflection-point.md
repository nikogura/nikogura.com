---
title: "The IaC Inflection Point: Why Infrastructure Code Falls Over"
excerpt: "Every infrastructure-as-code system starts out fine. Then, at some threshold nobody can quite name, it starts to thrash. The threshold isn't measured in resources or lines; it's the point where reading the code no longer tells you what it does, and where the checks you run are stale before you act on them. Getting better at the old approach only gets you there faster."
publishDate: 'Dec 17 2026'
tags:
  - Infrastructure
  - Architecture
  - Engineering
isFeatured: false
---

## The IaC Inflection Point: Why Infrastructure Code Falls Over

I'm consulting with several shops right now, and they all have the same problem: their Terraform has become too complicated. Not broken, exactly. It still applies. But nobody wants to touch it, every change takes longer than the last, and the plan output has become something people skim rather than read.

None of these teams did anything stupid. Their infrastructure code started out fine. Clean, readable, a pleasure to work in. Then, somewhere past a threshold nobody can quite define, it started to thrash.

I've watched this happen to every infrastructure-as-code system I've worked with, across a lot of years and a lot of tools. Not just Terraform. Chef did it. Ansible does it. YAML does it. XML did it before most of today's engineers were born. **The tool changes; the inflection point doesn't.** So the interesting question isn't what's wrong with Terraform. It's what that threshold actually is, and why crossing it produces thrashing instead of a gentle slowdown.

## Two Walls That Look Like One

When infrastructure code falls over, it's usually hitting one of two walls, and from the inside they feel identical: everything gets slow, risky, and frightening.

The first is a **comprehension wall**: the code has grown past the point where reading it tells you what it will produce. The second is a **coordination wall**: the process that applies the code depends on checks that are already stale by the time anything acts on them. Most struggling shops are pressed against both at once, which is part of why the problem feels so shapeless.

## The Comprehension Wall: Descriptions Are Not Programs

Infrastructure code is a description. Its job is to let a person read it and know what exists, or what will. **Infrastructure is not a program**, and the formats we describe it in were never meant to be programming languages.

Every generation of the industry learns this the hard way, with a different format.

**XML** was a way to represent data. Then Ant build files grew conditionals and loops, Spring wired entire applications together in XML configuration, and XSLT turned XML into an honest-to-goodness programming language written in angle brackets. Each step made sense locally. The result was a decade of configuration nobody could read and code nobody could debug.

**Puppet** came later, and it started from the careful corner. It was built in Ruby, but it gave people its own declarative language instead of Ruby itself, and kept that language deliberately limited so a manifest stayed close to a plain statement of what should exist. That restraint was the right instinct, and it chafed because it was written by developers. Real environments wanted loops, conditionals, and computed values, and the people asking for them didn't get far: Puppet Labs was, let's say, less than timely in responding to pull requests. I know that from my own experience at the time, and from conversations with Jesse Robbins and Adam Jacob.

**Chef** grew in part out of that frustration, and it went to the other extreme: a real programming language, Ruby, dressed up as a description. A cookbook could contain anything, so cookbooks eventually did. I wrote about what that did at Scribd in [Why Security People Run From Ruby](/blog/why-security-people-run-from-ruby): the code leaned so hard into DRY, *don't repeat yourself*, that it became paralyzed by it. Perfectly DRY and completely frozen.

Puppet, meanwhile, found it had painted itself into a corner, and the way out was a series of escape hatches bolted on over the years: templates, custom functions written in Ruby, iteration and lambdas in the language itself. Each one made Puppet more dynamic, and the destination was exactly where Chef had started. Two tools began at opposite ends of the spectrum and converged on the place neither was designed to be.

Pulumi and the CDK are Chef's bet placed again a decade later: a real programming language presented as a way to describe infrastructure, with every feature of the language available to anyone who reaches for it. Someone always reaches.

Notice who is making the mistake. It isn't only the teams using these tools. The people who wrote Puppet, Chef, Ansible, and Pulumi made it first, in the design of the tools themselves. They're developers, and a developer handed the job of describing infrastructure reaches for what developers know: variables, loops, functions, abstraction. Each of those tools pushed programming into a description because its authors couldn't picture wanting less. Their users then make the same mistake one level up, with the features the authors handed them. The thrashing is designed in before the first line of anyone's infrastructure is written.

**Terraform** got the most important thing right: HCL isn't a programming language, and it shouldn't be. So teams fight it until it becomes one anyway. Modules wrap modules. `for_each` iterates over maps generated by other maps. `dynamic` blocks generate blocks. Every value is parameterized in case some future environment needs it, and that environment never arrives.

**YAML** is going through it right now. Helm templates YAML with text substitution, so the thing you review isn't the thing that gets applied. Ansible grows `when:` and `loop:` until a playbook is a program with indentation errors. CI workflow files accumulate expression languages and conditionals until a pipeline definition needs its own debugger.

The pattern is always the same. **A format succeeds because it's readable. Then people push computation into it, and it loses the readability that made it valuable, while never becoming a good programming language either.** You end up with the worst of both: a description you can't read and a program you can't test.

## Why It's a Threshold, Not a Slope

If complexity just made things a little worse with every addition, teams would notice early and correct. They don't, because the decline isn't gradual. It's a feedback loop, and loops have tipping points.

It goes like this:

1. The codebase gets big enough that a change might affect something nobody can see.
2. Changes start to feel risky, so the team adds structure to manage the risk: a shared module, a wrapper, a variable "so we only change it in one place."
3. Every layer of structure makes the code harder to read.
4. Harder to read means riskier changes, which brings you back to step 2, a little deeper.

Every turn of that loop is a reasonable decision. That's what makes it a trap. Nobody makes a bad call; the team keeps making the locally sensible move until the whole thing seizes.

And the threshold is ill-defined for a reason: **it isn't measured in resources, files, or lines. It's measured in people.** The line is where no one can read the description and know what it will produce anymore. That depends on how much a person can hold in their head, how many layers stand between a resource and its definition, and who has left the team. The same codebase can be fine with three engineers who built it and unworkable after two of them leave. Nothing about the code changed. Its readers did.

## When the Surface Lies

Here's what the far side of the line looks like in production.

A client of mine runs Terraform under Terragrunt, and a plan takes forty-five minutes. At the surface, where engineers read and review, the base machine image was pinned to a version. Three layers down, through modules wrapping modules and inputs handed from stack to stack, the value that actually reached the instances resolved to *latest*. Nobody wrote anything careless. Each layer did something locally reasonable with the layer above it, and the sum was a pin that didn't pin.

Then a new base image was published. What should have been a phased, safe rollout became an instant replacement of the production fleet, all at once, and the result was an outage.

The outage wasn't the worst of it. The SRE team reported what the system had actually done, and they were publicly called liars, because anyone reading the surface of the code could see the version was pinned. The code said one thing and did another, and the people who told the truth about what it did took the blame for the difference.

Set the blame aside, though, because the incident proved something more important than who was right. **Nobody in that organization could tell what their infrastructure code would do until it did it in production.** Not the engineers who wrote it, not the reviewers who approved it, and not the people who read it afterward and were certain it said otherwise. Production was the only place the behavior of the code could be discovered. That isn't a team that made a mistake. It's a system that can't be reasoned about, and an organization that can't predict its own changes has no way to make any of them safe, phased rollout or not.

That's the real cost of the comprehension wall. Once reading the description no longer tells you what it does, the description stops being documentation and becomes evidence, and it's evidence against whoever reports the system's actual behavior. A forty-five-minute plan doesn't save you either. Nobody reruns a forty-five-minute plan to check a hunch, and nobody reads one end to end.

The fix isn't better reviewers or a sterner review checklist. It's a description where the surface is the truth: the version pinned where it's used, not where it's declared and then passed through three layers that each get a chance to override it, and the rendered result, the thing that will actually be applied, as the thing a person reviews.

This is also why switching tools never fixes it. Teams that hit the wall in Terraform move to Pulumi or the CDK and rebuild the same thing in a real programming language, which crosses the line sooner, because now it's literally a program. The tool-switchers in [Most Infrastructure as Code Is Broken](/blog/most-infrastructure-as-code-is-broken) are half right: the implementations are broken. They just carry the breakage with them.

## The Coordination Wall: Checks That Expire

The second wall shows up in how infrastructure code gets applied, and the clearest example I've seen came from my time at AWS, working on Global Accelerator. I saw it in my first week, and I said so in my second.

AWS had plenty of automation. What it didn't have was autonomy. The automation was imperative: a sequence of steps, run from outside, each one telling a system what to do. And the safety model matched. The mandate was "check this before deploying." So we did. We checked. Then the deployment started, and by the time it ran, the ground had shifted underneath it. The thing we'd checked was no longer true. Things fell over, the alarms went off, and management was understandably unhappy about the alarms.

The checks weren't wrong. **They were stale.** A check tells you about the world at one moment, and the deployment acts on the world at a later one, and the world doesn't hold still in between. Looking manually once before and once after leaves exactly the window where things actually break with nobody watching. What was missing was the middle: continuous observation of the system while it changed.

Think of it as finding your way through a dark room using a camera's flash as a flashlight. Each flash shows you the room exactly as it was for that instant, and then you're back in the dark, moving on a picture that's already out of date. A strobe would have been better, since at least it shows you the room at regular intervals and you can watch things move between them. But what you actually need is a video camera: a continuous picture of the room while you walk through it. Every company that changes running systems needs that, not a better flash.

This isn't a criticism of one team. It's how AWS operates broadly, and it shows in the tooling. AWS leans on CloudWatch, which is better than nothing, but it's a clunky, lowest-common-denominator tool, built to cover every service adequately rather than to let anyone watch one service well. Prometheus, with a real query language and alerting built on conditions rather than eyeballs, is far more capable and far more usable (I've written about [Prometheus and OpenTelemetry](/blog/prometheus-and-opentelemetry) separately). It goes past the video camera, too: `predict_linear` fits the recent trend of a series and projects it forward, so you can alert on where a system is heading, the disk that will be full in four hours, before it gets there. The flash shows you the past, the camera shows you the present, and a predictive query shows you the likely future. When your monitoring is awkward, people look less often, and looking less often is precisely the gap that hurt.

This is the wall from [Puppets and Octopi](/blog/puppets-and-octopi). Imperative orchestration needs a central actor that knows the current state, and "the current state" is a fiction the moment you've read it. The more puppets, the more strings, the more checks that expire between reading and acting. Check-then-act is a race, and at scale you lose it constantly.

When I laid this out in my second week, the reasonable response came back: "How can you say that? You've only been here a couple of weeks!" So I told them what their complaints sounded like. I'd never seen a single one of their internal emails. I didn't know their specifics, and I didn't need to: I knew the pattern, and the pattern tells you what the people living inside it will say. They told me I was quoting, nearly word for word, complaint emails that had been circulating internally for years.

That wasn't insight into AWS in particular. **It's the patterns, not the specifics.** Structural problems produce the same symptoms everywhere they occur, so once you've lived through a pattern a few times, you can describe the complaints before you've read them.

I've heard the same objection since, years later, from a consulting client: "How can you say this? You just started." It's the same answer every time. Think of spotting a memory leak on a graph of memory usage over time. You don't need to read the code, know the service, or understand the business. The shape gives it away: the slow climb that never comes back down, the sawtooth that ratchets a little higher after every restart. Once you know the profile, you can spot it anywhere. Organizations and their infrastructure have profiles too, and the profile is visible long before the specifics are. That's also how you know it's architecture and not people. Individuals vary. Architecture repeats itself, down to the wording of the emails.

## Training the Cat

Here's what made Global Accelerator instructive rather than just painful. When the alarms went off, the response was to optimize the orchestration: more checks, stricter sequencing, tighter mandates, more process around the strings. **They were tangling the puppet strings and then trying to optimize the tangle.**

That's the trap from [The Best Dog Trainer in the World](/blog/the-best-dog-trainer). When an approach is fundamentally mismatched to the problem, getting better at the approach doesn't help; it just makes you more efficiently wrong. Better pre-deploy checks don't close a gap that exists because checks are point-in-time. A more disciplined sequence doesn't fix a model that requires one actor to know everything. The tells are all there: competent people failing repeatedly at the same class of problem, a growing pile of workarounds, and every retrospective ending in "we just need to be more disciplined". We **do** need to be more disciplined, at design time. Choose the right solution for the domain. Don't drive the square peg into the round hole with a bigger hammer.

The comprehension wall springs the same trap. When the Terraform gets hard to change, the reflex is more structure: another module, a better wrapper, Terragrunt to orchestrate the stacks, a pipeline to sequence the applies. Each one is a better version of the thing that's failing. You're dog-training a cat.

## What Works

The cure for both walls has the same three parts.

**Plain descriptions.** Keep the description readable by a person who didn't write it. A little repetition that reads plainly beats an abstraction nobody can follow; the Go proverb *a little copying is better than a little dependency* applies to infrastructure even more than to code. When the description gets too big to read, split it along real ownership boundaries, not by wiring the pieces back together with outputs feeding inputs.
**Computation outside the description.** Sometimes you genuinely need to compute a configuration. Fine: do it with a purpose-built, deterministic tool like Jsonnet or Kustomize, render the result to plain data, and review and commit *the rendered output*. Render, review, commit. Generate the description however you like; what a human reviews and what gets applied is the plain description itself, so reading it still tells you what it does.

**Continuous convergence and continuous observation.** Stop relying on checks that expire. A controller that reconciles continuously has no "before" and "after": it compares desired state to actual state over and over, and corrects the difference whenever it appears. That's the octopus model, and it's the heart of [DDCRI](/blog/ddcri): Flux for workloads, Crossplane for cloud resources, each converging its own domain. Pair it with continuous observation, metrics and alerts on conditions as they happen, and [continuous acceptance tests](/blog/continuous-acceptance-tests) that prove the running system still matches intent. Then nobody has to remember to look, because the system is always looking.

Terraform still has a place in this. It's a good tool for laying down a foundation: the accounts, the networks, the clusters the controllers run on. Keep that layer small and plain, and let the controllers handle everything that needs to stay true over time.

## How to Tell You're Near the Line

The threshold is ill-defined, but the approach is not. Watch for:

- **Plans nobody reads.** When reviewers skim the plan output, the description has stopped doing its job, and the one dangerous change will hide in the noise.
- **Unwinding before reading.** If answering "what will this resource look like?" means tracing through three modules and a generated map, you've crossed from description into program.
- **Pins that don't pin.** If a version that's pinned at the surface can be overridden, defaulted, or resolved to *latest* anywhere below it, the pin is a comment. Ask where the value is actually decided, not where it's written.
- **Plans measured in coffee breaks.** A plan nobody can afford to run twice is a plan nobody uses to answer a question.
- **Fear of the obvious change.** When a simple change gets deferred because nobody is sure what else it touches, the feedback loop has started.
- **Expiring checks.** If your safety model is a check before a change and a look after, you have an unobserved window, and something will eventually break in it.
- **Optimizing the process.** When the answer to every incident is more steps, more sign-offs, and more sequencing, you're getting better at the wrong thing.

## Conclusion

Infrastructure code doesn't fail because teams are careless. It fails because descriptions get pushed into becoming programs until nobody can read them, and because imperative processes rely on checks that are stale by the time anyone acts. Both walls show up past a threshold, both make things thrash instead of slow down, and both tempt you to optimize the very thing that's failing.

The way through is the same every time: keep descriptions plain enough to read, push computation out to a deterministic renderer and review what it renders, and replace point-in-time checks with systems that converge and observe continuously.

The deterministic render is what makes the rest possible. When the same inputs always produce the same output, you can find out what a change will do before it does it: render it, read it, diff it against what's running, and test it, all before anything touches production. That's shifting left in the sense that actually matters. Not more gates bolted onto the end of the pipeline, but moving the moment you learn what your code does from production, where the client above learned it, back to review, where it costs a diff instead of an outage. The surface stops lying because the surface *is* the render.

None of this depends on the tool, and the clearest proof I have came through Chef, the same Ruby-based tool that froze Scribd in place. At Apple Pay, the fleet of roughly 30,000 bare-metal servers was managed by a bespoke Puppet arrangement only a couple of people understood. I replaced it with plain, standard Chef that anyone could read. The language could do anything; the discipline was in not letting it.

Not everyone loved it. One SRE called it "evil", because it kept reverting his manual changes. That was the system working exactly as designed, and it showed the imperative mindset was alive and well even there. I told him, "If that's evil, then we need *more* evil!"

When Apple Pay launched in China in February 2016, more than 38 million bank cards were linked in the first twelve hours, and the fleet didn't merely survive the surge, it thrived. That's what this philosophy buys: not tidiness, but a system that holds when the load arrives.

Keep the description plain, render it deterministically, and watch the system continuously, and the threshold stops being a cliff. Ignore it, and you'll reach the inflection point on whatever tool you pick next, just a little sooner.
