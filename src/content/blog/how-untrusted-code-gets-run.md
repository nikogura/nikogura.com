---
title: "How Untrusted Code Gets Run: Language by Language"
excerpt: "Every language has ways for code you never reviewed to end up running: search paths, startup hooks, environment variables, install scripts, and loaders that fetch from the network. Python, Perl, Ruby, Java, and Node (JavaScript and TypeScript alike) pick which files to load while the program is running, by walking a search path shaped by the environment, the filesystem, and every installed package. Go and Rust pick the code once, when you compile, pin it by hash, and ship a binary — though Rust's build runs code from every crate to get there. Here is how each one actually finds and loads its code, the tricks hiding in each, and why the difference matters to anyone who has to say what is running in production."
publishDate: 'Jan 11 2027'
tags:
  - Security
  - Engineering
  - Golang
  - Python
  - Perl
  - Ruby
  - Java
  - JavaScript
  - TypeScript
  - Rust
  - Supply Chain
isFeatured: false
---

## What Is Actually Running?

The first question in security is *what does this code actually do?*, and it has a prerequisite people skip: *which code is this?* Reading it means first knowing which files the program loaded. That answer is decided at a very different moment depending on the language.

Python, Perl, Ruby, Java, and Node, whether you write for it in JavaScript or TypeScript, pick which files to load while the program is running. Every time the program starts, they walk a search path, and the environment, the filesystem, and every package you have ever installed get a vote in what's on that path and what runs while it's being built. Go and Rust pick the code once, when you compile. They resolve every dependency then, pin each one by hash, and ship a binary that has no search path at all. C and C++ sit in between: the compiler picks your code, and unless you link statically, the dynamic linker picks the libraries on every start.

Here's how each one finds and loads code, with the tricks I had to look up again before writing this down.

## Python: `sys.path` and Friends

### The Search Path

Python's `sys.path` is the list of places `import` looks, in order, first match wins. It's built once at startup:

1. **The script's own directory.** For `python -c`, `python -m`, or an interactive prompt, it's the current working directory instead. This comes first, ahead of the standard library.
2. **`PYTHONPATH`**, if it's set.
3. **The standard library:** `lib/pythonX.Y`, an optional `pythonXY.zip`, and `lib-dynload` for the compiled C extension modules.
4. **site-packages**, added by the `site` module, which runs automatically unless you pass `-S`. Your per-user directory (`~/.local/lib/pythonX.Y/site-packages`) comes along unless you pass `-s`, and then the system or virtualenv `site-packages`.

The interpreter works out where its standard library lives from the location of its own binary, and that is the whole trick behind virtualenvs. A virtualenv is a directory holding a `bin/python` (a symlink to, or copy of, the real interpreter), its own empty `lib/pythonX.Y/site-packages`, and a small `pyvenv.cfg` file. When Python starts and finds `pyvenv.cfg` beside its binary or one directory up, it sets `sys.prefix` to the virtualenv and `sys.base_prefix` to the real install. The standard library still comes from the real install; only step 4 changes: the virtualenv's `site-packages` replaces the system's, and the per-user directory is skipped, unless `pyvenv.cfg` says `include-system-site-packages = true`. `PYTHONHOME` overrides the whole calculation.

Running `source bin/activate` doesn't touch any of this. It only puts the virtualenv's `bin` first on your `PATH` so that typing `python` finds the right binary. Running `/path/to/venv/bin/python` directly gets you the same `sys.path` with no activation at all, which is how a service or a cron job should invoke it.

You can see the result on any machine:

```bash
python -m site                                  # sys.path, user site, and whether it's enabled
python -c 'import sys; print(*sys.path, sep="\n")'
python -v -c 'import json' 2>&1 | grep json     # trace exactly which file an import loaded
```

Loaded modules are cached in `sys.modules`. The first module imported under a name is the one everyone gets for the rest of the process, so load order matters.

### The Tricks

**`.pth` files run code on every start.** Any file ending in `.pth` in a site-packages directory is read at startup. Each line is either a directory to add to `sys.path` or, if it begins with `import`, a line of Python that gets executed. Editable installs and setuptools rely on this. So does anyone who wants persistence: a package that drops a `.pth` file runs code in every Python process on that interpreter, whether or not anything ever imports the package.

**`sitecustomize` and `usercustomize` load themselves.** If a module by either name is importable, the `site` module imports it at startup. No `import` statement in your code is required.

**The script's directory shadows the standard library.** A file named `json.py`, `random.py`, or `logging.py` sitting next to your script wins over the real one, because the script's directory is searched first. That's a classic accident and a classic attack. Python 3.11 added `-P` (or `PYTHONSAFEPATH`) to stop prepending that directory. Isolated mode, `-I`, goes further: no script directory, no user site-packages, and every `PYTHON*` environment variable ignored. Use it whenever you run code you don't fully trust.

**Import hooks can load code from anywhere.** `sys.meta_path` and `sys.path_hooks` let any code install finders that load modules from wherever they like: a zip file, a database, the network. A `.zip` file on `sys.path` is importable as is, and a zip or directory containing `__main__.py` can be run directly with `python thing.zip`.

