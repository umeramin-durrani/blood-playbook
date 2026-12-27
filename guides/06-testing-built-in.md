# 06. Testing in Blood: property tests, fakes and model checks

> Code ran on Blood v0.0.25, Linux x86-64, 27 December 2026. It is in [`code/testing.blood`](code/testing.blood).

Most of us test the examples we thought of. Bugs live in the ones we did not.

Blood gives you four ways to look, without installing a test framework.

## 1. The plain test

```rust
test "a half full box is still a box" {
    assert boxes(11, 5) == 3
}
```

Good for known answers. Start here.

## 2. The property test

You write a rule and Blood throws random inputs at it. This is the official example, and it has a bug in it:

```rust
fn page_count(rows: u64) -> u64 { rows / 25 }

test "all rows fit on the pages" (seed: u64, mut random: std.Tape) {
    let rows = random.pick(1000)
    assert page_count(rows) * 25 >= rows
}
```

By default it runs eight seeds, 0 to 7. It failed on the first one:

```text
fail cases=1 seed=0: assertion_failed: 525 < 535
shrink: 14/192 probes
```

It failed with 535 rows. Then Blood shrank it, trying smaller inputs until it found the simplest one that still breaks: **one row**. One row needs one page, and `1 / 25` is zero.

[Bitdoze](https://www.bitdoze.com/blood-programming-language/) reported the same shrink, 535 to 1 in 14 probes, on v0.0.22. We saw it on v0.0.25 on a different machine.

The failure also prints a `--replay` command, so you can bring back the exact case. To search more, `blood test --seeds 0:200` runs two hundred seeds.

## 3. The fake world

Swap a real service for one in memory with `provide`. [Guide 04](04-effects-needs-and-fails.md) covers it. Two of my favourites:

- `std.sys.Clock.Test` moves time forward when you say so. Thirty minutes pass in no time.
- `std.sim.SimDisk` fails the exact disk write you choose, which is how the [file template](../templates/file-effects.md) found a save that wipes the old file.

For tasks and time limits, `Tasks.Deterministic` uses virtual time:

```rust
test "the faster replica answers first" {
    provide { std.tasks.Tasks.Deterministic } {
        let source = race {
            { std.tasks.sleep(std.time.millis(40))?; "primary" },
            { std.tasks.sleep(std.time.millis(10))?; "replica" },
        }
        assert source == "replica"
    }
}
```

## 4. The model check

For rules about order, such as "never refund after shipping", list the states and the steps. The `verify` package walks every state it can reach. The [order template](../templates/orders.md) does this.

Read the verdict carefully. Only one of these is proof:

| Verdict | In plain words |
| --- | --- |
| `Proved` | Every reachable state of **this model** was visited and the rule held |
| `Bounded` | It stopped early at a limit. Not a proof |
| `Sampled` | Random trials passed. Evidence, not a proof |
| `Violated` | It found a way to break the rule, with the steps |
| `Unknown` | It could not decide |

And `Proved` is about the model you wrote. If the model leaves out the courier, nothing was proved about the courier.

## Check that your test can fail

A test that cannot fail is decoration. For each template in this playbook we planted one bug and ran the tests again. Twelve bugs, twelve caught.

The first round caught only eleven, and the reason is worth knowing. In the file template we swapped `write_atomic` for a plain `write`, expecting the old report to be lost when the disk failed. The test stayed green.

The test was right and we were wrong. In v0.0.25 the source of plain `std.sys.Fs.write` also replaces the file in one step, so nothing had been broken. We then planted the mistake people really make, which is opening the file with truncate and writing into it. The test failed at once, with an empty file where the report used to be.

So when a planted bug is not caught, there are two suspects. The test may be weak, or your idea of the bug may be wrong. Look at both before you change anything.

## Which one, when

| You want to check | Use |
| --- | --- |
| A known answer | Plain test |
| A rule that must hold for any input | Property test |
| Code that touches files, time or the network | Fake services |
| A rule about the order of events | Model check |

---

Next: [Blood and Rust](07-blood-vs-rust.md)

*Written by [Umer Amin Durrani](https://umer-amin.vercel.app). More from me on [LinkedIn](https://www.linkedin.com/in/umer-amin-durrani), [DEV](https://dev.to/umeramindurrani), [Hashnode](https://umeramindurrani.hashnode.dev) and [Medium](https://medium.com/@umeramindurrani).*
