# Clock effects in Blood

**A session ends at thirty minutes, and the test does not wait thirty minutes.**

> **Status: ran.** Blood v0.0.25, Linux x86-64, 27 December 2026. Tests pass, and the planted bug below was caught. Details in [TESTED.md](../TESTED.md). Early pre-alpha language: learn from this, do not ship it.

## The problem

Expiry bugs hide at the edge. Is a session valid at exactly thirty minutes? Most teams find out from a support ticket.

With the clock as a service, the test moves time forward to one nanosecond before the end, then one more.

## The code

From [`code/clock_effects.blood`](code/clock_effects.blood).

```rust
namespace playbook.sessions

pub const LIFETIME: u64 = 30 * 60 * 1_000_000_000

@derive(Copy, Eq, Show)
pub struct Session { pub user: u64, pub expires_at: u64 }

pub fn start(user: u64) -> Session needs { std.sys.Clock } {
    Session { user, expires_at: std.sys.Clock.now() + LIFETIME }
}

/// The exact expiry moment already counts as expired.
pub fn is_live(s: Session) -> bool needs { std.sys.Clock } {
    std.sys.Clock.now() < s.expires_at
}
```

## Needs and fails

`needs { std.sys.Clock }` on both functions. If a function reads the time, its signature admits it.

## Requires and ensures

None. A contract cannot call the clock.

## The tests

From [`code/clock_effects.blood`](code/clock_effects.blood).

```rust
test "a session ends at thirty minutes, not one tick later" {
    provide { std.sys.Clock.Test } {
        let s = start(7)
        assert is_live(s)
        std.sys.Clock.Test.advance(std.time.nanos(LIFETIME - 1))
        assert is_live(s)
        std.sys.Clock.Test.advance(std.time.nanos(1))
        assert !is_live(s)
    }
}
```

## Break it on purpose

**The planted bug:** `<` became `<=`, which gives everybody one extra moment.

**What happened:** The edge test failed on its last line.

## What it does not prove

It does not protect a session id from being stolen or guessed. It also trusts the machine's clock.

## Try this next

Add sliding expiry, where activity extends the session, with a hard limit of eight hours.

---

[All templates](README.md) · [How contracts work](../guides/05-contracts-requires-ensures.md) · [How testing works](../guides/06-testing-built-in.md)
