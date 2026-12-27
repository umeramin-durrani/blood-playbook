# File effects in Blood

**A failed save leaves the old file alone.**

> **Status: ran.** Blood v0.0.25, Linux x86-64, 27 December 2026. Tests pass, and the planted bug below was caught. Details in [TESTED.md](../TESTED.md). Early pre-alpha language: learn from this, do not ship it.

## The problem

The report was fine yesterday. Today the disk hiccuped halfway through saving and the file is empty. The old version is gone too.

The test here breaks each disk write in turn, from the first to the sixth, on a simulated disk.

## The code

From [`code/file_effects.blood`](code/file_effects.blood).

```rust
namespace playbook.files

/// The signature says it: this function touches files and can fail while doing so.
pub fn save_report(path: str, text: str) needs { std.sys.Fs } fails { std.sys.IoError } {
    std.sys.Fs.write_atomic(path, std.bytes.of_str(text))?
}

/// A missing or unreadable settings file falls back to 25 rows a page.
pub fn page_size(path: str) -> u64 needs { std.sys.Fs } {
    let text = std.sys.Fs.read_text(path) ?? ""
    let size = std.num.parse_u64(text.trim()) ?? 25
    std.num.clamp(size, 1, 100)
}
```

## Needs and fails

`needs { std.sys.Fs }` on both functions. Anything that calls them has to say it too, or provide a file system itself.

`save_report` can fail with `std.sys.IoError`. `page_size` cannot fail, because a missing setting has a sensible default.

## Requires and ensures

None. `requires` and `ensures` take pure conditions, so they cannot look at a disk. Tests with a fake file system do that work.

## The tests

From [`code/file_effects.blood`](code/file_effects.blood).

```rust
test "a saved report reads back" {
    provide { std.sys.MemFs } {
        save_report("report.txt", "42 orders")?
        assert std.sys.Fs.read_text("report.txt")? == "42 orders"
    }
}

test "bad settings fall back to something sane" {
    provide { std.sys.MemFs } {
        assert page_size("missing.txt") == 25
        std.sys.write_text("size.txt", "fifty")?
        assert page_size("size.txt") == 25
        std.sys.write_text("size.txt", "0\n")?
        assert page_size("size.txt") == 1
    }
}

test "a failed save keeps the old report, whichever disk write breaks" {
    for broken in 1..=6u64 {
        provide { std.sim.SimDisk, std.sys.SimFs, std.sys.Clock.Fixed } {
            std.sys.Fs.write("/report.txt", b"first")?
            std.sim.Disk.faults(.{ eio_at: broken, space: 0 })
            let saved = try save_report("/report.txt", "second")
            std.sim.Disk.faults(.{ eio_at: 0, space: 0 })
            let want = if saved is .Ok { "second" } else { "first" }
            assert std.sys.Fs.read_text("/report.txt")? == want
        }
    }
}
```

## Break it on purpose

**The planted bug:** The save opened the file with `Truncate` and then wrote into it.

**What happened:** After a failed write the file held `""` and the test wanted `"first"`.

## What it does not prove

The simulated disk is a model, not your laptop. It does not prove anything about a real power cut on a real drive. In v0.0.25 the source of `std.sys.Fs.write` also replaces the file in one step. `write_atomic` is used here because its name says what you are relying on.

## Try this next

Add a backup copy before saving, then break the disk during the backup.

---

[All templates](README.md) · [How contracts work](../guides/05-contracts-requires-ensures.md) · [How testing works](../guides/06-testing-built-in.md)
