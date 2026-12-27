# Subscriptions and renewals in Blood

**A cancelled plan is never charged. A paid month is not charged twice.**

> **Status: ran.** Blood v0.0.25, Linux x86-64, 27 December 2026. Tests pass, and the planted bug below was caught. Details in [TESTED.md](../TESTED.md). Early pre-alpha language: learn from this, do not ship it.

## The problem

The customer cancelled. Three months later the card is charged, and the email that follows is not a polite one. Usually the renewal job checked the date and forgot the plan.

Time and billing are both services here, so a test can jump three months ahead without waiting or touching a real card.

## The code

From [`code/subscriptions.blood`](code/subscriptions.blood).

```rust
namespace playbook.subscriptions

@derive(Copy, Eq, Show)
pub enum Plan { Active, Cancelled }

@derive(Copy, Eq, Show)
pub struct Subscription { pub plan: Plan, pub price: u64, pub paid_until: u64 }

pub const MONTH: u64 = 30 * 24 * 60 * 60 * 1_000_000_000

@derive(Copy, Eq, Show)
pub struct CardDeclined {}

/// Whatever takes the money. The real one would call a payment provider.
pub service Billing {
    fn charge(amount: u64) fails { CardDeclined }
}

/// Charges at most once per call, and only when the plan is active and due.
pub fn renew(s: Subscription) -> Subscription
    needs { Billing, std.sys.Clock } fails { CardDeclined }
{
    if s.plan == .Cancelled { return s }
    if std.sys.Clock.now() < s.paid_until { return s }
    Billing.charge(s.price)?
    Subscription { paid_until: s.paid_until + MONTH, ..s }
}

pub fn cancel(s: Subscription) -> Subscription
    ensures { r => r.plan == .Cancelled && r.paid_until == s.paid_until }
{
    Subscription { plan: .Cancelled, ..s }
}
```

## Needs and fails

`needs { Billing, std.sys.Clock }` tells you, before you read the body, that this function can take money and that it depends on the time.

`fails { CardDeclined }` is passed up, and the plan is not extended when it happens.

## Requires and ensures

`cancel` promises that the plan is cancelled and the days already paid for stay. `renew` has no contract, because its rule is about not calling a service, and that is a job for tests.

## The tests

From [`code/subscriptions.blood`](code/subscriptions.blood).

```rust
layer Billing.Accepts: Billing {
    fn charge(_amount: u64) {}
}

/// In a test this doubles as a trap: any attempt to charge makes `renew` fail.
layer Billing.Declines: Billing {
    fn charge(_amount: u64) fails { CardDeclined } { fail CardDeclined {} }
}

test "a cancelled plan is never charged, even long after it is due" {
    provide { Billing.Declines, std.sys.Clock.Test } {
        let s = cancel(Subscription { plan: .Active, price: 900, paid_until: 0 })
        std.sys.Clock.Test.advance(std.time.nanos(MONTH * 3))
        assert renew(s)? == s
    }
}

test "a paid month is not charged twice" {
    provide { Billing.Accepts, std.sys.Clock.Test } {
        let first = renew(Subscription { plan: .Active, price: 900, paid_until: 0 })?
        assert first.paid_until == MONTH
        provide { Billing.Declines } { assert renew(first)? == first }
    }
}

test "a declined card does not extend the plan" {
    provide { Billing.Declines, std.sys.Clock.Test } {
        let s = Subscription { plan: .Active, price: 900, paid_until: 0 }
        assert (try renew(s)) == .Err(CardDeclined {})
    }
}
```

## Break it on purpose

**The planted bug:** The line that returns early for cancelled plans was deleted.

**What happened:** The cancelled plan test failed with `CardDeclined`, which means the code tried to charge.

## What it does not prove

If the program stops after the charge and before saving the new date, the next run charges again. You need an idempotency key at the provider for that. A month here is also a flat 30 days.

## Try this next

Give `Billing.charge` a key made from the customer and the period, then test that a repeated key charges once.

---

[All templates](README.md) · [How contracts work](../guides/05-contracts-requires-ensures.md) · [How testing works](../guides/06-testing-built-in.md)
