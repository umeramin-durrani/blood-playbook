# 08. Blood vs Rattle: the same promise, two endings

> The Blood code ran on v0.0.25 on 27 December 2026. **No Rattle code was run for this page.** The Rattle example and facts come from its official repository, commit `3237c1496`, 17 December 2026.

Two languages arrived in the same month and both let you write `requires` and `ensures`. It is tempting to call them rivals. They are answering different questions.

- **Rattle**, a research preview from Anthropic, asks: can we prove the promise before the program exists?
- **Blood**, an early pre-alpha from Anomaly, asks: can we make building and testing so quick that we notice a broken promise early?

## One rule, written twice

The rule: give me the larger of two numbers.

**Rattle**, the official example from its [guide](https://github.com/anthropics/rattle/blob/HEAD/rattle/docs/GUIDE.md), Apache 2.0:

```rust
#[total]
pub fn max(x: u8, y: u8) -> u8
    ensures { result ≡ specs.larger x y }
{
    if x < y { y } else { x }
}
```

It also needs a separate specification and a short proof.

**Blood**, from [`code/contracts.blood`](code/contracts.blood):

```rust
pub fn max(x: u8, y: u8) -> u8
    ensures { r => r >= x && r >= y && (r == x || r == y) }
{
    if x < y { y } else { x }
}
```

They look like cousins. Now break both by always returning `x`.

| | Rattle | Blood |
| --- | --- | --- |
| Does it build? | No, when you build with proofs | Yes |
| What you see | The proof fails. [Ishank Choudhary](https://dev.to/ishank-dev/anthropics-rattle-my-ai-agent-82s-to-a-proved-clamp-a-0-bootstrap-and-a-broken-max-caught-3oh2) tried it and was refused in about 2 seconds, with the example x = 0, y = 2 | Nothing, until a call reaches the bad case. Then the program stops with `ensures_violation` |
| How the bad case is found | The prover needs an answer for every input | A test, or a customer, has to reach it |

In our run, a Blood property test reached it on the first seed and shrank it to x = 0, y = 1.

## Who checks `requires`?

**In Rattle** each verified caller must prove it. The guide adds that nothing checks it at run time.

**In Blood** nobody has to prove it. The program checks it on each call and blames the caller when it is false.

That one difference explains the rest of the table.

## Side by side

| | Rattle | Blood |
| --- | --- | --- |
| Made by | Anthropic | Anomaly, the OpenCode team |
| Stage | Research preview, not maintained | Early pre-alpha, new releases almost daily |
| Licence | Apache 2.0 | MIT |
| A contract is | A statement to prove at build time | A check while running |
| Strongest result | The contract you wrote holds, given a trusted base | `Proved` for a small model you wrote. Everything else is evidence |
| `a + b` too big, in ordinary code | You prove it cannot happen, or it does not verify | The program stops, in release builds too |
| Getting started | The README asks for hours of building | A normal download |
| Runs on | x86-64 Linux | macOS, Linux, WebAssembly. Windows is experimental |
| Admits | Known holes, front end bugs, and a stack overflow satisfies any contract | Ownership gaps, unaudited cryptography, breaking changes |
| Ready for production | No | No |

## Which one should you follow?

Follow **Rattle** if a wrong answer costs more than slow work. Think of money rules, file parsers and cryptography research.

Follow **Blood** if you build tools and services and want quick feedback, for yourself or for a coding agent.

Follow both if you care about the bigger question. More and more code is being written by machines. Somebody still has to write down what the code is supposed to do.

My Rattle notes live in a separate place: [rattle-playbook](https://github.com/umeramin-durrani/rattle-playbook). I keep the two apart on purpose, and the visuals too. Rattle is cream, Blood is black and red, and one image never carries both.

---

Next: [Claims versus proof](09-claims-versus-proof.md)

*Written by [Umer Amin Durrani](https://umer-amin.vercel.app). More from me on [LinkedIn](https://www.linkedin.com/in/umer-amin-durrani), [DEV](https://dev.to/umeramindurrani), [Hashnode](https://umeramindurrani.hashnode.dev) and [Medium](https://medium.com/@umeramindurrani).*