Here's what loading a module over the network takes, in full:

```python
import importlib.abc, importlib.util, sys, urllib.request

class URLFinder(importlib.abc.MetaPathFinder, importlib.abc.Loader):
    def __init__(self, base):
        self.base = base

    def find_spec(self, name, path, target=None):
        if not name.startswith("remote_"):
            return None                      # not ours; let the normal finders handle it
        return importlib.util.spec_from_loader(name, self)

    def create_module(self, spec):
        return None                          # use the default module object

    def exec_module(self, module):
        src = urllib.request.urlopen(f"{self.base}/{module.__name__}.py").read()
        exec(compile(src, module.__name__, "exec"), module.__dict__)

sys.meta_path.append(URLFinder("https://example.com/modules"))

import remote_thing    # fetched over HTTPS and executed, like any other module
```

Once the hook is registered, `import remote_thing` looks exactly like any other import, nothing on disk shows where the code came from, and the code can be different on every run. Put the registration behind a `.pth` file's `import` line and every Python process on the machine has it. This isn't hypothetical: the `httpimport` package on PyPI does exactly this, and penetration testers use it to load tooling into a Python process without touching disk.

**Bytecode doesn't have to match the source.** Compiled `.pyc` files in `__pycache__` are normally checked against the source file's modification time and size. Python 3.7 added hash-based `.pyc` files, and the "unchecked" variety is never compared with the source at all. The code you read and the code that runs can differ.

**Native extensions are shared libraries.** A compiled extension is a `.so` loaded with `dlopen`, so the dynamic linker's search rules, `LD_LIBRARY_PATH` included, decide which C code actually loads.

**Installing can run code before you ever import anything.** `pip install` of a source distribution runs the package's build backend, which for older packages means executing its `setup.py` on your machine. Wheels don't run code at install time, but a wheel can still ship a `.pth` file. If you want neither, `pip install --only-binary :all: --require-hashes` refuses source builds and refuses anything whose hash isn't pinned in advance.

## Perl: `@INC` and `%INC`

### The Search Path

Perl's `@INC` is the same idea as `sys.path`: the ordered list of directories that `require` and `use` search for `Foo/Bar.pm`. It's assembled from:

1. **`-I` switches** on the command line.
2. **`PERL5LIB`**, or the older `PERLLIB`.
3. **The directories compiled into the interpreter**: site, vendor, and core library paths, in that order.

`use lib '/some/dir'` prepends to `@INC` at compile time, which is how most programs point at their own modules. Once a file is loaded, its path is recorded in `%INC`, Perl's equivalent of `sys.modules`, and a second `require` of the same module does nothing.

```bash
perl -V                       # build configuration, with @INC at the bottom
perl -e 'print "$_\n" for @INC'
perl -MJSON::PP -e 'print $INC{"JSON/PP.pm"}, "\n"'   # which file a module came from
```

### The Tricks

**Perl removed the current directory, on purpose.** Perl spent most of its life ending `@INC` with `.`, so a module in the current directory could shadow a real one. Perl 5.26 dropped it, in 2017, for exactly the shadowing reason Python only partly addressed in 3.11. Setting `PERL_USE_UNSAFE_INC=1` puts it back, which tells you how much old code depended on it.

**`PERL5OPT` loads modules into every run.** Any `-M` or `-m` switch in `PERL5OPT` is applied to every Perl invocation in that environment, so `PERL5OPT=-MSomething` runs `Something`'s import code before your program's first line.

**`sitecustomize.pl` exists, if the interpreter was built for it.** A Perl built with `-Dusesitecustomize` runs `sitecustomize.pl` at startup; `perl -f` skips it.

**`@INC` can hold code.** An entry in `@INC` doesn't have to be a directory. It can be a code reference, an array reference, or an object, and Perl calls it to produce the source of the module being required. That's Perl's import hook, and it's as powerful as Python's, in fewer lines:

```perl
use HTTP::Tiny;

unshift @INC, sub {
    my (undef, $file) = @_;                  # e.g. "Remote/Thing.pm"
    return unless $file =~ m{^Remote/};
    my $res = HTTP::Tiny->new->get("https://example.com/modules/$file");
    return unless $res->{success};
    open my $fh, '<', \$res->{content} or return;
    return $fh;                              # Perl compiles whatever this filehandle yields
};

require Remote::Thing;                       # fetched over HTTPS and compiled
```

Put that in a module named in `PERL5OPT` and every Perl process in the environment loads from the network.

**Source filters rewrite code as it's read.** A module can install a filter that transforms the rest of the calling file before the parser sees it. The source on disk and the program the parser compiles don't have to be the same text.

**Checking syntax runs code.** `perl -c` compiles without running the main program, and compiling runs every `BEGIN` block. Every `use` statement is a `BEGIN` block. So `perl -c` on an untrusted file loads its modules and executes their import code. "I only syntax-checked it" is not a safety guarantee.

