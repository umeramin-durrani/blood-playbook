# 02. How to install the Blood programming language and run your first program

> Ran on Blood v0.0.25, Ubuntu 24.04, Linux x86-64, 27 December 2026. On 29 December 2026 the template and guide tests also passed on GitHub runners for Linux x86-64, Linux arm64 and macOS arm64, see [TESTED.md](../TESTED.md). Windows is experimental and was not tried.

## Before you start

| Your machine | You need |
| --- | --- |
| macOS 15 or newer, Apple Silicon | Xcode Command Line Tools |
| Linux x86-64 | glibc 2.27 or newer, Clang 16 or newer, a CPU from the Intel Haswell or AMD Zen generation or later |
| Linux arm64 | glibc 2.27 or newer, Clang 16 or newer |
| Windows 10 or 11 | It is experimental. Follow the [official Windows guide](https://github.com/anomalyco/blood/blob/HEAD/docs/windows-bootstrap.md) |

After installing, the `~/.blood` folder took 258 MB on the test machine.

## Step 1. Download the installer and read it

Never pipe a script from the internet straight into your shell. Download it, open it, then decide.

```sh
curl -fsSLO https://github.com/anomalyco/blood/raw/HEAD/tools/install/install.sh
less install.sh
```

It is long, 782 lines in v0.0.25, but the top explains itself. According to its own comments it checks the SHA-256 of the archive before unpacking, refuses strange paths inside it, and installs into `~/.blood`.

## Step 2. Install one exact version

Pin the version, so your code and this playbook agree.

```sh
sh install.sh --version 0.0.25
export PATH="$HOME/.blood/bin:$PATH"
blood --version
```

On the test machine that printed:

```text
blood 0.0.25 (store vintage #e480e909)
```

To keep `blood` available in new terminals, add the `export` line to your shell profile.

## Step 3. Make a project

```sh
blood new hello
cd hello
blood test
blood run
```

```text
ok listed=0 picked=1 executed=1 passed=1 failed=0 skipped=0 refused=0
hello from hello
```

Run `blood test` again and it says `executed=0` and `cached=1`. Nothing changed, so it did not repeat the work.

## Step 4. Write something of your own

Open `main.blood` and add this at the end. You are packing items into boxes, and half a box is still a box.

```rust
/// How many boxes are needed to ship `items`, with `per_box` in each.
pub fn boxes(items: u64, per_box: u64) -> u64
    requires per_box > 0
{
    items / per_box + (if items % per_box == 0 { 0 } else { 1 })
}

test "a half full box is still a box" {
    assert boxes(10, 5) == 2
    assert boxes(11, 5) == 3
    assert boxes(0, 5) == 0
}
```

Run `blood test`. Now delete the part in brackets, so the function only divides, and run it again. The second line fails, and that is a good first failure to meet.

Four small things to notice:

- The last expression is the answer. There is no `return` here.
- `test` sits beside the code. There is no test library to install.
- `requires per_box > 0` stops the program if somebody passes zero. [Guide 05](05-contracts-requires-ensures.md) explains who gets blamed.
- A test cannot have exactly the same name as a function in the same file. `test "boxes"` next to `fn boxes` is refused as a duplicate.

## Step 5. The commands you will use every day

| Command | What it does |
| --- | --- |
| `blood test` | Runs the tests your change could affect |
| `blood check` | Checks types, ownership and effects without building |
| `blood lint` | Points out style problems |
| `blood run` | Builds and runs |
| `blood build` | Makes the program file |
| `blood guide` | Help that works offline and matches your version |

The official advice is to use `blood test` while you work, then `blood check` and `blood lint` once at the end.

## Newer versions exist

This guide pins v0.0.25 because that is what we ran. Blood v0.0.26, v0.0.27 and v0.0.28 are out, and each one breaks things on purpose. Do not just change the pin and hope. Read [the release summary](../releases/README.md), then use the migration tool the official notes describe, one version at a time:

```sh
blood pkg update
blood rewrite --to 0.0.26 --from 0.0.25
blood rewrite --to 0.0.26 --from 0.0.25 --apply
```

Repeat for each newer release, and run your tests after each step. Our own retest on v0.0.30 passed on 2 January 2027 on Linux x86-64, Linux arm64 and macOS arm64: templates 29 of 29, guides 10 of 10, login kit 9 of 9. [The run](https://github.com/umeramin-durrani/blood-playbook/actions/runs/53262703808). Earlier retests passed on v0.0.28 on 31 December 2026. The install steps above still show v0.0.25 because that is what this guide walked through; the pins in the code folders now say 0.0.30.

## Step 6. Pin the version in the project

Add a `toolchain` line to `package.blood`:

```text
Package {
    name: "hello"
    version: "0.1.0"
    entry: "hello.main"
    toolchain: "0.0.25"
}
```

A new release can refuse code that worked yesterday. The pin keeps that surprise for a day you choose. `blood toolchain use X.Y.Z` changes it later.

## If something breaks

**Clang is missing or too old.** `clang --version` tells you. Building for WebAssembly can be pickier: [Sulat reported](https://news.sulat.com/2026/12/23/blood-compiler/) that Clang 18 failed on some WebAssembly output with v0.0.19 and Clang 19 worked. On our machine Clang 18.1.3 built the starter project for WebAssembly without trouble on v0.0.25. Bigger programs were not tried.

**You see `no_project`.** You are outside a folder with a `package.blood`.

**Old code stopped working.** Read `UPGRADE.md`, which comes with each release, and `blood guide upgrading`.

---

Next: [Ownership without lifetimes](03-no-lifetimes-no-gc.md)

*Written by [Umer Amin Durrani](https://umer-amin.vercel.app). More from me on [LinkedIn](https://www.linkedin.com/in/umer-amin-durrani), [DEV](https://dev.to/umeramindurrani), [Hashnode](https://umeramindurrani.hashnode.dev) and [Medium](https://medium.com/@umeramindurrani).*

