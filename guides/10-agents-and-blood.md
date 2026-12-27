# 10. Blood for AI coding agents

> Commands ran on Blood v0.0.25, Linux x86-64, 27 December 2026.

Ask a coding agent for Blood and it may hand you Rust with a different file ending. The language is younger than most models' knowledge, so the agent fills the gaps with confidence.

The cure is simple. Make it read first, and make it run everything.

## What the project gives an agent

**A skill file.** The official [`skills/blood/SKILL.md`](https://github.com/anomalyco/blood/blob/HEAD/skills/blood/SKILL.md) teaches syntax, commands and common mistakes. A copy that matches your version is installed at:

```text
~/.blood/toolchains/v0.0.25/share/skill/SKILL.md
```

Use that copy. The one on GitHub follows the newest work and can describe syntax your version does not have.

**Help that works offline.**

```sh
blood guide            # one screen to start
blood guide list       # all topics
blood guide std        # everyday library functions
blood guide effects    # one topic
```

**A project note.** `blood new` adds an `AGENTS.md` that points the agent to these commands.

**Errors that name the fix.** While writing the templates we put `needs` in the wrong place. The message said where it belongs and showed the corrected line. That is exactly what an agent needs.

## The loop

```text
write a small piece  →  blood test  →  read the first error  →  fix  →  repeat
```

At the end, once: `blood check`, then `blood lint`.

This works because the answer comes back quickly. On our 569 line template package a check after an edit took 22 to 25 ms. The agent can afford to be wrong many times.

## A prompt you can paste

```text
Read ~/.blood/toolchains/v0.0.25/share/skill/SKILL.md before writing any Blood.
Use only syntax you can find there, in `blood guide`, or in the standard library.
Run `blood test` after every change and show me the last line of its output.
List every service in `needs`. Do not widen `needs` just to make an error go away.
Do not remove or loosen a test or a contract to get a pass. Ask me first.
If you did not run something, label it a sketch.
```

This repository also has a longer version as a skill: [`skills/blood-playbook/SKILL.md`](../skills/blood-playbook/SKILL.md).

## What agents should do with Blood today

- Write small tools you will read yourself.
- Turn a product rule into a property test.
- Try to break a rule that you wrote.
- Port a small function and compare the outputs with the original.

## What they should not do

- Anything with real customers, real money or real secrets.
- Cryptography, TLS or login systems.
- Edit a contract to make the red text go away.
- Report "it is memory safe" because the check passed.

## Review the signature first

When an agent hands you Blood code, read the signatures before the bodies.

```rust
pub fn format_invoice(total: u64) -> str needs { std.sys.Fs, std.sys.Net }
```

Why would formatting need the network? You found the question without reading a single line of the body. *(This line is a sketch to make the point. It is not from a real project.)*

Then read each contract and ask for the laziest wrong answer it would accept. Agents are very good at finding that answer by accident.

---

Back to the [README](../README.md)

*Written by [Umer Amin Durrani](https://umer-amin.vercel.app). More from me on [LinkedIn](https://www.linkedin.com/in/umer-amin-durrani), [DEV](https://dev.to/umeramindurrani), [Hashnode](https://umeramindurrani.hashnode.dev) and [Medium](https://medium.com/@umeramindurrani).*