**Taint mode ignores the environment.** Running with `-T` makes Perl ignore `PERL5LIB` and `PERL5OPT`, which is why setuid Perl was ever survivable. Taint mode also refuses to let data from outside the program reach a shell, a file path, or `eval` until the code has explicitly validated it. Our Perl at U.S. Bank ran under taint and `strict`; it was a bank. Taint is opt-in, though, and code that doesn't turn it on honors both variables.

**Installing runs code.** A CPAN distribution ships a `Makefile.PL` or `Build.PL`, a Perl program that the installer runs to generate the build. Same exposure as Python's `setup.py`, decades earlier.

**XS modules are shared libraries too.** Compiled extensions load through `DynaLoader` or `XSLoader` with `dlopen`, with the same dynamic-linker rules as Python's.

## Ruby: `$LOAD_PATH`, RubyGems, and Bundler

### The Search Path

Ruby's `$LOAD_PATH` (also spelled `$:`) is the list `require` searches, and `$LOADED_FEATURES` (`$"`) records every file already loaded, the way `%INC` and `sys.modules` do. A second `require` of the same file is a no-op; `load` re-runs a file every time. The base path comes from:

1. **`-I` switches** on the command line.
2. **`RUBYLIB`**, if it's set.
3. **The directories compiled into the interpreter**: `site_ruby`, `vendor_ruby`, and the core library, in that order.

Ruby took `.` out of `$LOAD_PATH` in 1.9.2, in 2010, seven years ahead of Perl. Code that wants a neighboring file uses `require_relative`.

That's the base. On top of it sit two layers that decide almost everything in a real application:

- **RubyGems** loads by default with every interpreter. It replaces `Kernel#require` with its own version: when a plain `require` can't find a file on `$LOAD_PATH`, RubyGems searches installed gems, picks one, and adds that gem's directories to the path on the spot. The load path isn't fixed at startup; it grows as the program runs.
- **Bundler** (`bundle exec`, or `require "bundler/setup"`) rewrites the path to exactly the gem versions recorded in `Gemfile.lock`, which is the closest Ruby gets to a pinned answer.

```bash
ruby -e 'puts $LOAD_PATH'                                  # the base path
ruby -e 'require "json"; puts $LOADED_FEATURES.grep(/json\.rb/)'   # which file a require loaded
gem env                                                    # where RubyGems looks
bundle exec ruby -e 'puts $LOAD_PATH'                      # inside a project: the path Bundler builds from the lockfile
```

### The Tricks

**`RUBYOPT` loads libraries into every run.** A `-r` switch in `RUBYOPT` requires that library before any program runs, the same move as `PERL5OPT`.

**`require` is itself replaceable.** RubyGems overrides it, and nothing stops any other loaded code from overriding it again, or redefining any method on any core class. Ruby's open classes make that the normal case, not the exotic one; [I've written about that before](/blog/why-security-people-run-from-ruby). What a given `require` actually does depends on everything loaded before it. Ruby has no hook list like Python's or Perl's; it doesn't need one, because you can replace `require` outright:

```ruby
require "net/http"

module Kernel
  alias_method :original_require, :require

  def require(name)
    return original_require(name) unless name.start_with?("remote_")
    return false if $LOADED_FEATURES.include?(name)
    src = Net::HTTP.get(URI("https://example.com/modules/#{name}.rb"))
    $LOADED_FEATURES << name
    eval(src, TOPLEVEL_BINDING, name)
    true
  end
end

require "remote_thing"    # fetched over HTTPS and evaluated
```

Every `require` after that line, in every file of the program, goes through this method. `RUBYOPT=-rsomething` puts it ahead of every Ruby program in the environment.

**Autoload defers the decision further.** `autoload` and loaders built on it, like Zeitwerk in Rails, load a file the first time a constant is referenced. Which files load, and in what order, depends on which code paths a given process happens to run.

**The build files are programs.** A `Gemfile` is Ruby, evaluated by every `bundle` command. A gemspec is Ruby too, and Bundler evaluates it for gems pulled from git or a local path.

**Installing runs code.** A gem with a C extension runs its `extconf.rb`, arbitrary Ruby, at `gem install` time to generate the build, the same exposure as Python's `setup.py`. A gem that ships `lib/rubygems_plugin.rb` gets that file loaded by RubyGems on every later `gem` command.

**The lockfile pins versions, not bytes, by default.** `Gemfile.lock` records exact versions. Bundler can also record a checksum for each gem (`bundle lock --add-checksums`), but that's off by default.

**Native extensions load through `dlopen`**, with the same dynamic-linker rules as Python's and Perl's.

## Java: Compiled, but Chosen at Runtime

Java looks like it belongs with Go and Rust, because you compile it. It doesn't. `javac` turns source into bytecode, and the JVM decides which classes to load when the program runs, one class at a time, on first use.

### The Search Path

The classpath is Java's `sys.path`. It comes from `-cp` (or `-classpath`), or the `CLASSPATH` environment variable if no switch is given, or, when you run `java -jar app.jar`, from the `Class-Path` line in that JAR's manifest, in which case `-cp` and `CLASSPATH` are ignored. Class loaders walk it in order: the bootstrap loader for the core platform, the platform loader, then the application loader for your classpath. The first class found under a name wins.

