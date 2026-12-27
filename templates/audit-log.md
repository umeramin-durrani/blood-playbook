# Audit log in Blood

**No record, no change.**

> **Status: ran.** Blood v0.0.25, Linux x86-64, 27 December 2026. Tests pass, and the planted bug below was caught. Details in [TESTED.md](../TESTED.md). Early pre-alpha language: learn from this, do not ship it.

## The problem

An account was frozen on Friday. Who did it? The log has a gap, because writing the log failed and the code carried on.

Here the record is written first. If that fails, the account stays as it was.

## The code

From [`code/audit_log.blood`](code/audit_log.blood).

```rust
namespace playbook.audit

@derive(Copy, Eq, Show)
pub struct LogUnavailable {}

/// There is an `append` and nothing else: no edit, no delete.
pub service AuditLog {
    fn append(line: str) fails { LogUnavailable }
}

pub struct Account { pub id: u64, pub frozen: bool }

/// Writes the record first. If the record cannot be written, the account does not change.
pub fn freeze(mut account: Account, by: str)
    needs { AuditLog, std.sys.Clock } fails { LogUnavailable }
{
    AuditLog.append("${std.sys.Clock.now()} $by freeze ${account.id}")?
    account.frozen = true
}
```

## Needs and fails

`needs { AuditLog, std.sys.Clock }`. `AuditLog` has `append` and nothing else. There is no edit and no delete to call by mistake.

`fails { LogUnavailable }` goes to the caller, who has to decide what to tell the user.

## Requires and ensures

None. The order of two effects is what matters, and the test with a dead log checks it.

## The tests

From [`code/audit_log.blood`](code/audit_log.blood).

```rust
layer AuditLog.Expects(line: str): AuditLog {
    fn append(got: str) fails { LogUnavailable } {
        if got != line { fail LogUnavailable {} }
    }
}

layer AuditLog.Down: AuditLog {
    fn append(_line: str) fails { LogUnavailable } { fail LogUnavailable {} }
}

test "the record names who, what and which account" {
    provide { AuditLog.Expects("0 sana freeze 42"), std.sys.Clock.Fixed } {
        let account = Account { id: 42, frozen: false }
        freeze(mut account, "sana")?
        assert account.frozen
    }
}

test "no record, no change" {
    provide { AuditLog.Down, std.sys.Clock.Fixed } {
        let account = Account { id: 42, frozen: false }
        assert (try freeze(mut account, "sana")) is .Err
        assert !account.frozen
    }
}
```

## Break it on purpose

**The planted bug:** The two lines were swapped, so the account changed before the record was written.

**What happened:** The test for a dead log found the account frozen with no record.

## What it does not prove

It does not make the log tamper proof. Anybody with access to the storage can still edit it. If the program stops between the record and the change, you have a record of something that did not happen, which is the safer mistake but still a mistake.

## Try this next

Add a `reason` and refuse an empty one. Then check that the refusal writes nothing.

---

[All templates](README.md) · [How contracts work](../guides/05-contracts-requires-ensures.md) · [How testing works](../guides/06-testing-built-in.md)
