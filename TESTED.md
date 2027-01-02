# Tested

What was run, where and when. If it is not on this page, treat it as a sketch.

## The machine

| | |
| --- | --- |
| Blood | 0.0.25, store vintage `#e480e909` |
| Date | 27 December 2026 |
| System | Ubuntu 24.04, Linux x86-64, a cloud virtual machine |
| Processor | Intel Xeon at 2.30 GHz, 4 virtual CPUs |
| Clang | 18.1.3 |

Not tried: Windows.

## GitHub runners, one row per system

On 29 December 2026 the same tests ran on GitHub-hosted runners, Blood 0.0.25. The `ubuntu-24.04` runner is the same system family as the first machine, so it checks a fresh install more than a new platform. The macOS job was not picked up by a runner on its first attempt, which is infrastructure, not a test result. On re-run all three systems passed. [macOS run](https://github.com/umeramin-durrani/blood-playbook/actions/runs/52477788086)

| System | Clang | Templates | Guides | Run |
| --- | --- | --- | --- | --- |
| `ubuntu-24.04`, Linux x86-64 | Ubuntu clang 18.1.3 | `picked=29 passed=29 failed=0` | `picked=10 passed=10 failed=0` | [Run](https://github.com/umeramin-durrani/blood-playbook/actions/runs/52477322047) |
| `ubuntu-24.04-arm`, Linux arm64 | Ubuntu clang 18.1.3 | `picked=29 passed=29 failed=0` | `picked=10 passed=10 failed=0` | [Run](https://github.com/umeramin-durrani/blood-playbook/actions/runs/52477520329) |
| `macos-15`, macOS arm64 | Apple clang 17.0.0 | `picked=29 passed=29 failed=0` | `picked=10 passed=10 failed=0` | [Run](https://github.com/umeramin-durrani/blood-playbook/actions/runs/52477788086) |

Full result lines on each system: templates `ok listed=0 picked=29 executed=29 passed=29 failed=0 skipped=0 refused=0`, guides `ok listed=0 picked=10 executed=10 passed=10 failed=0 skipped=0 refused=0`.

## The count

**39 tests, all passing: 29 for the templates and 10 for the guides.** They live in two folders, so `blood test` prints two results, one per folder.

## The templates

Folder: [`templates/code`](templates/code).

| Command | Result |
| --- | --- |
| `blood pkg fetch` | `pkg: 1 verified dependencies`. Needed once, before the tests |
| `blood check` | `ok: check` |
| `blood test` | `ok listed=0 picked=29 executed=29 passed=29 failed=0 skipped=0 refused=0` |
| `blood test --seeds 0:200` | The 5 random tests passed on 200 seeds each |
| `blood test --release` | 21 passed. 8 were refused, because random tests and virtual time run only in Blood's interpreter |
| `blood lint` | One suggestion, to make `Account` copyable. Left alone on purpose, since an account should not be copied by accident |

## One planted bug per template

A test that cannot fail tells you nothing. So each template was copied, one bug was added, and the tests ran again.

| Template | Planted bug | Caught by |
| --- | --- | --- |
| Payments | Compared with the whole payment, not what is left | `ensures`, plain and random tests |
| Pricing | One unit too much | `ensures`, plain and random tests |
| Inventory | Reserved units not added | `ensures`, plain and random tests |
| Orders | Cancel allowed after shipping | Model check |
| Subscriptions | Cancelled plan not skipped | Test with a declining card |
| Cart and checkout | Quantity ignored | Two tests |
| File effects | File opened with truncate | Test that breaks each disk write |
| Network effects | 20 seconds instead of 200 milliseconds | Virtual time test |
| Clock effects | `<=` instead of `<` | Edge test |
| Pagination | Last partial page dropped | Random test |
| Soft delete | Deleted notes still visible | Plain and random tests |
| Audit log | Change made before the record | Test with a dead log |

The first bug planted in the file template was not caught, because it turned out to be harmless. The one in the table replaced it. [Guide 06](guides/06-testing-built-in.md#check-that-your-test-can-fail) tells that story.

## The game and the login kit

Folder: [`play`](play/README.md). Run on 30 December 2026 on Blood 0.0.25, Ubuntu 24.04, Linux x86-64, a cloud virtual machine. These 9 tests are not part of the 39 above.

| What | Result |
| --- | --- |
| `blood test` in `play/login` | 9 of 9 passed |
| 16 planted bugs, one at a time | All 16 caught: 12 in the templates, 4 in the login kit |
| The login kit as WebAssembly | Built and used in Chromium at desktop and phone sizes. Not tried on a real phone |

## The guides

Folder: [`guides/code`](guides/code). Result: `ok listed=0 picked=10 executed=10 passed=10 failed=0 skipped=0 refused=0`

Also run on their own, outside this repository:

| What | Result |
| --- | --- |
| A `max` that ignores its second input | Checked and built. Stopped with `ensures_violation`, exit code 101 |
| Passing zero where `requires n > 0` | Stopped with `requires_violation`, caller blamed, exit code 101 |
| Adding 2 to a `u8` of 255, release build | Stopped with `integer_overflow`, exit code 101 |
| Use after move, writing while viewing, returning a local view | Each refused by `blood check` |
| Using the clock without `needs` | Refused with `service_wiring` |
| The official pagination example | Failed as intended. 535 rows shrank to 1 in 14 probes |
| The starter project as WebAssembly | Built for `wasm32-wasip1` and `wasm32-unknown-unknown`. The files were not executed |
| `blood check` after a one line edit, 569 lines | 25, 22 and 22 ms |

## Blood v0.0.28 retest

On 31 December 2026 the full test suite ran on Blood v0.0.28 on GitHub-hosted runners, all three systems green: templates 29 of 29, guides 10 of 10 and the login kit 9 of 9 on `ubuntu-24.04`, `ubuntu-24.04-arm` and `macos-15`. [Run](https://github.com/umeramin-durrani/blood-playbook/actions/runs/52931512025)

Earlier results above stay as history: the first machine and the 29 December runner rows were Blood v0.0.25, and the game and login kit were first run on v0.0.25 on 30 December. From 31 December, every **Ran** label in this playbook means v0.0.28. Blood v0.0.26 and v0.0.27 were read and summarised in [releases](releases/README.md) but never run here; the retest went straight to the newest, v0.0.28.

## Blood v0.0.30 retest

On 2 January 2027 the package pins moved from 0.0.28 to 0.0.30 and `blood pkg update` regenerated the templates lock. Locally on Linux x86-64 with Blood 0.0.30 the full suite passed: templates `picked=29 passed=29`, guides `picked=10 passed=10`, login kit `picked=9 passed=9`. The same day the full suite ran on Blood v0.0.30 on GitHub-hosted runners, all three systems green: templates 29 of 29, guides 10 of 10 and the login kit 9 of 9 on `ubuntu-24.04`, `ubuntu-24.04-arm` and `macos-15`. [Run](https://github.com/umeramin-durrani/blood-playbook/actions/runs/53262703808)

Blood v0.0.29 was read and summarised in [releases](releases/README.md) but never run here; the retest went straight to the newest, v0.0.30. From 2 January, every **Ran** label in this playbook means v0.0.30. Earlier results above stay as history: v0.0.25 first runs and the v0.0.28 retest on 31 December 2026.

## Never run here

- The benchmarks from Anomaly.
- Any Rattle code.
- A live network layer.
- Anything from the cryptography or TLS packages.

