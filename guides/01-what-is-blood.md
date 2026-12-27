# 01. What is the Blood programming language?

> Checked against Blood v0.0.25 on 27 December 2026. Blood is early pre-alpha and changes with every release.

Blood is a new general purpose programming language from Anomaly, the team behind OpenCode. It compiles to native programs and to WebAssembly. You write `.blood` files and one command, `blood`, builds, tests, checks and runs them.

The [official README](https://github.com/anomalyco/blood#readme) calls it "a stupidly fast language for building anything". The same page also says this:

> Blood is early pre-alpha and will change a lot, with no backward compatibility before 1.0.

Keep both sentences in your head. Most of this playbook lives in the space between them.

## What makes it different

**You can see what a function touches.** If a function reads a file or the clock, its signature says `needs`. If it can go wrong, the signature says `fails`. You learn a lot before opening the body.

**Tests are part of the language.** A test can swap the real disk for one in memory, throw hundreds of random inputs at a rule, or walk every state of a small model.

**Memory is managed without a garbage collector.** Blood checks who owns each value when it compiles. You do not write lifetimes the way you do in Rust. The checker still has [known gaps](03-no-lifetimes-no-gc.md), and the project says so.

**Checking is meant to be quick.** The compiler remembers earlier results and only redoes what your edit changed.

## Who made it

Kit Langton leads it at Anomaly. In an [interview published by Sulat](https://news.sulat.com/2026/12/24/kit-langton-blood-interview/) he describes a first compiler written in 12 hours. According to the same report that compiler was in Rust, coding agents piled more onto it until it slowed to a halt, and the team rewrote it in Blood. The current compiler is written in Blood.

The licence is MIT. Bug reports are welcome. Outside pull requests are not accepted right now.

## Timeline

| Date | What happened |
| --- | --- |
| 12 December 2026 | The GitHub repository is created |
| 22 December | Public launch. v0.0.19 is the first public release |
| 23 to 24 December | v0.0.20, v0.0.21 and v0.0.22. The first independent tests appear |
| 25 December | v0.0.23 moves the build cache out of your project folder |
| 26 December (UTC) | v0.0.24 brings breaking changes and a migration tool |
| 27 December (UTC) | v0.0.25 fixes five regressions and bugs found after v0.0.24 |

Seven releases in under a week. This is why every guide here names a version.

## What it compiles to

| Target | State |
| --- | --- |
| macOS 15 or newer on Apple Silicon | Supported |
| Linux x86-64 and arm64, glibc 2.27 or newer | Supported. Needs Clang 16 or newer |
| Windows 10 and 11, x86-64 | Experimental |
| WebAssembly | Supported. Needs `wasm-ld` |

On the test machine for this playbook, the starter project built as a native program of 106,648 bytes and as WebAssembly for `wasm32-wasip1` of 5,203 bytes. That is a hello message, so read nothing bigger into it.

## Do not confuse it

An older project called `jkindrix/blood` uses the same name and has nothing to do with this one, according to [Essa Mamdani](https://essamamdani.com/blog/blood-programming-language-deep-dive-2026). When you search, try "Blood programming language" or "Anomaly Blood".

## Should you use it?

For learning, yes. For a weekend tool you can throw away, sure. For customers, no. The project itself says not to use its cryptography and TLS in production, and a language that breaks compatibility every few days is not something to run a business on.

---

Next: [Install it and run your first program](02-install-and-first-program.md)

*Written by [Umer Amin Durrani](https://umer-amin.vercel.app). More from me on [LinkedIn](https://www.linkedin.com/in/umer-amin-durrani), [DEV](https://dev.to/umeramindurrani), [Hashnode](https://umeramindurrani.hashnode.dev) and [Medium](https://medium.com/@umeramindurrani).*
