---
name: blood-playbook
description: Write honest, tested Blood code (the pre-alpha language from Anomaly, .blood files). Use when writing, reviewing or explaining Blood, turning a product rule into a Blood contract or test, or checking a claim about Blood.
---

# Writing honest Blood

Unofficial community skill. It adds habits on top of the official skill and does not replace it. Written against Blood v0.0.25, 27 December 2026.

## 1. Read the official skill first

Your training data is probably older than this language. Do not write Blood from memory.

1. Run `blood --version`.
2. Read `~/.blood/toolchains/v<VERSION>/share/skill/SKILL.md`, the copy that matches the installed compiler.
3. For one topic, run `blood guide effects`, `blood guide testing`, `blood guide ownership` or `blood guide traps`. `blood guide list` shows them all.
4. To look up a function, run `blood show --sig NAME` or `blood map --sig 'std.text.*'`.

If Blood is not installed, say so. Ask before you install anything. Then write a sketch and label it.

## 2. Pin the version

Add `toolchain: "0.0.25"`, or the installed version, to `package.blood`. Put the version and the date beside any code you publish.

## 3. Label what you did

| Label | Use it only when |
| --- | --- |
| Ran | You ran `blood test` and can show the last line of output |
| Sketch | You did not run it, for any reason |

Never write "should work". It is a sketch.

## 4. Turn a rule into code, in this order

1. Write the rule in one plain sentence.
2. Write the signature. List each service in `needs` and each expected failure in `fails`.
3. Decide where bad input goes:
   - A person can cause it: `fails`.
   - Only a bug can cause it: `requires`.
   - It is about the value itself: a type such as `type Percent = u64 where self <= 100`.
4. Write `ensures` if the rule is about the result. Ask what the laziest wrong answer is that still passes, then tighten it.
5. Write a plain test for a known answer.
6. Write a property test for the rule: `test "name" (seed: u64, mut random: std.Tape) { .. }`.
7. If the rule is about the order of events, use a `verify` model.
8. Plant one bug and check that a test fails. Then remove the bug.

## 5. Read effects in the signature

- Check that each service in `needs` has a reason. A formatter that needs the network is a question for the user.
- Do not widen `needs` or `fails` just to silence an error.
- In tests, use `provide` with fakes: `std.sys.MemFs`, `std.sys.Clock.Fixed`, `std.sys.Clock.Test`, `std.tasks.Tasks.Deterministic`.
- Put a network call behind your own small `service`, with one fake layer that answers and one that fails.
- `service` operations cannot declare `needs`. A `layer` writes its `needs` once, on its first line.

## 6. The loop

```sh
blood test
```

Fix the first error, then run it again. Finish once with `blood check` and `blood lint`.

## 7. Easy mistakes

| Do not write | Write |
| --- | --- |
| `let mut x = 0` | `let x: u64 = 0` |
| `Some(x)` in an expression | `.Some(x)` |
| `x as u64` | `x.to_u64()` |
| `fails { E } -> T` | `-> T needs { S } fails { E }` |
| `s.len` | `s.len()` |
| `/* comment */` | `// comment` |
| A test named exactly like a function | Any other name |

Converting a negative number with `to_u64()` does not fail. It wraps to a huge value. Check the sign first.

## 8. Never overclaim

| Do not say | Say |
| --- | --- |
| Blood is memory safe | It aims for memory safety, and its checker has known gaps |
| The contract proves it | The contract is checked while the program runs |
| The tests prove it | The tests passed on this version |
| The model check proves the system | The rule holds in every reachable state of this model |
| Blood is faster than Rust | X measured Y on version Z, on this machine |

Never use Blood's cryptography or TLS for real secrets. They are unaudited. Never suggest Blood for production while it is pre-alpha.

## 9. Do not cheat the check

- Do not delete, skip or loosen a test or a contract to get a pass. Show the failure and ask.
- Do not invent syntax, functions, flags or numbers. If you cannot find it in the sources above, leave it out.

## 10. Report like this

```text
Blood version:
Status: Ran or Sketch
Last line of blood test:
What it touches (needs):
What it does not prove:
```
