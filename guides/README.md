# Guides

Read them in order, or jump to the question you came with.

| Guide | The question it answers |
| --- | --- |
| [01. What is Blood?](01-what-is-blood.md) | What is this, and who made it? |
| [02. Install and first program](02-install-and-first-program.md) | How do I try it without trusting a script blindly? |
| [03. No lifetimes, no garbage collector](03-no-lifetimes-no-gc.md) | Who cleans up the memory, and can I trust the checker? |
| [04. Effects: needs and fails](04-effects-needs-and-fails.md) | What does this function touch? |
| [05. Contracts](05-contracts-requires-ensures.md) | Whose fault is it when the rule breaks? |
| [06. Testing](06-testing-built-in.md) | How do I find the bug I did not think of? |
| [07. Blood and Rust](07-blood-vs-rust.md) | Should I use this or Rust? |
| [08. Blood and Rattle](08-blood-vs-rattle.md) | Are they the same idea? |
| [09. Claims versus proof](09-claims-versus-proof.md) | Which launch claims hold up? |
| [10. Agents and Blood](10-agents-and-blood.md) | How do I let an agent write it without regret? |

The code in guides 02 to 06 is in [`code/`](code/). Run it with:

```sh
cd guides/code
blood test
```

Expected last line on a first run:

```text
ok listed=0 picked=10 executed=10 passed=10 failed=0 skipped=0 refused=0
```
