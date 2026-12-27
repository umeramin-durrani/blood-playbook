# Pagination in Blood

**Every row shows up on exactly one page.**

> **Status: ran.** Blood v0.0.25, Linux x86-64, 27 December 2026. Tests pass, and the planted bug below was caught. Details in [TESTED.md](../TESTED.md). Early pre-alpha language: learn from this, do not ship it.

## The problem

You have 26 rows and 25 per page, and the last row is missing. Nobody complains, because nobody knows it exists.

The random test walks through all the pages and checks that each one starts where the last one stopped.

## The code

From [`code/pagination.blood`](code/pagination.blood).

```rust
namespace playbook.pagination

@derive(Copy, Eq, Show)
pub struct Span { pub start: u64, pub end: u64 }

pub fn page_count(rows: u64, size: u64) -> u64
    requires size > 0
    ensures { r => (r == 0 && rows == 0) || (r > 0 && (r - 1) * size < rows) }
{
    rows / size + (if rows % size == 0 { 0 } else { 1 })
}

/// Pages count from zero. A page past the end is an empty span, not a crash.
pub fn page(rows: u64, size: u64, index: u64) -> Span
    requires size > 0 && size <= 1_000 && index <= 1_000_000_000
    ensures { r => r.start <= r.end && r.end <= rows }
{
    let start = std.num.min(index * size, rows)
    let end = std.num.min(start + size, rows)
    Span { start, end }
}
```

## Needs and fails

`needs` nothing and `fails` nothing. A page past the end is an empty span.

## Requires and ensures

`page_count` promises that the last page is not empty. `page` promises that a span stays inside the rows.

The limits on `size` and `index` keep `index * size` from overflowing.

## The tests

From [`code/pagination.blood`](code/pagination.blood).

```rust
test "every row appears on exactly one page" (seed: u64, mut random: std.Tape) {
    let rows = random.pick(500)
    let size = random.pick(50) + 1
    let next: u64 = 0
    for i in 0..page_count(rows, size) {
        let p = page(rows, size, i)
        assert p.start == next
        assert p.end > p.start
        next = p.end
    }
    assert next == rows
}

test "past the end is empty" {
    assert page(10, 5, 9) == Span { start: 10, end: 10 }
}
```

## Break it on purpose

**The planted bug:** The extra page for leftover rows was removed, so the count rounded down.

**What happened:** The test showed `460 != 465` and shrank to 3 rows.

## What it does not prove

Rows that are added or deleted while somebody is paging can still be skipped or repeated. Offsets cannot fix that. A cursor can.

## Try this next

Write the cursor version and run the same test on it, with a row deleted between two pages.

---

[All templates](README.md) · [How contracts work](../guides/05-contracts-requires-ensures.md) · [How testing works](../guides/06-testing-built-in.md)
