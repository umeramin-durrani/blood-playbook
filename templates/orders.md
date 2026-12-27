# Order states in Blood

**No parcel is ever out of the door without the money, in any order of events.**

> **Status: ran.** Blood v0.0.25, Linux x86-64, 27 December 2026. Tests pass, and the planted bug below was caught. Details in [TESTED.md](../TESTED.md). Early pre-alpha language: learn from this, do not ship it.

## The problem

Paid, shipped, then a refund for a parcel that is already on a motorbike. Every single step was allowed. The combination was not.

Instead of testing a few journeys, this template lists the rules and lets the `verify` library walk every state the model can reach.

## The code

From [`code/orders.blood`](code/orders.blood).

```rust
namespace playbook.orders

@derive(Copy, Eq, Ord, Hash, Show)
pub enum Status { Placed, Paid, Shipped, Delivered, Cancelled, Refunded }

@derive(Copy, Eq, Ord, Hash, Show)
pub enum Action { Pay, Ship, Deliver, Cancel }

/// The money and the parcel are tracked beside the status,
/// so the model can catch a status that disagrees with them.
@derive(Copy, Eq, Ord, Hash, Show)
pub struct Order { pub status: Status, pub holds_money: bool, pub parcel_out: bool }

pub fn new_order() -> Order {
    Order { status: .Placed, holds_money: false, parcel_out: false }
}

/// `.None` means the action is not allowed from this status.
pub fn next(o: Order, a: Action) -> Option<Order> {
    match (o.status, a) {
        (.Placed, .Pay) => .Some(Order { status: .Paid, holds_money: true, ..o })
        (.Placed, .Cancel) => .Some(Order { status: .Cancelled, ..o })
        (.Paid, .Ship) => .Some(Order { status: .Shipped, parcel_out: true, ..o })
        (.Paid, .Cancel) => .Some(Order { status: .Refunded, holds_money: false, ..o })
        (.Shipped, .Deliver) => .Some(Order { status: .Delivered, ..o })
        _ => .None
    }
}
```

## Needs and fails

`needs` nothing and `fails` nothing. `next` answers `.None` when a step is not allowed, so the caller has to deal with it.

## Requires and ensures

No contracts here. The rule lives in the model's `check`, which looks at every reachable state: **if the parcel is out, we hold the money**.

## The tests

From [`code/orders_tests.blood`](code/orders_tests.blood).

```rust
namespace playbook.orders

@derive(Copy)
struct Shop { cancel_after_ship: bool }

impl verify.Model<Order, Action> for Shop {
    fn init(m: Shop, mut out: Vec<Order>) { out.push(new_order()) }

    fn actions(m: Shop, o: Order, mut out: Vec<Action>) {
        out.push(.Pay)
        out.push(.Ship)
        out.push(.Deliver)
        out.push(.Cancel)
    }

    fn step(m: Shop, o: Order, a: Action) -> Option<Order> {
        if m.cancel_after_ship && o.status == .Shipped && a == .Cancel {
            return .Some(Order { status: .Refunded, holds_money: false, ..o })
        }
        next(o, a)
    }

    fn check(m: Shop, o: Order, mut broken: Vec<verify.FailureId>) {
        if o.parcel_out && !o.holds_money {
            broken.push(verify.FailureId.invariant("orders", .Custom("parcel left without money")))
        }
    }
}

test "no parcel is out without the money, in every reachable state" {
    let model = verify.spec<Shop, Order, Action>(Shop { cancel_after_ship: false })
    let report = model.try_explore(.{ name: "orders", deadlock: false })
    assert report.verdict is verify.Proof.Proved { .. }
}

test "the model catches a cancel that refunds after shipping" {
    let model = verify.spec<Shop, Order, Action>(Shop { cancel_after_ship: true })
    let report = model.try_explore(.{ name: "orders", deadlock: false })
    assert report.verdict is verify.Proof.Violated { .. }
}
```

## Break it on purpose

**The planted bug:** Cancel was allowed after shipping, with a refund.

**What happened:** The model test failed. A second test in the file keeps this mistake on purpose and expects `Violated`, so the checker itself is being checked.

## What it does not prove

`Proved` here means this small model with 6 reachable states and 4 actions. It is a real result about the model. It is not a result about your database, your courier or your refund desk. It also covers one order at a time.

## Try this next

Add a `Return` action after delivery and decide when the money may leave. The model will tell you if your rule fights the old one.

---

[All templates](README.md) · [How contracts work](../guides/05-contracts-requires-ensures.md) · [How testing works](../guides/06-testing-built-in.md)
