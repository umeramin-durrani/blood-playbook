# Soft delete and restore in Blood

**Deleted means hidden everywhere, and restore brings back the same thing.**

> **Status: ran.** Blood v0.0.25, Linux x86-64, 27 December 2026. Tests pass, and the planted bug below was caught. Details in [TESTED.md](../TESTED.md). Early pre-alpha language: learn from this, do not ship it.

## The problem

The note is gone from the list. It is still in search, in the export and in the weekly email. Deleting was a flag, and one screen forgot to look at it.

The template has a single `visible` function, and every reader goes through it.

## The code

From [`code/soft_delete.blood`](code/soft_delete.blood).

```rust
namespace playbook.soft_delete

@derive(Eq, Show)
pub struct Note { pub id: u64, pub text: str, pub deleted: bool = false }

/// Every screen, export and search must read through this one function.
pub fn visible(notes: [Note]) -> Vec<u64> {
    [note.id for note in notes if !note.deleted]
}

pub fn set_deleted(mut notes: [Note], id: u64, deleted: bool) fails { std.NotFound } {
    for i in 0..notes.len() {
        if notes[i].id == id {
            notes[i].deleted = deleted
            return
        }
    }
    fail std.NotFound {}
}

fn sample() -> Vec<Note> {
    [Note { id: 1, text: "chai" }, Note { id: 2, text: "sugar" }, Note { id: 3, text: "milk" }]
}
```

## Needs and fails

`needs` nothing.

`fails { std.NotFound }`, so deleting something that is not there gets an answer instead of silence.

## Requires and ensures

None. The rule covers a whole list after many actions, which suits a random test better.

## The tests

From [`code/soft_delete.blood`](code/soft_delete.blood).

```rust
test "deleted is hidden and restore brings back the same text" {
    let notes = sample()
    set_deleted(mut notes, 2, true)?
    assert visible(notes) == [1, 3]
    assert notes.len() == 3
    set_deleted(mut notes, 2, false)?
    assert notes == sample()
}

test "deleting something that is not there says so" {
    let notes = sample()
    assert (try set_deleted(mut notes, 99, true)) is .Err
    assert notes == sample()
}

test "a deleted note never shows, whatever the order" (seed: u64, mut random: std.Tape) {
    let notes = sample()
    for _ in 0..random.pick(12) {
        let id = random.pick(3) + 1
        let gone = random.pick(2) == 1
        set_deleted(mut notes, id, gone)?
        assert visible(notes).contains(id) == !gone
    }
}
```

## Break it on purpose

**The planted bug:** `visible` stopped filtering.

**What happened:** Both the plain test and the random test failed, and the random one shrank to a single delete.

## What it does not prove

It cannot stop somebody from reading the list directly and skipping `visible`. It is also not erasure. If a law or a customer asks for real deletion, a flag is the wrong answer.

## Try this next

Add `deleted_at` and purge after 30 days. Now you need the clock, and the signature changes.

---

[All templates](README.md) · [How contracts work](../guides/05-contracts-requires-ensures.md) · [How testing works](../guides/06-testing-built-in.md)
