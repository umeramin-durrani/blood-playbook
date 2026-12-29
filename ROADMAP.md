# Roadmap

No promises about dates beyond the routine. The language moves quickly and the plan follows it.

## v1.0: launch

- [x] Ten guides
- [x] Twelve templates, run on v0.0.25, each with a planted bug that was caught
- [x] The claims table
- [x] An agent skill
- [x] FAQ, contributing rules and issue forms

## Every week

- One or two new templates, chosen from [template requests](https://github.com/umeramin-durrani/blood-playbook/issues) and Discussions.
- A template joins as **Sketch** or as **Ran**. Nothing sits in between.

Planned templates, in order: retry with a limit, coupon codes, seat booking, rate limits, webhook delivery, idempotency keys, safe maps for untrusted keys, refund windows.

## On every Blood release

1. Read the release notes and `UPGRADE.md`.
2. Change the `toolchain` line, run `blood pkg update`, then `blood test` in `templates/code` and `guides/code`.
3. Label what fails **Broken on latest**, the same day if possible.
4. Read the security policy again and compare it with the wording here.
5. Go through the [claims table](guides/09-claims-versus-proof.md) and change verdicts where the evidence changed.
6. Update [TESTED.md](TESTED.md) and the [changelog](CHANGELOG.md), then fix what broke.

## From sketch to run

| Item | Today | What would upgrade it |
| --- | --- | --- |
| Live network layer for the network template | Not written | A layer on the `http` package, run against a local test server |
| Second machine | One Linux x86-64 machine | The same commands on macOS or Linux arm64 |
| Compiler speed at scale | Anomaly's numbers | Checking the public Blood repository after a one line edit |
| WebAssembly | Built only | Running the output |
| Rattle side of guide 08 | Quoted | Building Rattle and running the example |

## Later, if it earns its place

- [x] Automatic tests on every push, on Linux x86-64.
- Automatic runs of all the tests on each new Blood release.
- A page for product managers on turning acceptance criteria into tests.
- A plain English changelog of Blood releases.
