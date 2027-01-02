# Catch the Bug

**[Play it](https://catch-the-bug.umeramindurrani.workers.dev/)**

A browser game with 16 short Blood programs. Each one had passing tests until one bug was planted. Below the game there is a login page you can break on purpose.

Unofficial. Blood is early pre-alpha and its cryptography is unaudited. Learn from this and do not put it in front of customers.

## What was run

First run on Blood v0.0.25, Linux x86-64, 30 December 2026. Retested on Blood v0.0.28 on 31 December 2026, then on Blood v0.0.30 on 2 January 2027, both on Linux x86-64, Linux arm64 and macOS arm64: templates 29 of 29, guides 10 of 10, login kit 9 of 9. [The v0.0.30 run](https://github.com/umeramin-durrani/blood-playbook/actions/runs/53262703808). The game output shown was saved from the v0.0.25 runs.

| What | Result |
| --- | --- |
| Playbook templates, no bug | 29 of 29 tests pass |
| Login kit, no bug | 9 of 9 tests pass |
| 16 planted bugs, one at a time | All 16 caught by the tests |

The game shows output saved from those runs. It does not compile Blood in the browser. The login page does run Blood, compiled to WebAssembly.

## The login kit

| Rule | File |
| --- | --- |
| One email, one account, whatever the capital letters | [`login/sign_up.blood`](login/sign_up.blood) |
| Five wrong passwords lock the door for fifteen minutes | [`login/lockout.blood`](login/lockout.blood) |
| A stranger cannot find out which emails have an account | [`login/login_message.blood`](login/login_message.blood) |
| A reset link works once and lives thirty minutes | [`login/reset_link.blood`](login/reset_link.blood) |

What it does not do: hash or store passwords, send email, protect against many computers guessing at once, or stop two requests that arrive at the same moment. The lock can also be used to shut a real customer out, so a real product needs more than this.

## Run it

Open `index.html`. The live copy is served from this folder by a small Cloudflare Worker, [`worker.js`](worker.js), so a push to `main` updates it within a few minutes.

To check the code yourself:

```sh
cd login
blood test
```

To record everything again, with the path to the playbook templates:

```sh
python3 record.py ../templates/code
python3 build.py
```

`login-broken.wasm` is the same kit with the four login bugs from `levels.py` planted. Both files come from this command:

```sh
blood build loginkit.web.root --target wasm32-unknown-unknown --emit cdylib --release --opt s -o login.wasm
```