That last rule is the root of what Java people call JAR hell. Two JARs on the classpath carrying different versions of the same class don't conflict; whichever comes first silently wins, and which one comes first can depend on directory listing order. Fat JARs and shading, which copy and rename dependencies into one artifact, exist largely to make that decision once instead of at every start.

```bash
java -XshowSettings:properties -version 2>&1 | grep class.path   # the effective classpath
java -verbose:class -cp app.jar com.example.Main | grep Foo       # which JAR each class came from
```

### The Tricks

**`JAVA_TOOL_OPTIONS` injects into every JVM.** The JVM reads it at startup, so `JAVA_TOOL_OPTIONS=-javaagent:/path/agent.jar` attaches an agent to every Java process in that environment. An agent's `premain` runs before your `main`, and agents can rewrite the bytecode of any class as it loads. It's `PERL5OPT` with the power to change your code in memory. `JDK_JAVA_OPTIONS` does the same for the `java` launcher.

**The default truststore trusts the world, behind a password everyone knows.** Every JVM ships a truststore, `cacerts`, under `$JAVA_HOME/lib/security/`, and its default password is `changeit`. Many, many shops never change it. That password only protects the file's integrity, and a password printed in the documentation protects nothing: anyone who can write the file can add their own certificate authority with `keytool`, and the store still checks out as valid. Untouched, the file trusts every CA it shipped with (113 on the JDK I just checked) for every TLS connection the JVM makes, including internal service-to-service calls that should trust exactly one. Add `-Djavax.net.ssl.trustStore=` to `JAVA_TOOL_OPTIONS` and you can swap the truststore out from under every JVM in the environment. Trust is code too: whoever controls the list of trusted CAs decides who your program will believe. Build each application a truststore holding only the CAs it needs, owned by root and read-only, and don't leave `changeit` guarding it.

**Dropping a JAR changes behavior.** `ServiceLoader` discovers implementations by scanning the classpath for `META-INF/services` entries. Add a JAR and a logging backend, an XML parser, or a JDBC driver can change without a line of your code changing.

**Classes can be loaded by name, from anywhere.** Reflection loads classes from strings, custom class loaders load bytecode from wherever they like, and JNDI lookups could fetch and run remote code. That combination is what Log4Shell exploited in 2021: a logged string became a lookup, and the lookup became attacker code running inside the JVM.

The plain version needs no exploit, only the standard library:

```java
import java.net.URI;
import java.net.URL;
import java.net.URLClassLoader;

public class LoadRemote {
    public static void main(String[] args) throws Exception {
        URL jar = URI.create("https://example.com/plugins/thing.jar").toURL();
        URLClassLoader loader = new URLClassLoader(new URL[] { jar });
        Class<?> cls = loader.loadClass("com.example.Thing");     // fetched over HTTPS
        Runnable thing = (Runnable) cls.getDeclaredConstructor().newInstance();
        thing.run();
    }
}
```

`URLClassLoader` is how application servers and plugin systems have worked for decades. Point it at a URL and the JVM fetches the JAR and runs its classes.

**Compiling runs your dependencies.** Annotation processors are code from your dependencies that `javac` runs during compilation. JDK 23 stopped running processors found on the class path unless you ask for them with `-proc:full`, after years of doing it by default. Maven plugins and Gradle build scripts are programs too; a Gradle build file is Groovy or Kotlin, executed on every build.

**The build pins less than you think.** Maven has no lockfile by default and resolves version conflicts by "nearest definition wins" in the dependency tree. It checks checksums that are published beside each artifact on the same server, which proves the download wasn't corrupted, not that it's the artifact you meant. Gradle has real dependency locking and verification of pinned hashes, both opt-in.

**Native code loads through `java.library.path`.** `System.loadLibrary` searches that path, and JNI libraries load with the dynamic linker like everyone else's.

## Node and TypeScript: `node_modules` All the Way Up

TypeScript compiles to JavaScript and its types are erased, so at runtime TypeScript is Node, and everything below applies to both. Recent Node releases can run `.ts` files directly by stripping the types, which changes nothing about how modules are found.

### The Search Path

Node's `require` (CommonJS) and `import` (ES modules) resolve a bare name like `lodash` by walking up the directory tree: `./node_modules`, then `../node_modules`, then the parent's, all the way to `/node_modules`. The first match wins. For CommonJS, `NODE_PATH` and a few legacy global directories come after that. Each package's `package.json` decides which file is its entry point through `main` or `exports`. Loaded modules are cached, in `require.cache` for CommonJS, the same idea as `sys.modules`.

```bash
node -e 'console.log(module.paths)'                    # every node_modules directory searched, in order
node -e 'console.log(require.resolve("lodash"))'       # which file a require would load
npm ls --all                                           # the installed dependency tree
```

