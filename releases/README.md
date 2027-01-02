# Blood releases, in plain English

Blood ships fast and breaks things on purpose. No compatibility is promised before 1.0. This folder explains each release we have read, in the order it came out. It is a summary, not a replacement for the official notes. Every page links to its source.

## Where this playbook stands

Everything in this playbook was first run on **Blood v0.0.25**. Three newer releases followed: v0.0.26, v0.0.27 and v0.0.28. We read their notes, then retested on the newest: on 31 December 2026 the full suite passed on v0.0.28 on Linux x86-64, Linux arm64 and macOS arm64, templates 29 of 29, guides 10 of 10, login kit 9 of 9. [The run](https://github.com/umeramin-durrani/blood-playbook/actions/runs/52931512025). v0.0.26 and v0.0.27 were never run here. [TESTED.md](../TESTED.md) has the details.

## The newest, briefly

**v0.0.26** is a big breaking release. A pattern that used to match a constant now quietly binds a local name instead, hashes and stored formats change, and several commands and library pieces are removed or renamed. Upgrading means running the migration tool, not just bumping a number.

**v0.0.27** makes TLS and cryptography explicit. Programs now declare in `needs` that they use them, and you pick the backend once at the start. It also adds a large MCP package suite, a font parser and a Parquet writer, and tightens ownership and capability checks.

**v0.0.28** replaces the Linux-only OpenSSL backends with cross-platform AWS-LC and Argon2 backends for crypto and TLS 1.3, client and server. The old `crypto.openssl` and `tls.openssl` names are removed. Crypto and TLS are still unaudited. Do not use them in production.

None of the three touches the ideas this playbook teaches: effects, contracts and built-in tests. The breaking parts are mostly in packages we do not use here, which is why a retest, not a rewrite, is the next step.

**v0.0.29** (31 December 2026) adds `@sealed` for closing traits, services and structs, stricter `impl` visibility, check/test/build scoped to one package's dependencies, in-memory log testing, per-target native linking, new S3 signing, EPUB and BibTeX packages, and RSA and ECDSA operations. Crypto and TLS stay unaudited. We read these notes but never ran v0.0.29 here; the retest went straight to v0.0.30.

**v0.0.30** (1 January 2027) is a focused fix release on top of v0.0.29, with no public `std/` or `pkg/` signature changes. Breaking parts: Linux and macOS arm64 now need Clang 18 or newer (Apple Clang 17 or newer), rebinding a borrowed local while a borrow from it is live is rejected, grammar limits are enforced, and the oldest accepted checkout pin rises to 0.0.30. On 2 January 2027 we bumped our package pins to 0.0.30, regenerated the lock with Blood's own tool, and the full suite passed locally on Linux x86-64 and then on GitHub runners on Linux x86-64, Linux arm64 and macOS arm64: templates 29 of 29, guides 10 of 10, login kit 9 of 9. [The run](https://github.com/umeramin-durrani/blood-playbook/actions/runs/53262703808). **Ran** in this playbook now means v0.0.30. [TESTED.md](../TESTED.md) has the details.

## Release pages

- [v0.0.19](v0.0.19.md), the first public release
- [v0.0.20](v0.0.20.md), ownership fixes on top of 0.0.19
- [v0.0.21](v0.0.21.md), Windows archives arrive
- [v0.0.22](v0.0.22.md), private fields enforced across packages
- [v0.0.23](v0.0.23.md), styled CLI and rewrite passes

Sources: [v0.0.29](https://github.com/anomalyco/blood/releases/tag/v0.0.29) and [v0.0.30](https://github.com/anomalyco/blood/releases/tag/v0.0.30), read 2 January 2027; earlier three from the [official releases](https://github.com/anomalyco/blood/releases), read 31 December 2026.
