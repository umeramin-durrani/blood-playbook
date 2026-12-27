# Network effects in Blood

**When the network is slow or down, use the saved rate and say so.**

> **Status: ran.** Blood v0.0.25, Linux x86-64, 27 December 2026. Tests pass, and the planted bug below was caught. Details in [TESTED.md](../TESTED.md). Early pre-alpha language: learn from this, do not ship it.

## The problem

The exchange rate service takes thirty seconds today. Your page takes thirty seconds too. Or worse, it shows an old rate as if it were live.

This waits 200 milliseconds, then falls back, and the answer carries a label: `Live` or `Saved`.

## The code

From [`code/network_effects.blood`](code/network_effects.blood).

```rust
namespace playbook.network

@derive(Copy, Eq, Show)
pub struct RateDown {}

/// The one network call this feature makes, behind a name.
/// Rates are minor units of the target currency per 100 of the source.
pub service Rates {
    fn per_hundred(code: str) -> u64 fails { RateDown }
}

@derive(Copy, Eq, Show)
pub enum Source { Live, Saved }

@derive(Copy, Eq, Show)
pub struct Quote { pub amount: u64, pub source: Source }

/// Waits at most 200 ms, then uses the saved rate and says so.
pub fn quote(amount: u64, code: str, saved: u64) -> Quote needs { Rates, std.tasks.Tasks } {
    let live = try {
        let rate = with_timeout(std.time.millis(200)) { Rates.per_hundred(code)? }
        Option.Some(rate)
    } catch {
        RateDown {} => .None
        std.tasks.Timeout {} => .None
    }
    match live {
        .Some(rate) => Quote { amount: amount * rate / 100, source: .Live }
        .None => Quote { amount: amount * saved / 100, source: .Saved }
    }
}
```

## Needs and fails

`needs { Rates, std.tasks.Tasks }`: one network call behind a name, plus permission to run work with a time limit. The real `Rates` layer would use the `http` package. **That live layer is not written or tested here.**

`quote` has no `fails`. A dead network is expected, so it is handled inside.

## Requires and ensures

None. The useful promise is the `source` field, and the tests check it.

## The tests

From [`code/network_effects.blood`](code/network_effects.blood).

```rust
layer Rates.After(ms: i64, rate: u64): Rates needs { std.tasks.Tasks } {
    fn per_hundred(_code: str) -> u64 fails { RateDown } {
        std.tasks.sleep(std.time.millis(ms)) catch { std.tasks.Cancelled {} => fail RateDown {} }
        rate
    }
}

layer Rates.Down: Rates {
    fn per_hundred(_code: str) -> u64 fails { RateDown } { fail RateDown {} }
}

test "a quick answer is used" {
    provide { std.tasks.Tasks.Deterministic, Rates.After(20, 300) } {
        assert quote(1000, "PKR", 250) == Quote { amount: 3000, source: .Live }
    }
}

test "a slow answer falls back to the saved rate" {
    provide { std.tasks.Tasks.Deterministic, Rates.After(5_000, 300) } {
        assert quote(1000, "PKR", 250) == Quote { amount: 2500, source: .Saved }
    }
}

test "an outage falls back to the saved rate" {
    provide { std.tasks.Tasks.Deterministic, Rates.Down } {
        assert quote(1000, "PKR", 250) == Quote { amount: 2500, source: .Saved }
    }
}
```

## Break it on purpose

**The planted bug:** The time limit became 20 seconds instead of 200 milliseconds.

**What happened:** The slow answer test failed, because the five second reply was accepted as live.

## What it does not prove

Virtual time is not network time. The test shows the logic, not how a real socket behaves when it is cancelled. It also does not check how old the saved rate is.

## Try this next

Store the time of the saved rate and refuse it after a day. You will need `std.sys.Clock` in `needs`, and the signature will show it.

---

[All templates](README.md) · [How contracts work](../guides/05-contracts-requires-ensures.md) · [How testing works](../guides/06-testing-built-in.md)
