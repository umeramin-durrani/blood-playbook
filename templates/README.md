# Blood code templates

Twelve everyday product rules, written in Blood and run on **v0.0.25** on 27 December 2026.

| Template | The rule | Status |
| --- | --- | --- |
| [Payments and refunds](payments.md) | Refunds never add up to more than the customer paid. | Ran, v0.0.25 |
| [Pricing and discounts](pricing.md) | A discount never raises the price, and never goes past 100 percent. | Ran, v0.0.25 |
| [Inventory and reservations](inventory.md) | Units move between available and reserved. They never appear or disappear. | Ran, v0.0.25 |
| [Order states](orders.md) | No parcel is ever out of the door without the money, in any order of events. | Ran, v0.0.25 |
| [Subscriptions and renewals](subscriptions.md) | A cancelled plan is never charged. A paid month is not charged twice. | Ran, v0.0.25 |
| [Cart and checkout](cart-checkout.md) | The screen, the card and the receipt show the same number. | Ran, v0.0.25 |
| [File effects](file-effects.md) | A failed save leaves the old file alone. | Ran, v0.0.25 |
| [Network effects](network-effects.md) | When the network is slow or down, use the saved rate and say so. | Ran, v0.0.25 |
| [Clock effects](clock-effects.md) | A session ends at thirty minutes, and the test does not wait thirty minutes. | Ran, v0.0.25 |
| [Pagination](pagination.md) | Every row shows up on exactly one page. | Ran, v0.0.25 |
| [Soft delete and restore](soft-delete.md) | Deleted means hidden everywhere, and restore brings back the same thing. | Ran, v0.0.25 |
| [Audit log](audit-log.md) | No record, no change. | Ran, v0.0.25 |

## Run them yourself

You need Blood v0.0.25. The [install guide](../guides/02-install-and-first-program.md) shows how to read the installer first.

```sh
cd templates/code
blood pkg fetch
blood test
```

Expected last line on a first run. These are the 29 template tests. The other 10 live in [`guides/code`](../guides/code), which makes 39 in the repository:

```text
ok listed=0 picked=29 executed=29 passed=29 failed=0 skipped=0 refused=0
```

`blood pkg fetch` downloads the `verify` package from the official Blood repository, at the commit pinned in `package.lock`. Without it, the test command refuses to start. Only the order states template uses the package.

## What the labels mean

| Label | Meaning |
| --- | --- |
| Ran | It compiled and its tests passed on the version, machine and date in [TESTED.md](../TESTED.md) |
| Sketch | Nobody has run it. Read it for the idea only |
| Broken on latest | It ran once, and a newer Blood release broke it |

Code blocks say `rust` because GitHub needs a language name for colours. The code is Blood.
