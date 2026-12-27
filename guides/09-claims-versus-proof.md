# 09. Blood benchmarks and launch claims: claims versus proof

> Last audit: 27 December 2026, against Blood v0.0.25. This page is checked again on every Blood release.

A launch page tells you what a team hopes you will remember. This page keeps the receipts.

## The verdicts

| Verdict | Meaning |
| --- | --- |
| **Ran here** | We ran it and saw it. The version and machine are in [TESTED.md](../TESTED.md) |
| **Seen by others** | Somebody outside Anomaly ran it and showed how |
| **Mixed** | Outside results disagree, or depend on the case |
| **Their claim** | Only Anomaly has reported it |
| **Too strong** | The project's own documents say less than the short version you hear |

"Ran here" means it worked in the cases we tried. It does not mean always.

## Safety

| Claim | Source | Verdict | Version, machine, date | What would prove it |
| --- | --- | --- | --- | --- |
| Memory safe with no garbage collector and no lifetimes | [Website](https://blood-lang.org), [README](https://github.com/anomalyco/blood#readme) | **Too strong.** The [security policy](https://github.com/anomalyco/blood/blob/HEAD/.github/SECURITY.md) says the checker still accepts some unsafe programs | Policy read at v0.0.25, 27 Dec 2026 | The known gaps closed, an outside review, and a long quiet period |
| Three common ownership mistakes are refused | [Ownership guide](https://github.com/anomalyco/blood/blob/HEAD/docs/guide/ownership.md) | **Ran here** | v0.0.25, Linux x86-64 VM, 27 Dec 2026 | A public set of unsafe programs that must all be refused |
| Overflow stops the program, in release builds too | [Traps guide](https://github.com/anomalyco/blood/blob/HEAD/docs/guide/traps.md) | **Ran here** for `u8` addition | v0.0.25, Linux x86-64 VM, 27 Dec 2026 | The same test for each integer type and target |
| Cryptography and TLS are included | [README](https://github.com/anomalyco/blood#readme) | Included, and **unaudited** by their own words. Never for production | Policy read at v0.0.25, 27 Dec 2026 | An independent audit, published in full |

## Effects, contracts and tests

| Claim | Source | Verdict | Version, machine, date | What would prove it |
| --- | --- | --- | --- | --- |
| Functions list the services they use | [README](https://github.com/anomalyco/blood#readme) | **Ran here.** A missing `needs` was refused | v0.0.25, Linux x86-64 VM, 27 Dec 2026 | An outside attempt to hide an effect |
| Contracts prove your code | Said in posts, not by the project | **Too strong.** The policy says they are checked while the program runs and "are not proofs" | v0.0.25, Linux x86-64 VM, 27 Dec 2026. A broken function built and stopped only when called | Nothing. This is how it is designed |
| Failures shrink to small examples | [README](https://github.com/anomalyco/blood#readme) | **Ran here** and **seen by others.** 535 rows became 1 | v0.0.25 here. v0.0.22 by [Bitdoze](https://www.bitdoze.com/blood-programming-language/), 24 Dec 2026 | Shrinking is a search, so the smallest case is never promised |
| Model checking covers every reachable state | [README](https://github.com/anomalyco/blood#readme) | **Ran here** on one model with 6 states | v0.0.25, Linux x86-64 VM, 27 Dec 2026 | Bigger models, and a check of the checker |

## Speed of the compiler

| Claim | Source | Verdict | Version, machine, date | What would prove it |
| --- | --- | --- | --- | --- |
| A one line edit is checked in about 0.2 seconds on 3.6 million lines | [README](https://github.com/anomalyco/blood#readme) | **Their claim** at that size | Version and machine not stated | Anyone repeating it on the public repository |
| Checks are quick on small projects | Same idea, small scale | **Seen by others** and **ran here** | 88 ms by Bitdoze on v0.0.22, 24 Dec 2026. 22 to 25 ms here on 569 lines, v0.0.25, 4 vCPU VM, 27 Dec 2026 | Already easy to repeat |
| Checking 1.04 million lines after an edit beats Cargo, 77.84 ms to 541.2 ms | [Benchmarks](https://github.com/anomalyco/blood-benchmarks) | **Their claim**, marked provisional | v0.0.17, shared cloud VM, 3 trials | A quiet machine, more trials and a real project instead of generated code |
| Building is fast as well | Often assumed | **Too strong.** Their table shows a small edit build at 9,480 ms against 742.9 ms for Cargo | v0.0.17, shared cloud VM, 2 and 3 trials | New numbers on a current release |

## Speed of the programs

| Claim | Source | Verdict | Version, machine, date | What would prove it |
| --- | --- | --- | --- | --- |
| 2.37 times faster than ripgrep on a 50 MB log | [Website](https://blood-lang.org) | **Mixed.** Bitdoze found ripgrep 1.9 times faster at 50 MB, and Blood's tool 2.0 times faster at 472 MB | Theirs: v0.0.17 receipts, Linux x86-64. Bitdoze: v0.0.22, 8 core VM, 24 Dec 2026 | Same files, same ripgrep version, several machines |
| Faster than Rust | Headlines | **Mixed.** One port took 0.21 to 1.11 times as long as its Rust version over eight workloads, and its author warns against a language verdict | v0.0.20, Intel i9-12900K, 23 Dec 2026, [Alexander Mikhalev](https://metacortex.engineer/post/blood-vs-goose-rattle/) | Many programs, tuned by people who like each language |
| PNG decoding 3.24 times faster than libpng | [Benchmarks](https://github.com/anomalyco/blood-benchmarks) | **Their claim.** The only one of six measured suites they call qualified | v0.0.17, shared cloud VM | A rerun on bare metal by somebody else |
| WebAssembly 25% to 27% smaller than Rust | [README](https://github.com/anomalyco/blood#readme) | **Their claim**, for one module after gzip | Version not stated on the README | More modules, built by outsiders |

About that benchmark repository: it is unusually open about its limits. It calls its own runs exploratory, says they came from a shared machine, and lists the tests Blood lost. The results shown are from v0.0.17, before the public launch.

## How to read the next big number

Ask five things before you share it.

1. Who measured it?
2. Which version?
3. On which machine?
4. Compared with what, and was that side tuned too?
5. Where are the results that went badly?

If two of those have no answer, wait a day.

## Found a mistake here?

Open a [claim check](https://github.com/umeramin-durrani/blood-playbook/issues/new/choose). A link to a run beats an opinion, including mine.

---

Next: [Agents and Blood](10-agents-and-blood.md)

*Written by [Umer Amin Durrani](https://umer-amin.vercel.app). More from me on [LinkedIn](https://www.linkedin.com/in/umer-amin-durrani), [DEV](https://dev.to/umeramindurrani), [Hashnode](https://umeramindurrani.hashnode.dev) and [Medium](https://medium.com/@umeramindurrani).*
