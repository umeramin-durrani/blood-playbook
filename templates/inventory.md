# Inventory and reservations in Blood

**Units move between available and reserved. They never appear or disappear.**

> **Status: ran.** Blood v0.0.25, Linux x86-64, 27 December 2026. Tests pass, and the planted bug below was caught. Details in [TESTED.md](../TESTED.md). Early pre-alpha language: learn from this, do not ship it.

## The problem

One unit left, two buyers. Or a cancelled order that returns stock twice. At the end of the month the shelf and the screen disagree and nobody knows which day it broke.

The rule: **available plus reserved stays the same** when you reserve or release.

## The code

From [`code/inventory.blood`](code/inventory.blood).

```rust
namespace playbook.inventory

@derive(Copy, Eq, Show)
pub struct Stock { pub available: u64, pub reserved: u64 }

@derive(Copy, Eq, Show)
pub struct OutOfStock { pub asked: u64, pub available: u64 }

pub fn reserve(s: Stock, qty: u64) -> Stock
    fails { OutOfStock }
    requires qty > 0
    ensures { r => r.available + r.reserved == s.available + s.reserved }
{
    if qty > s.available { fail OutOfStock { asked: qty, available: s.available } }
    Stock { available: s.available - qty, reserved: s.reserved + qty }
}

pub fn release(s: Stock, qty: u64) -> Stock
    requires qty <= s.reserved
    ensures { r => r.available + r.reserved == s.available + s.reserved }
{
    Stock { available: s.available + qty, reserved: s.reserved - qty }
}
```

## Needs and fails

`needs` nothing.

`fails { OutOfStock }` on `reserve`, because running out is normal life for a shop. `release` has no failure. Releasing more than you reserved is a bug, so it goes in `requires`.

## Requires and ensures

Both functions promise the same sum before and after. That one line catches forgotten additions and double returns.

## The tests

From [`code/inventory.blood`](code/inventory.blood).

```rust
test "the last unit sells once" {
    let one = Stock { available: 1, reserved: 0 }
    let sold = reserve(one, 1)?
    assert sold == Stock { available: 0, reserved: 1 }
    assert (try reserve(sold, 1)) == .Err(OutOfStock { asked: 1, available: 0 })
}

test "units are never created or lost" (seed: u64, mut random: std.Tape) {
    let total = random.pick(50)
    let s = Stock { available: total, reserved: 0 }
    for _ in 0..random.pick(20) {
        if random.pick(2) == 0 {
            s = reserve(s, random.pick(10) + 1) ?? s
        } else {
            s = release(s, random.pick(s.reserved + 1))
        }
        assert s.available + s.reserved == total
    }
}
```

## Break it on purpose

**The planted bug:** `reserve` took units off the shelf and forgot to add them to `reserved`.

**What happened:** `ensures_violation` in `reserve`, found by the plain test and the random test.

## What it does not prove

Two processes reading the same stock row at once can still oversell. This checks the arithmetic of one update, not the race between two.

## Try this next

Add `ship(s, qty)`, which removes reserved units for good, and decide what the sum rule becomes.

---

[All templates](README.md) · [How contracts work](../guides/05-contracts-requires-ensures.md) · [How testing works](../guides/06-testing-built-in.md)
