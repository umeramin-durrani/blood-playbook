# 03. Blood ownership: no lifetimes, no garbage collector

> Code ran on Blood v0.0.25, Linux x86-64, 27 December 2026. The passing code is in [`code/ownership.blood`](code/ownership.blood).

Every program has to answer one boring question: who throws this memory away, and when?

Go and JavaScript have a garbage collector that cleans up while you work. C leaves it to you. Rust checks ownership when it compiles, and sometimes asks you to write lifetimes, those `'a` marks that say how long a borrow lasts.

Blood also checks ownership when it compiles, with no garbage collector. The difference is that you do not write the lifetimes. The checker works out where each borrowed value came from.

## The same function, less to write

```rust
pub fn longer(x: str, y: str) -> view str {
    if x.len() >= y.len() { x } else { y }
}
```

`view str` means "I am lending you a look at somebody else's text". The result may come from `x` or from `y`, and Blood keeps track of both.

In Rust you would write `fn longer<'a>(x: &'a str, y: &'a str) -> &'a str`. It is the same idea with more ink.

## Three words to learn

| You write | It means |
| --- | --- |
| `x: T` | I only want to look |
| `mut x: T` | I may change your value |
| `move x: T` | Give it to me. You cannot use it after this |

The caller writes `mut` and `move` too, so you can see at the call who might change what:

```rust
add_tag(mut tags, "new")
let loud = shout(move text)
```

One shortcut: in a dot call like `tags.push("new")`, the `mut` is understood.

## The rules did not go away

The syntax is lighter. The discipline is the same. These three were refused on v0.0.25.

**Using something you gave away**

```rust
fn eat(move s: str) -> u64 { s.len() }
fn twice(move s: str) -> u64 { eat(move s) + eat(move s) }
```

```text
rejected use_after_move: use of moved value `s`
```

**Changing a list while looking inside it**

```rust
fn push_while_viewing(mut v: Vec<str>) -> u64 {
    let first = v[0]
    v.push("x")
    first.len()
}
```

```text
rejected live_view: cannot mutate or move `v` while view `first` borrows it
```

**Lending something that is about to disappear**

```rust
fn bad(name: str) -> view str {
    let made = "built here for $name"
    made
}
```

```text
rejected view_escapes
```

The fix for the last one is to return an owned `str` instead of a `view str`.

## Now the honest part

The [security policy](https://github.com/anomalyco/blood/blob/HEAD/.github/SECURITY.md) says the ownership checker "is early pre-alpha and still accepts some unsafe programs".

Read that slowly. It means a program can pass `blood check` and still have a memory bug. v0.0.20 fixed several memory safety bugs in this checker, and v0.0.24 made it stricter again. That is good work, and it is also proof that the gaps were real.

So these are the words I use:

- **Fair:** Blood aims for memory safety, checked at compile time, without a garbage collector.
- **Not fair yet:** Blood is memory safe.

If safe looking code crashes or corrupts memory, report it privately through the project's security page.

## What is checked, and what is trusted

| Checked when you compile | Trusted |
| --- | --- |
| Use after move | The compiler itself, the runtime and LLVM |
| Changing a value while a view of it is alive | The standard library's own unsafe code |
| Returning a view of something local | Any C code you link |
| Letting go of a `linear` value, such as an open file, exactly once | |

Indexes and arithmetic are different. They are checked while the program runs. On v0.0.25 a release build that added 2 to a `u8` holding 255 stopped with `integer_overflow` and exit code 101.

---

Next: [What a function touches: needs and fails](04-effects-needs-and-fails.md)

*Written by [Umer Amin Durrani](https://umer-amin.vercel.app). More from me on [LinkedIn](https://www.linkedin.com/in/umer-amin-durrani), [DEV](https://dev.to/umeramindurrani), [Hashnode](https://umeramindurrani.hashnode.dev) and [Medium](https://medium.com/@umeramindurrani).*
