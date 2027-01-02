# Blood programming language FAQ

Checked on 27 December 2026 against Blood v0.0.25.

### 1. What is Blood in one sentence?

A new general purpose programming language from Anomaly that compiles to native programs and WebAssembly, shows what each function touches, and checks memory use without a garbage collector.

### 2. Is this the official Blood repository?

No. This is a community playbook. The official one is [anomalyco/blood](https://github.com/anomalyco/blood).

### 3. Can I use Blood in production?

No. The project says it is early pre-alpha, and it breaks compatibility between releases. Use it to learn and for things you can throw away.

### 4. Is Blood memory safe?

It aims to be. Its own security policy says the ownership checker still accepts some unsafe programs. Until that changes, "aims for memory safety" is the honest wording. [Guide 03](guides/03-no-lifetimes-no-gc.md) has the details.

### 5. Does it have a garbage collector?

No. It works out ownership when it compiles.

### 6. Do I need to know Rust first?

No, though it helps. If you know Rust, ownership will feel familiar and lighter to write. If you do not, learn `mut` and `move` first and the rest follows.

### 7. Is Blood faster than Rust?

Nobody has settled that. One independent port took between 0.21 and 1.11 times as long as its Rust version, and its author warns against a verdict on the languages. [Guide 07](guides/07-blood-vs-rust.md) has every number with a name on it.

### 8. Is the 0.2 second check real?

It is Anomaly's figure for 3.6 million lines, and we found no outside repeat at that size. Small projects are quick: 88 ms for Bitdoze and 22 to 25 ms in our check, on far less code.

### 9. Do `requires` and `ensures` prove my code is right?

No. They are checked while the program runs. If a promise is broken, the program stops at that moment. A bug that nobody triggers stays hidden.

### 10. So what does "model checking" prove?

It visits every reachable state of a small model that you wrote. `Proved` is a real result about that model. It says nothing about the parts of your system you left out.

### 11. How is Blood different from Rattle?

Rattle refuses to build a contracted function until its promise is proved. Blood builds it and checks the promise while it runs. [Guide 08](guides/08-blood-vs-rattle.md) shows the same function in both.

### 12. Which systems does it run on?

From our own runs on Blood v0.0.30, 2 January 2027: the 29 template tests, 10 guide tests and 9 login kit tests passed on Linux x86-64, Linux arm64 and macOS arm64, all on GitHub runners. [The run](https://github.com/umeramin-durrani/blood-playbook/actions/runs/53262703808). Earlier, on v0.0.28 on 31 December 2026 and on v0.0.25 on 29 December, the tests passed on the same three systems. [TESTED.md](TESTED.md) has one row per system with the run links. Windows support is experimental and we have not tried it. Intel Macs can only be a target, not a home.

### 13. Can I use its cryptography or TLS?

Not for anything real. The project says nobody independent has audited them. For a server, let Caddy, nginx or a similar tool handle TLS in front.

### 14. Will my code still compile next week?

Maybe not. Pin the version with a `toolchain` line in `package.blood`, and upgrade on a day you choose.

### 15. Did you really run these templates?

Yes. All twelve ran on v0.0.30 on Linux x86-64, Linux arm64 and macOS arm64 on 2 January 2027, and their 29 tests pass on each. They first ran on v0.0.25 on 27 December and were retested on v0.0.28 on 31 December 2026. The guides add 10 more, so the repository has 39 passing tests. One bug was planted in each and all twelve were caught. [TESTED.md](TESTED.md) has the machine, the commands and the results.

### 16. Why are the code blocks marked as Rust?

Because GitHub needs a language name to add colours and Blood is too new for its list. The code is Blood. It will not compile as Rust.

### 17. Can an AI agent write Blood?

Yes, if it reads the official skill file first and runs the tests after each change. Without that it tends to write Rust and hope. [Guide 10](guides/10-agents-and-blood.md) has a prompt to paste.

### 18. Can I contribute to Blood itself?

You can report bugs and ideas. The project is not taking outside pull requests at the moment.

### 19. What happens here when a new release comes out?

The templates run again on the new version. Anything that fails is labelled "Broken on latest" first, and fixed after. The [roadmap](ROADMAP.md) has the routine.

### 20. I found something wrong. What now?

Good. [Open a claim check](https://github.com/umeramin-durrani/blood-playbook/issues/new/choose) and include a link or an output. Corrections go into the [changelog](CHANGELOG.md) with your name, unless you prefer otherwise.