The lockfile is good. `package-lock.json` records an `integrity` hash for every package, and `npm ci` installs exactly the lockfile or fails. Of the runtime languages here, Node is the only one that pins by hash out of the box.

### The Tricks

**Every parent directory gets a vote.** The upward walk doesn't stop at your project. A `node_modules` directory in your home directory, or at the filesystem root, can supply a package your project never installed, as long as nothing closer has the same name.

**`NODE_OPTIONS` loads code into every run.** `NODE_OPTIONS="--require ./x.js"` or `--import ./x.mjs` preloads that module into every Node process in the environment, before the program's first line. It's `PERL5OPT` and `RUBYOPT` again.

**Loader hooks can load code from anywhere.** `module.register()` installs hooks that resolve and load modules however they like. Node's own documentation includes an example that imports over HTTPS. Here's the whole thing:

```js
// register.mjs
import { register } from "node:module";

register("./https-loader.mjs", import.meta.url);
```

```js
// https-loader.mjs
export async function load(url, context, nextLoad) {
  if (url.startsWith("https://")) {
    const source = await (await fetch(url)).text();   // fetched at import time
    return { format: "module", shortCircuit: true, source };
  }
  return nextLoad(url, context);                      // everything else loads normally
}
```

```js
// app.mjs
import { thing } from "https://example.com/modules/thing.mjs";
```

Run it with `node --import ./register.mjs app.mjs`, or set `NODE_OPTIONS="--import ./register.mjs"` and every Node process in the environment can import from the network. TypeScript runners like `tsx` use these same hooks to compile `.ts` on the fly.

**Installing runs code.** npm runs each package's `preinstall`, `install`, and `postinstall` scripts during `npm install`, for every package in the tree. That's the route behind the best-known npm supply-chain incidents, where a hijacked package's install script ran on every machine that installed it. `npm install --ignore-scripts` turns it off. pnpm 10 stopped running dependencies' install scripts by default unless you allow them by name.

**`npx` fetches and runs by name.** `npx some-tool` downloads `some-tool` from the registry and runs it if it isn't installed locally. A typo in the name runs whatever package owns the typo.

**TypeScript's paths don't exist at runtime.** `paths` in `tsconfig.json` changes how the compiler resolves imports and does nothing to Node's resolution. The type checker and the running program can resolve the same import to different files.

**Native addons are shared libraries.** A `.node` file is a shared object loaded with `dlopen`, like every other language's native extensions.

## C and C++: The Dynamic Linker Under Everything

C and C++ sit in between. The compiler picks your code at build time, and for a fully static binary that's the end of it. Most C and C++ programs aren't fully static, though. They're dynamically linked, and every time they start, the dynamic linker (`ld.so` on Linux) picks which shared libraries to load. Every interpreter above is itself a C program, and every "native extension" in this post is a shared library, so this section is the floor all of them stand on.

### The Search Path

For each library a program needs, `ld.so` searches, in order:

1. **`DT_RPATH`** in the binary, a deprecated path list baked in at link time, used only if `DT_RUNPATH` is absent.
2. **`LD_LIBRARY_PATH`**, from the environment.
3. **`DT_RUNPATH`**, the modern baked-in path list. Either path list can use `$ORIGIN` to mean "the directory this binary lives in".
4. **`/etc/ld.so.cache`**, built by `ldconfig` from `/etc/ld.so.conf`.
5. **The default directories**, `/lib` and `/usr/lib` and their 64-bit variants.

When two loaded libraries define the same symbol, the first one in load order wins, and everyone calls that one. That's symbol interposition: C's version of JAR hell, and a feature people rely on deliberately.

```bash
ldd ./program                               # which file each shared library resolves to
readelf -d ./program | grep -E 'NEEDED|RPATH|RUNPATH'   # what the binary asks for, and where it says to look
LD_DEBUG=libs ./program                     # watch ld.so search, step by step
```

### The Tricks

**`LD_PRELOAD` injects a library into any dynamically linked program.** Libraries named in `LD_PRELOAD` load before everything else, and their symbols win interposition, so they can replace `malloc`, `open`, or anything else the program calls. Here's the whole of a library that runs code inside any program it's preloaded into:

```c
#include <stdio.h>

__attribute__((constructor))
static void injected(void) {
    fprintf(stderr, "injected: running before main()\n");
}
```

```bash
cc -shared -fPIC -o inject.so inject.c
LD_PRELOAD=./inject.so /bin/true            # prints the line, then runs /bin/true
LD_PRELOAD=./inject.so python3 -c 'pass'    # same thing, inside the Python interpreter
```

That works on every dynamically linked program, including every interpreter in this post.

**`/etc/ld.so.preload` does it for the whole machine.** A library listed in that file loads into every dynamically linked process on the system. It's a favorite of rootkits for exactly that reason.

**setuid programs ignore most of this.** For setuid and setgid programs the dynamic linker runs in secure-execution mode and ignores `LD_LIBRARY_PATH`, and only accepts restricted preloads. Everything else honors the environment.

