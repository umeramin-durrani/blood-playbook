![Blood Playbook by Umer Amin Durrani. Learn Blood. Check the claims. 10 guides, 12 templates, tested on Blood v0.0.30.](assets/hero.jpg)

# Blood Playbook: learn the Blood programming language

**A plain English guide to Blood, the new programming language from the OpenCode team. Tutorials, 12 templates that ran, and launch claims that were checked.**

`Unofficial` · `Tested on Blood v0.0.30` · `2 January 2027` · `39 tests passing: 29 templates, 10 guides`

[![Blood tests](https://github.com/umeramin-durrani/blood-playbook/actions/workflows/tests.yml/badge.svg)](https://github.com/umeramin-durrani/blood-playbook/actions/workflows/tests.yml) Linux x86-64

> [!WARNING]
> **Read this first.** Blood is early pre-alpha. It breaks compatibility with every release and promises none before 1.0. Its ownership checker still accepts some unsafe programs. Contracts are runtime checks, not proofs. Its cryptography and TLS are unaudited. Learn with it, and do not ship it to customers.

## What is the Blood programming language?

Blood is a general purpose language from Anomaly that compiles to native programs and WebAssembly. Functions say what they touch and how they can fail, tests are built in, and memory is checked at compile time without a garbage collector or lifetime marks. It went public on 22 December 2026, and seven releases followed one another in under a week. The ideas are worth your time. The guarantees are not finished.

## Pick a door

| Door | For you if | Start with |
| --- | --- | --- |
| **Learn Blood** | You want to understand it and run something today | [What is Blood?](guides/01-what-is-blood.md), then [your first program](guides/02-install-and-first-program.md) |
| **Build with agents** | You let a coding agent write and you review | [Agents and Blood](guides/10-agents-and-blood.md), then [the skill](skills/blood-playbook/SKILL.md) |
| **Claims versus proof** | You saw a big number and want to know if it holds | [The claims table](guides/09-claims-versus-proof.md) |

## Catch the Bug

**[Play it in your browser](https://catch-the-bug.umeramindurrani.workers.dev/).** Nothing to install and no account.

Sixteen short Blood programs, each with one planted bug. Read the rule and tap the line that breaks it. Below the game there is a login page you can break on purpose. The code, the login kit and what was run are in [`play`](play/README.md).

## Sixty seconds of Blood

```rust
pub fn stamp_note(path: str) -> str
    needs { std.sys.Fs, std.sys.Clock } fails { std.sys.IoError, std.Malformed }
{
    let note = std.sys.Fs.read_text(path)?
    "${std.sys.Clock.now()}: ${note.trim()}"
}

test "no real file and no real clock" {
    provide { std.sys.MemFs, std.sys.Clock.Fixed } {
        std.sys.write_text("note.txt", "buy milk\n")?
        assert stamp_note("note.txt")? == "0: buy milk"
    }
}
```

The signature admits that it reads a file and the clock. The test swaps both for fakes. [More on this](guides/04-effects-needs-and-fails.md).

## Blood code examples and templates

Real product rules, each with its code, its tests, a bug planted on purpose, and what it does not prove.

| Template | The rule | Status |
| --- | --- | --- |
| [Payments and refunds](templates/payments.md) | Refunds never add up to more than the customer paid | Ran |
| [Pricing and discounts](templates/pricing.md) | A discount never raises the price | Ran |
| [Inventory](templates/inventory.md) | Units move, they never appear or disappear | Ran |
| [Order states](templates/orders.md) | No parcel is out without the money | Ran |
| [Subscriptions](templates/subscriptions.md) | A cancelled plan is never charged | Ran |
| [Cart and checkout](templates/cart-checkout.md) | Screen, card and receipt show the same number | Ran |
| [File effects](templates/file-effects.md) | A failed save leaves the old file alone | Ran |
| [Network effects](templates/network-effects.md) | Slow or down means the saved rate, clearly labelled | Ran, with fake networks |
| [Clock effects](templates/clock-effects.md) | A session ends at thirty minutes | Ran |
| [Pagination](templates/pagination.md) | Every row is on exactly one page | Ran |
| [Soft delete](templates/soft-delete.md) | Deleted means hidden everywhere | Ran |
| [Audit log](templates/audit-log.md) | No record, no change | Ran |

Run them all:

```sh
git clone https://github.com/umeramin-durrani/blood-playbook
cd blood-playbook/templates/code
blood pkg fetch
blood test
```

## Honesty box

- **Ran** means it compiled and its tests passed on Blood v0.0.30 on 2 January 2027, on Linux x86-64, Linux arm64 and macOS arm64 GitHub runners: templates 29 of 29, guides 10 of 10, login kit 9 of 9. [The run](https://github.com/umeramin-durrani/blood-playbook/actions/runs/53262703808). The details are in [TESTED.md](TESTED.md).
- First run on Blood v0.0.25 on 27 December 2026, retested on v0.0.28 on 31 December 2026. Blood v0.0.26, v0.0.27 and v0.0.29 were read and summarised in [releases](releases/README.md) but never run here; the retests went straight to the newest release each time.
- Each template had one bug planted in it, and the tests had to catch it. All twelve were caught.
- Passing tests are evidence, not proof. Every template says what it leaves open.
- Speed numbers always name who measured them, on which version. We have not tested speed ourselves, apart from one small check time.
- When a new release breaks something here, it gets the label **Broken on latest** first and a fix second.

## All the guides

[What is Blood?](guides/01-what-is-blood.md) · [Install](guides/02-install-and-first-program.md) · [Ownership](guides/03-no-lifetimes-no-gc.md) · [Effects](guides/04-effects-needs-and-fails.md) · [Contracts](guides/05-contracts-requires-ensures.md) · [Testing](guides/06-testing-built-in.md) · [Blood and Rust](guides/07-blood-vs-rust.md) · [Blood and Rattle](guides/08-blood-vs-rattle.md) · [Claims versus proof](guides/09-claims-versus-proof.md) · [Agents](guides/10-agents-and-blood.md)

Short on time? The [FAQ](FAQ.md) has 20 straight answers.

## Help make it better

Found a claim that is wrong, or a template that broke? [Open an issue](https://github.com/umeramin-durrani/blood-playbook/issues/new/choose). [CONTRIBUTING.md](CONTRIBUTING.md) has the few rules, and the [roadmap](ROADMAP.md) shows what comes next.

If it saved you an evening, a star helps other people find it.

## Who writes this

I am Umer Amin Durrani, an AI Technical Project Manager in Karachi, Pakistan. I like new tools, and I like them more once somebody has checked the claims.

[Website](https://umer-amin.vercel.app) · [LinkedIn](https://www.linkedin.com/in/umer-amin-durrani) · [DEV](https://dev.to/umeramindurrani) · [Hashnode](https://umeramindurrani.hashnode.dev) · [Medium](https://medium.com/@umeramindurrani) · [Rattle Playbook](https://github.com/umeramin-durrani/rattle-playbook)

## Unofficial, and licensed MIT

This is an independent community project. Anomaly and OpenCode did not make it, review it or endorse it. Their names appear only to say what this is about. For the language itself, go to [blood-lang.org](https://blood-lang.org) and [anomalyco/blood](https://github.com/anomalyco/blood).

The playbook is under the [MIT licence](LICENSE). Credits for quoted material are in [ATTRIBUTION.md](ATTRIBUTION.md).

