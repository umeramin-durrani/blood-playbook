# 07. Blood vs Rust: an honest comparison

> Checked on 27 December 2026 against Blood v0.0.25. We did not run any speed tests for this page. Every number below names who measured it.

If you have to ship something this month, use Rust. That is the short answer, and it is not close.

The longer answer is more fun, because Blood is asking a fair question: how much of Rust's difficulty is really necessary?

## Where Rust wins today

**It is finished enough to trust.** Rust has promised since 1.0, in 2015, that stable code keeps compiling. Blood promises the opposite until its own 1.0.

**Its checker has had years of attack.** Rust's safety rules have been studied, tested and argued about by thousands of people. Blood's checker still accepts some unsafe programs, by its own [admission](https://github.com/anomalyco/blood/blob/HEAD/.github/SECURITY.md).

**The libraries are real.** Whatever you need, somebody has shipped it in Rust and somebody else has complained about it. Blood has a surprising number of official packages, but very few people have used them for long.

**You can take part.** Rust accepts outside code. Blood takes bug reports, not pull requests.

## Where Blood claims to win

| Idea | What is behind it | Evidence today |
| --- | --- | --- |
| Less to write for ownership | No lifetime marks | Ran here on v0.0.25 for small functions |
| Effects in the signature | `needs` and `fails` | Ran here on v0.0.25 |
| Testing without extra libraries | Property tests, fake services, model checks | Ran here on v0.0.25 |
| Overflow is caught in release builds | It traps unless you ask for wrapping. Rust wraps in release builds by default | Ran here on v0.0.25 |
| Very quick checks after an edit | The compiler reuses earlier work | Anomaly's figure. Small projects confirmed by others |
| Faster programs | LLVM plus careful libraries | Mixed. Read the next part |

## The speed numbers, with names on them

**Checking after a one line edit**

| Who measured | Result | Version and machine |
| --- | --- | --- |
| Anomaly, README | About 0.2 seconds on 3.6 million lines | Machine not stated |
| Anomaly, benchmark repository | 77.84 ms against 541.2 ms for `cargo check`, on 1.04 million generated lines | v0.0.17, shared cloud VM, 3 trials, marked provisional |
| Bitdoze, independent | 88 ms on a tiny project | v0.0.22, Ubuntu 24.04 VM, 8 AMD EPYC cores |
| This playbook | 22 to 25 ms on 569 lines | v0.0.25, Linux x86-64 VM, 4 vCPU, 3 trials |

The last two say nothing about huge projects.

**Building after a one line edit**

The same Anomaly table shows the other side. A development build after a small edit took **9,480 ms with Blood and 742.9 ms with Cargo**. Checking was fast. Building was about 13 times slower on that test. If you see only the first number in a post, you are seeing half the table.

**Running programs**

- Anomaly says its search tool is 2.37 times faster than ripgrep 14 on a 50 MB log.
- Bitdoze tried it against ripgrep 15.1.0. ripgrep was 1.9 times faster on a 50 MB log, and Blood's tool was 2.0 times faster on a 472 MB log.
- [Dr Alexander Mikhalev](https://metacortex.engineer/post/blood-vs-goose-rattle/) ported one program and compared eight workloads on v0.0.20. Blood took between 0.21 and 1.11 times as long as his own Rust code. He also points out that the Blood port was tuned and the Rust was written the way an application would write it.

So: good results on some work, slower on other work, and nobody has settled it. "Blood is faster than Rust" is not a sentence I would put my name on.

**Size**

Anomaly reports one WebAssembly benchmark module that is 25% to 27% smaller than its Rust version after gzip. That is one module, by their own measurement.

## Which one should you pick?

| Your situation | Pick |
| --- | --- |
| Paying customers, private data, on call at night | Rust |
| You need a library that already exists | Rust |
| Learning how effects and testing could feel | Blood |
| A small tool only you will use | Either. Blood if you enjoy surprises |
| Teaching a coding agent with quick feedback | Try both on something you can delete |

## A fair way to compare

Write the same small program in both. Use the same input, the same machine and release builds. Check that the outputs match before you look at the time. Then publish the slow results too.

---

Next: [Blood and Rattle](08-blood-vs-rattle.md)

*Written by [Umer Amin Durrani](https://umer-amin.vercel.app). More from me on [LinkedIn](https://www.linkedin.com/in/umer-amin-durrani), [DEV](https://dev.to/umeramindurrani), [Hashnode](https://umeramindurrani.hashnode.dev) and [Medium](https://medium.com/@umeramindurrani).*