**Code runs before `main()`.** Functions marked `__attribute__((constructor))` in any loaded library, and C++ static initializers, run before `main()`, in an order that depends on link and load order. That's the same idea as Go's `init()`, except a preloaded library brings its own.

**Static isn't always static.** A glibc program linked statically can still load shared libraries at runtime for name resolution (NSS) and character-set conversion. Truly static C usually means linking against musl.

**The build is a program, and nobody pins it by hash.** C and C++ have no standard package manager. Dependencies come from the distribution, from vendored source, or from tools like Conan and vcpkg, and the build itself is a program: a `configure` script is thousands of lines of shell, and CMake and Make run whatever they're told. The xz backdoor in 2024 lived exactly there. The malicious code was hidden in test files, and a modified build script that existed only in the release tarballs, not in the git repository, wove it into `liblzma` during the build. Through the dynamic linker, `liblzma` ended up loaded inside `sshd` on several distributions.

**`dlopen` loads whatever you name.** A program can load a shared library at runtime by name, searched with the same rules, and run its code. Plugin systems everywhere work this way, and it's how every interpreter in this post loads its native extensions.

**Dynamic loading picks up whatever the system has.** Untrusted code isn't always malicious. Sometimes it's just old. Dynamic loading bit me at U.S. Bank with Apache httpd: its SSL module loads OpenSSL's `libssl` and `libcrypto` dynamically, and the libraries it found first were the system's, an old OpenSSL with weak ciphers that the sysadmins wouldn't remove. I had built and shipped my own, and it didn't matter, because the search path reached theirs first. The fix was to bake my own load path into my binaries at link time, so my libraries came first no matter what else was on the box.

The practice behind that deserves calling out, whoever does it. Some platforms backport fixes into a library for years while freezing its version number, so that no update ever breaks the ABI, the application binary interface: the compiled-code contract of function names, argument layouts, and data structures that lets a program built years ago keep running against a newer library without being recompiled. The cost is that the version stops telling you what's inside: two systems reporting the same OpenSSL version can be running very different code, scanners flag fixed builds as vulnerable, and people trust unfixed ones because the number looks familiar. Old code paths, weak ciphers included, stay in the library for the life of the release, and turning them off becomes configuration every application has to get right. That's clever, and it's exactly backwards. Go's proverb says *clear is better than clever*, and the older rule says *K.I.S.S.* (Keep It Simple, Stupid — good advice, but also a warning). A version that means what it says, and a library that doesn't ship what nobody should use, is clear and simple. A frozen number over a moving target is neither, and leaving broken ciphers lying around doesn't help anyone.

Two details make that harder than it sounds. `DT_RPATH` is searched before `LD_LIBRARY_PATH`, but its modern replacement, `DT_RUNPATH`, is searched after, and it only applies to the object's own direct dependencies, not to the libraries those libraries pull in. A module loaded with `dlopen` deep inside a server can resolve its dependencies by different rules than the server binary does. The only way to know which OpenSSL you actually got is to look, with `ldd` on the module or `LD_DEBUG=libs` on the running server, not to assume.

## Go: Decided Before It Ships

Go is shorter, because most of these questions are answered before the program exists.

### Resolution Happens at Build Time

`go build` resolves every import against `go.mod`, which lists each module and its version. When two dependencies want different versions of the same module, minimal version selection picks the lowest version that satisfies everyone, deterministically. No solver guesses differently on a different day.

Every downloaded module is checked against its recorded hash in `go.sum`, and by default the first time any module version is fetched anywhere, its hash is checked against the public checksum database at `sum.golang.org`. That database is a transparency log, so a module author or proxy can't quietly serve you different code than everyone else got. `GOPROXY` decides where modules come from, `GOPRIVATE` and `GONOSUMDB` exempt your private ones, and `go mod vendor` puts the exact source in your repository so the build needs no network at all.

The result is one binary. Built with `CGO_ENABLED=0`, it's statically linked: no interpreter, no search path, no site-packages, no shared libraries to find at runtime. What ran in CI is what runs in production, and the binary can tell you what went into it:

```bash
go version -m ./mybinary   # module paths, versions, and hashes, embedded at build time
go list -m all             # the full resolved module graph for the current module
```

### Building Doesn't Run Your Dependencies

Fetching and building a Go module doesn't execute the module's code. There is no `setup.py`, no install hook, nothing a dependency can run on your machine during `go get` or `go build`. `go generate` runs commands, but only when you run it, and never as part of a build.

### The Handful of Tricks

**`init()` runs before `main()`.** Every package can define `init` functions, and they run at program start, in dependency order. That's import-time code execution, the same idea as a Perl `BEGIN` block, a Python module body, or the top level of a Ruby file. The difference is that it's compiled in: it's in the source you reviewed, pinned by hash, and nothing in the environment adds more.

**cgo brings the dynamic linker back.** Build with cgo enabled and the binary may link `libc` dynamically, which puts `ld.so` and its search rules back in play. The `#cgo` directives that pass flags to the C compiler and linker are restricted to an allowlist, after a 2018 fix for flags that could run arbitrary code during a build.

