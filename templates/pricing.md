# Pricing and discounts in Blood

**A discount never raises the price, and never goes past 100 percent.**

> **Status: ran.** Blood v0.0.25, Linux x86-64, 27 December 2026. Tests pass, and the planted bug below was caught. Details in [TESTED.md](../TESTED.md). Early pre-alpha language: learn from this, do not ship it.

## The problem

Someone types 150 into the discount box. Or two campaigns stack and the total becomes negative. The checkout does not crash. It quietly offers to pay the customer.

Here the percentage is a type of its own, so 150 cannot become a `Percent` at all.

## The code

From [`code/pricing.blood`](code/pricing.blood).

```rust
namespace playbook.pricing

pub type Percent = u64 where self <= 100

/// Price after a percentage discount, in minor units. The discount rounds down,
/// so any leftover fraction stays with the shop. Change that rule on purpose, not by accident.
pub fn after_discount(price: u64, off: Percent) -> u64
    requires price <= 1_000_000_000_000
    ensures { r => r <= price }
{
    price - price * off / 100
}
```

## Needs and fails

`needs` nothing and `fails` nothing. Bad input is stopped earlier, at `Percent.check`, which answers `.None` for 101.

## Requires and ensures

`requires price <= 1_000_000_000_000` keeps `price * off` far away from the largest `u64`. Blood traps on overflow anyway, but a stated limit is easier to read than a crash.

`ensures { r => r <= price }` is the promise to the customer.

## The tests

From [`code/pricing.blood`](code/pricing.blood).

```rust
test "known prices" {
    assert after_discount(1000, 15) == 850
    assert after_discount(999, 50) == 500
    assert after_discount(1, 99) == 1
    assert after_discount(1000, 100) == 0
}

test "101 percent never becomes a Percent" {
    assert Percent.check(100) is .Some(_)
    assert Percent.check(101) is .None
}

test "a bigger discount never costs more" (seed: u64, mut random: std.Tape) {
    let price = random.pick(1_000_000)
    let small = random.pick(100)
    let big = small + 1
    assert after_discount(price, Percent(big)) <= after_discount(price, Percent(small))
}
```

## Break it on purpose

**The planted bug:** One unit too much added back: `price - price * off / 100 + 1`.

**What happened:** The known price test showed `851 != 850`. The random test stopped with `ensures_violation` at a discount of zero.

## What it does not prove

It does not know about tax, currency or stacked coupons. The rounding rule keeps the leftover fraction with the shop, which may not be legal or kind where you sell. That is a business decision, not a language feature.

## Try this next

Write `stack(price, a, b)` for two discounts and test whether the order matters. It can, because of rounding.

---

[All templates](README.md) · [How contracts work](../guides/05-contracts-requires-ensures.md) · [How testing works](../guides/06-testing-built-in.md)
