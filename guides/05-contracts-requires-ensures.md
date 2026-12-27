# 05. Blood contracts: `requires` and `ensures`

> Code ran on Blood v0.0.25, Linux x86-64, 27 December 2026. It is in [`code/contracts.blood`](code/contracts.blood).

Four friends split a bill. If somebody passes zero friends, whose mistake is it? The function's, or the caller's?

A contract settles that before the argument starts.

```rust
pub fn split_bill(total: u64, people: u64) -> u64
    requires people > 0
    ensures { r => r * people <= total }
{
    total / people
}
```

- `requires` is the caller's duty. There must be at least one person.
- `ensures` is this function's duty. The shares never add up to more than the bill. `r` is the answer.

## Who checks it, and when

| Clause | Checked when | Who gets blamed |
| --- | --- | --- |
| `requires` | Each time the function is called | The caller |
| `ensures` | Each time it returns normally. Skipped when it fails with `fail` | The function |

**These are runtime checks. They are not proofs.** The [security policy](https://github.com/anomalyco/blood/blob/HEAD/.github/SECURITY.md) says exactly that. The compiler can refuse a few simple cases early, such as an obviously wrong number, but do not count on it.

## What a broken promise looks like

Here is a `max` that forgets its second input:

```rust
fn broken(x: u8, y: u8) -> u8
    ensures { r => r >= x && r >= y && (r == x || r == y) }
{
    let _ = y
    x
}
```

Three things happened on v0.0.25, and the order matters:

1. `blood check` said `ok`. The code built, in release mode too.
2. A test that called `broken(5, 2)` passed, because five really is the larger number.
3. When a call reached the bad case, the program stopped with exit code 101:

```text
blood blame: callee maxx:maxx.broken
blood trap: ensures_violation
```

A random test went looking for that case and shrank it to `x = 0, y = 1`.

So a contract is a smoke alarm. It does not stop the fire from being possible. It makes sure nobody sleeps through it.

## A loose contract is worse than none

```rust
pub fn loose_max(x: u8, y: u8) -> u8
    ensures { r => r >= x && r >= y }
{
    let _ = (x, y)
    255
}
```

This always answers 255 and the contract is happy. The missing part is `(r == x || r == y)`, which says the answer must be one of the inputs.

When you write a contract, ask: **what is the laziest wrong answer that still passes?**

## `requires` or `fails`?

| Situation | Use |
| --- | --- |
| A customer asks for more than you have in stock | `fails`. People do that all day |
| Your own code releases stock it never reserved | `requires`. That is a bug |
| A percentage must be between 0 and 100 | A type: `type Percent = u64 where self <= 100` |

`requires` stops the program. Never use it on something a customer typed.

## Limits you will meet

- A clause has to be a plain true or false condition. It cannot read a file or the clock.
- Contracts work on ordinary functions. They are not supported on trait methods or service operations.
- They run while your program runs, so they cost something. We did not measure how much.

---

Next: [Testing](06-testing-built-in.md)

*Written by [Umer Amin Durrani](https://umer-amin.vercel.app). More from me on [LinkedIn](https://www.linkedin.com/in/umer-amin-durrani), [DEV](https://dev.to/umeramindurrani), [Hashnode](https://umeramindurrani.hashnode.dev) and [Medium](https://medium.com/@umeramindurrani).*