**The `plugin` package loads code at runtime.** `plugin.Open` loads a separately built shared object on Linux, FreeBSD, and macOS. It's rare, fragile across versions, and the only routine way to make a Go program load code that wasn't in its own binary. Compare it with the five examples above:

```go
package main

import (
	"log"
	"plugin"
)

func main() {
	p, err := plugin.Open("/opt/plugins/thing.so") // a file on disk, built with this exact toolchain
	if err != nil {
		log.Fatal(err)
	}
	sym, err := p.Lookup("Run")
	if err != nil {
		log.Fatal(err)
	}
	sym.(func())()
}
```

There's no URL in it, because Go can't load code from the network. The program could download a `.so` file first, but the plugin also has to be built with the same Go toolchain and the same versions of every shared dependency, or `plugin.Open` refuses it. Every step is explicit, in the program's own source, where a reviewer can see it.

**The toolchain can download itself.** Starting with Go 1.21, a `toolchain` or `go` line in `go.mod` that asks for a newer Go than the one installed makes the `go` command download that toolchain and use it, unless `GOTOOLCHAIN=local` is set. The download is verified against the checksum database like any module, but it does mean the compiler that builds your code can be chosen by the repository you cloned.

## Rust: Decided at Build Time, by Running Code

Rust lands with Go on *when*: dependencies are chosen at build time and compiled into the binary. It differs sharply on *what the build does to get there*.

### Resolution Happens at Build Time

Cargo resolves dependencies from `Cargo.toml` and records the result in `Cargo.lock`, including a checksum for every crate from the registry. A build verifies each downloaded crate against that checksum. `cargo build --locked` refuses to proceed if the lockfile would have to change, and `--frozen` also refuses the network. `cargo vendor` puts every crate's source in your repository.

The output is a native binary with dependencies compiled in. Linux builds link `libc` dynamically by default; the `musl` targets produce fully static binaries. Nothing is searched for at runtime unless the program deliberately loads a library itself.

crates.io has no equivalent of Go's checksum database. The lockfile proves you got the same bytes as last time, but nothing public proves you got the same bytes as everyone else.

### Building Runs Your Dependencies

This is the big difference from Go. Two kinds of dependency code run on the build machine:

- **Build scripts.** Any crate can include a `build.rs`, which Cargo compiles and runs before building the crate. It can do anything your user can do: read files, call the network, compile C.
- **Procedural macros.** A proc macro is a dependency compiled into a library that the compiler loads and runs while compiling your code. A popular derive macro is code from a stranger, running inside `rustc`.

So Rust moves the risk rather than removing it. Production runs exactly what was built, but the build machine runs whatever every crate in the tree asked it to.

### The Tricks

**The repository configures the build.** A `.cargo/config.toml` in the project, or in any directory above it, can set compiler flags, swap the linker, or replace the registry. A `rust-toolchain.toml` tells `rustup` which compiler to use, and `rustup` will fetch it. Cloning a repository and running `cargo build` builds with that repository's choices.

**`RUSTFLAGS` and friends come from the environment.** Flags set there apply to every crate in the build.

**Loading code at runtime is explicit, and `unsafe`.** The standard library has no dynamic loading at all. The usual route is the `libloading` crate:

```rust
fn main() -> Result<(), Box<dyn std::error::Error>> {
    // A file on disk, loaded explicitly, inside `unsafe`.
    let lib = unsafe { libloading::Library::new("/opt/plugins/libthing.so")? };
    let run: libloading::Symbol<unsafe extern "C" fn()> = unsafe { lib.get(b"run")? };
    unsafe { run() };
    Ok(())
}
```

Rust matches Go here: no URL and no hook. A program loads a library only if its own source says so, and Rust makes the author mark every step `unsafe`.

**The binary doesn't record its dependencies by default.** Unlike Go's `go version -m`, a Rust binary carries no list of what went into it unless you build with a tool such as `cargo auditable`.

## Now Do It on Every Node

Everything above happens in one process on one machine. Run a fleet and there's a worse version: every node resolving its own dependencies, from the network, at its own moment. [I've written about watching that happen with Ruby](/blog/why-security-people-run-from-ruby): instances pulled their gems when they booted, from whatever source they could reach right then, so two instances behind the same load balancer could run different code, and nobody could say which. Ruby has no monopoly on it. Every runtime-resolved ecosystem has the same trap:

