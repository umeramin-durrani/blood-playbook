# Changelog

## 2 January 2027

- Blood v0.0.29 and v0.0.30 are out. Added [release notes in plain English](releases/README.md) explaining both. Package pins moved to 0.0.30 and the lock was regenerated with Blood's own tool. Locally on Linux x86-64 the full suite passed, then the three-system GitHub run went green the same day: templates 29 of 29, guides 10 of 10, login kit 9 of 9 on Linux x86-64, Linux arm64 and macOS arm64. [The run](https://github.com/umeramin-durrani/blood-playbook/actions/runs/53262703808). Tested-on claims now say v0.0.30; v0.0.28 stays as history. v0.0.29 was read but never run here.

## 31 December 2026

- Blood v0.0.26, v0.0.27 and v0.0.28 are out. Added [release notes in plain English](releases/README.md) explaining all three. Retested on v0.0.28 the same day: templates 29 of 29, guides 10 of 10 and login kit 9 of 9 passed on Linux x86-64, Linux arm64 and macOS arm64. [The run](https://github.com/umeramin-durrani/blood-playbook/actions/runs/52931512025). Tested-on claims now say v0.0.28; v0.0.25 stays as history.

## 30 December 2026

- Added [Catch the Bug](play/README.md), a browser game with 16 planted bugs. The tests caught all of them on Blood v0.0.25.
- Added a login kit for learning: sign up, login message, lockout and reset link. 9 tests pass. It does not hash or store passwords.

## v1.0.0, 27 December 2026

First release, checked against **Blood v0.0.25**.

- Ten guides, from the first install to working with coding agents.
- Twelve templates with runnable code. 39 tests pass, 29 for the templates and 10 for the guides. One planted bug per template was caught.
- A claims table that gives each launch claim a source, a verdict, a version and a date.
- An agent skill for writing honest Blood.
- FAQ, roadmap, contributing rules and issue forms.

Known limits: one Linux x86-64 machine, no live network layer, no speed tests of our own.

