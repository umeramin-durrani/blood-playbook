# Cart and checkout in Blood

**The screen, the card and the receipt show the same number.**

> **Status: ran.** Blood v0.0.25, Linux x86-64, 27 December 2026. Tests pass, and the planted bug below was caught. Details in [TESTED.md](../TESTED.md). Early pre-alpha language: learn from this, do not ship it.

## The problem

The cart says 1,800. The price changed a minute ago. The card is charged 1,900 and the receipt says something else. Nobody stole anything, and you still lost a customer.

One function computes the total, and checkout refuses to charge if the number the customer saw is no longer true.

## The code

From [`code/cart_checkout.blood`](code/cart_checkout.blood).

```rust
namespace playbook.cart

pub struct Line { pub sku: str, pub qty: u64, pub unit: u64 }

@derive(Copy, Eq, Show)
pub struct Receipt { pub lines: u64, pub total: u64 }

@derive(Copy, Eq, Show)
pub enum CheckoutError { EmptyCart, PriceChanged { shown: u64, now: u64 }, Declined }

/// Whatever takes the money. The real one would call a payment provider.
pub service Till {
    fn charge(amount: u64) fails { CheckoutError }
}

/// The only place a total is computed. Screen, card and receipt all use it.
pub fn total(cart: [Line]) -> u64 {
    let sum: u64 = 0
    for line in cart { sum += line.qty * line.unit }
    sum
}

/// `shown` is the total the customer saw. If it moved, nobody is charged.
pub fn checkout(cart: [Line], shown: u64) -> Receipt
    needs { Till } fails { CheckoutError }
    ensures { r => r.total == shown && r.lines > 0 }
{
    if cart.len() == 0 { fail .EmptyCart }
    let now = total(cart)
    if now != shown { fail .PriceChanged { shown, now } }
    Till.charge(now)?
    Receipt { lines: cart.len(), total: now }
}
```

## Needs and fails

`needs { Till }` marks the function that can take money. `total` has no `needs`, so it cannot.

`fails { CheckoutError }` has three named reasons: empty cart, price changed, card declined.

## Requires and ensures

`ensures { r => r.total == shown && r.lines > 0 }` ties the receipt to the number on the screen.

## The tests

From [`code/cart_checkout.blood`](code/cart_checkout.blood).

```rust
/// Accepts exactly one amount, so a wrong charge fails the test.
layer Till.Expects(amount: u64): Till {
    fn charge(asked: u64) fails { CheckoutError } {
        if asked != amount { fail .Declined }
    }
}

fn sample() -> Vec<Line> {
    [Line { sku: "tea", qty: 2, unit: 350 }, Line { sku: "cup", qty: 1, unit: 1200 }]
}

test "screen, card and receipt agree" {
    provide { Till.Expects(1900) } {
        let cart = sample()
        assert checkout(cart, total(cart))? == Receipt { lines: 2, total: 1900 }
    }
}

test "a price that moved stops the charge" {
    provide { Till.Expects(1900) } {
        assert (try checkout(sample(), 1800)) == .Err(.PriceChanged { shown: 1800, now: 1900 })
    }
}

test "an empty cart cannot check out" {
    provide { Till.Expects(0) } {
        assert (try checkout([], 0)) == .Err(.EmptyCart)
    }
}
```

## Break it on purpose

**The planted bug:** The total forgot to multiply by quantity.

**What happened:** Two tests failed. The fake till accepts only 1,900, so a wrong amount cannot slip through.

## What it does not prove

It does not stop a double click from paying twice. That needs an order id the provider remembers. It also trusts the unit prices you put in the cart.

## Try this next

Pass the same cart in a different order and check that the total does not move.

---

[All templates](README.md) · [How contracts work](../guides/05-contracts-requires-ensures.md) · [How testing works](../guides/06-testing-built-in.md)