- **Python.** `pip install -r requirements.txt` on each node at deploy or boot. A requirements file with ranges (`requests>=2`), or with only the top-level packages pinned, lets every transitive dependency float to whatever is newest that day. Source distributions make it worse: each node compiles them with its own compiler and its own system libraries, so even identical versions can produce different binaries. The fix is a full lockfile with hashes (`uv lock`, `pip-compile --generate-hashes`, Poetry's lockfile), installed with `--require-hashes`, from wheels built once.
- **Perl.** `cpanm Some::Module` installs whatever CPAN has right now, and a `cpanfile` with `>=` versions is a range. Distribution packages (`perl-*`) drift with each node's patch level. Carton's `cpanfile.snapshot`, installed with `carton install --deployment`, is Perl's lockfile; it pins versions.
- **Ruby.** `bundle install` without a frozen lockfile can re-resolve and rewrite `Gemfile.lock` on the node. `bundle install --deployment`, or `BUNDLE_FROZEN=true`, fails instead of drifting.
- **Node.** Without a lockfile, `npm install` resolves every `^` and `~` range fresh, per node. With one, `npm install` can still update it when `package.json` and the lockfile disagree; `npm ci` installs exactly the lockfile or fails.
- **Java.** Usually built once into an artifact, which helps. `SNAPSHOT` dependencies, Maven version ranges, and Gradle's dynamic versions (`1.+`) still re-resolve differently from one build to the next.
- **Go and Rust.** There's nothing to resolve on a node unless you build on the node. You ship the binary.

Exact pins don't fully save you if every node still downloads at boot. A registry that's compromised, or just down, during the window when your fleet scales out hits every node that boots inside it. The package registry has quietly become a [tier-0 dependency](/blog/tier-0-dependencies-are-tier-0) of your ability to scale.

The answer is the same in every language: resolve once, build once, and ship the result — a container image, a wheelhouse, a fat JAR, a binary. Sign it, and verify it where it runs. Nodes should receive an artifact, not a shopping list.

## Why This Matters

Laid side by side:

| | Code chosen | Pinned by hash by default | Dependency code runs at install or build | Environment can inject code at startup | Loads code at runtime |
|---|---|---|---|---|---|
| **Python** | At runtime | No | Yes (`setup.py`) | Yes (`PYTHONPATH`, `.pth`, `sitecustomize`) | Yes |
| **Perl** | At runtime | No | Yes (`Makefile.PL`) | Yes (`PERL5LIB`, `PERL5OPT`) | Yes |
| **Ruby** | At runtime | No | Yes (`extconf.rb`, Gemfile) | Yes (`RUBYLIB`, `RUBYOPT`) | Yes |
| **Java** | At runtime, class by class | No | Yes (plugins, build scripts) | Yes (`JAVA_TOOL_OPTIONS` agents) | Yes |
| **Node / TypeScript** | At runtime | Yes (`package-lock.json`) | Yes (install scripts) | Yes (`NODE_OPTIONS`, `NODE_PATH`) | Yes |
| **C / C++** | At build; shared libraries at startup | No | Yes (`configure`, CMake) | Yes (`LD_PRELOAD`, `LD_LIBRARY_PATH`) | Only if you ask (`dlopen`) |
| **Rust** | At build | Yes (`Cargo.lock`) | Yes (`build.rs`, proc macros) | No | Only if you ask |
| **Go** | At build | Yes (`go.sum` and a public log) | No | No | Only if you ask |

One injection path cuts across all of them, from the C section: `LD_PRELOAD` loads a shared library into any dynamically linked program, interpreters included, and Rust's default Linux build is dynamically linked. A fully static binary, which is Go's default without cgo and Rust's on the `musl` targets, ignores it.

None of this is a knock on any one of these languages. Every feature above exists for a reason: plugin systems, hot reloading, test mocking, tooling that has to wrap a program it didn't write. People build excellent, secure systems in every language on this list, and the flexibility that makes these languages pleasant to work in is the same flexibility this post is about. The point isn't which language is bad. It's when each one decides what runs, and who gets a vote.  *Know your tools.*

Python, Perl, Ruby, Java, and Node, JavaScript and TypeScript alike, answer *which code is running?* at runtime — on every start, on every machine, from a search path that the environment, the filesystem, and every installed package can extend, with hooks that let any of them run code before yours. Getting a trustworthy answer means controlling all of those, everywhere, forever: isolated mode, hash-pinned installs, no install scripts, no stray `.pth` files or agents, no environment variables you didn't set. It can be done. It's a discipline you have to keep up on every machine, every day.

Rust answers once, at build time, and production runs exactly what was built. The price is paid on the build machine, which runs code from every crate in the tree.

Go answers once, when you build, records the answer in the binary, checks it against a public log, and runs nothing from its dependencies to get there. The few ways around that are visible in the source you're already reviewing.  You can see why I like Go.  It's more than a style preference.

So this is why interpreted languages scare me, and for this purpose the JVM counts as one. Not because the people writing them are careless, and not because the languages are bad, but because the answer to *what is running?* stays open until the moment the code runs, and anything that can touch the environment, the filesystem, or the package tree can change it. I'd rather close that question at build time, where I can review it once, sign it, and know it holds. That difference belongs on the bill I'd put on any language choice: the cost of authoring is the smallest line on it. [Before There Was SLSA](/blog/before-there-was-slsa) is the long version of why I care about the provenance of every byte I ship.

The short version is the pager. Whether my title includes "Reliability" or "Security", my team and I are the ones carrying it. People depend on these systems, and on us, and when "*what is running?*" has no clean answer, we're the ones who get woken up to take the call. Every question I can close at build time is one we won't be answering at 3 AM, half awake, with customers waiting.
