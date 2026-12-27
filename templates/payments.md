# Payments and refunds in Blood

**Refunds never add up to more than the customer paid.**

> **Status: ran.** Blood v0.0.25, Linux x86-64, 27 December 2026. Tests pass, and the planted bug below was caught. Details in [TESTED.md](../TESTED.md). Early pre-alpha language: learn from this, do not ship it.

## The problem

A customer paid 5,000. Support refunded 4,000 last week. Today a second agent, who cannot see last week, types 1,001. Each refund looks fine by itself. Together they hand back money you never had.

The rule fits in one line: **total refunded never passes total captured**.

## The code

From [`code/payments.blood`](code/payments.blood).

```rust
namespace playbook.payments

/// Amounts are whole minor units (paisa or cents), never floats.
@derive(Copy, Eq, Show)
pub struct Payment { pub captured: u64, pub refunded: u64 }

@derive(Copy, Eq, Show)
pub struct RefundTooLarge { pub asked: u64, pub left: u64 }

pub fn refund(p: Payment, amount: u64) -> Payment
    fails { RefundTooLarge }
    requires p.refunded <= p.captured
    ensures { r => r.captured == p.captured && r.refunded <= r.captured }
{
    let left = p.captured - p.refunded
    if amount > left { fail RefundTooLarge { asked: amount, left } }
    Payment { captured: p.captured, refunded: p.refunded + amount }
}
```

## Needs and fails

`needs` nothing. This is plain arithmetic, so it can be tested without a payment provider.

`fails { RefundTooLarge }`, because asking for too much is a normal thing for a person to do. The error carries what was asked and what is left, so the screen can say something useful.

## Requires and ensures

`requires p.refunded <= p.captured` says the record you pass in must already make sense. If it does not, the caller has a bug and the program stops with the caller blamed.

`ensures` says the captured amount did not change and the refunded amount still fits inside it.

## The tests

From [`code/payments.blood`](code/payments.blood).

```rust
test "a refund above what is left is refused" {
    let p = Payment { captured: 5000, refunded: 4000 }
    let answer = try refund(p, 1001)
    assert answer == .Err(RefundTooLarge { asked: 1001, left: 1000 })
}

test "many refunds never pass the captured amount" (seed: u64, mut random: std.Tape) {
    let p = Payment { captured: random.pick(10_000), refunded: 0 }
    for _ in 0..random.pick(12) {
        let ask = random.pick(6_000)
        p = refund(p, ask) ?? p
        assert p.refunded <= p.captured
    }
}
```

## Break it on purpose

**The planted bug:** The check compared the request with the whole payment instead of what was left: `if amount > p.captured`.

**What happened:** `ensures_violation` stopped `refund`. The random test caught it too, and shrank to a payment of 3,366 with a refund of 1 followed by a refund of 3,366.

## What it does not prove

It says nothing about two refunds arriving at the same moment. If two servers each read 4,000 and each write, the database has to stop that, with a lock or a conditional update. It also does not show that the bank moved the money.

## Try this next

Add a `refund_id` and a list of ids already used. Then test that sending the same id twice refunds once.

---

[All templates](README.md) · [How contracts work](../guides/05-contracts-requires-ensures.md) · [How testing works](../guides/06-testing-built-in.md)
