# Contributing

Corrections are the best gift you can bring. New templates are welcome too.

## The honesty rules

1. **Pin the version.** Every piece of code names the Blood version it ran on.
2. **Ran or Sketch.** If you ran it, show the output. If you did not, call it a sketch. Both are fine. Mixing them up is not.
3. **Never write "proved" for a contract or a test.** Use it only for a `verify` result that says `Proved`, and name the model.
4. **Never write "memory safe" without the known gaps.** The official security policy lists them.
5. **Every speed number needs an owner.** Who measured it, on which version and machine, and when.
6. **No production claims.** Blood is early pre-alpha.
7. **Do not invent.** If you cannot find the syntax in the official docs, the skill file or the standard library, leave it out.
8. **No official look.** No logos from Anomaly or OpenCode, and no wording that sounds like endorsement.

## Adding a template

1. Pick one product rule that fits in a sentence.
2. Add `templates/code/your_rule.blood` with the code and its tests.
3. Run `blood test`, `blood check` and `blood lint`.
4. Plant one bug, run the tests again, and note what caught it. If nothing did, improve the test.
5. Add `templates/your-rule.md` with the same sections as the others: the problem, the code, needs and fails, requires and ensures, the tests, break it on purpose, what it does not prove, try this next.
6. Add a line to [TESTED.md](TESTED.md), and to the tables in [templates/README.md](templates/README.md) and the main [README](README.md).

"What it does not prove" is the section people skip. It is also the one that matters most.

## Style

- Start with a situation, not a definition.
- Short sentences and plain words. Explain a technical word the first time you use it.
- If a line sounds like an advert, rewrite it.

## Pull requests

Keep each one to a single topic, say what you ran, and paste the last line of `blood test`. Smaller is easier to say yes to.

Every pull request needs a green Blood tests run. Link the run in the pull request, so a reader can see the result instead of taking it on trust.

Please do not send bugs in Blood itself here. They belong in the [official issues](https://github.com/anomalyco/blood/issues), and security problems go through their [private form](https://github.com/anomalyco/blood/security/advisories/new).
