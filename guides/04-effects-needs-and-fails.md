# 04. Blood effects: `needs` and `fails` explained

> Code ran on Blood v0.0.25, Linux x86-64, 27 December 2026. It is in [`code/effects.blood`](code/effects.blood).

You open a file called `format_invoice`. It sounds harmless. Forty lines down it reads the clock, calls a server and writes to disk. The name never mentioned any of that.

In Blood the signature has to mention it. This is the feature I would steal for every other language.

## Reading a signature

```rust
pub fn stamp_note(path: str) -> str
    needs { std.sys.Fs, std.sys.Clock } fails { std.sys.IoError, std.Malformed }
{
    let note = std.sys.Fs.read_text(path)?
    "${std.sys.Clock.now()}: ${note.trim()}"
}
```

Before the body starts you already know that it touches files and the clock, that the disk can fail, and that the text can be broken.

The `?` passes a failure up to the caller. If you leave a failure out of `fails`, or use a service you did not list, the check refuses the code:

```text
rejected service_wiring: this call needs `std.sys.Clock`, which the enclosing
definition does not hold
```

## Files and time, without real files or time

A test uses `provide` to hand over a replacement. Nothing in `stamp_note` changes.

```rust
test "no real file and no real clock" {
    provide { std.sys.MemFs, std.sys.Clock.Fixed } {
        std.sys.write_text("note.txt", "buy milk\n")?
        assert stamp_note("note.txt")? == "0: buy milk"
    }
}
```

`MemFs` is a file system in memory. `Clock.Fixed` always answers zero. There is no mocking library here, and no temporary folder to clean up.

Replacements that ship with v0.0.25 and are used in this playbook:

| Instead of | Provide |
| --- | --- |
| The disk | `std.sys.MemFs` |
| A disk that breaks on command | `std.sim.SimDisk` with `std.sys.SimFs` |
| The clock, stopped | `std.sys.Clock.Fixed` |
| The clock, moved by the test | `std.sys.Clock.Test` |
| Real tasks and sleeping | `std.tasks.Tasks.Deterministic` |

## The network

For your own calls, make a small service with a name from your product. The rest of your code asks for `Weather`, not for a socket.

```rust
pub service Weather {
    fn degrees(city: str) -> i64 fails { std.NotFound }
}

pub fn advice(city: str) -> str needs { Weather } {
    let t = Weather.degrees(city) ?? 25
    if t >= 35 { "stay in" } else { "go out" }
}
```

`?? 25` means "if that failed, use 25".

A `layer` is one way to answer the service. The fake ones are three lines each:

```rust
layer Weather.Hot: Weather {
    fn degrees(_city: str) -> i64 { 41 }
}

layer Weather.Offline: Weather {
    fn degrees(_city: str) -> i64 fails { std.NotFound } { fail std.NotFound {} }
}

test "hot day" {
    provide { Weather.Hot } { assert advice("Karachi") == "stay in" }
}
```

In the real program you would write one more layer that uses the `http` package. That part was not built or run for this guide.

Two rules that tripped us while writing the templates:

- An operation inside a `service` cannot declare `needs`.
- A layer writes its `needs` once, on its first line: `layer Rates.After(ms: i64, rate: u64): Rates needs { std.tasks.Tasks }`.

The compiler explained both mistakes clearly and showed the fix.

## What `needs` does not do

- It is not a sandbox. Code you call can do whatever you provided to it.
- It does not limit C code. A package with `allow_ffi: true` runs with all the rights of your program.
- It names the kind of access, not the detail. `needs { std.sys.Fs }` does not tell you which files.

For limits on whole packages, read about `caps` in `blood guide packages`.

## Try it

Pick any function in a project you know. Write its `needs` and `fails` on paper. If the list is longer than you expected, you have learned something without installing anything.

More examples: [file effects](../templates/file-effects.md), [network effects](../templates/network-effects.md), [clock effects](../templates/clock-effects.md).

---

Next: [Contracts](05-contracts-requires-ensures.md)

*Written by [Umer Amin Durrani](https://umer-amin.vercel.app). More from me on [LinkedIn](https://www.linkedin.com/in/umer-amin-durrani), [DEV](https://dev.to/umeramindurrani), [Hashnode](https://umeramindurrani.hashnode.dev) and [Medium](https://medium.com/@umeramindurrani).*
