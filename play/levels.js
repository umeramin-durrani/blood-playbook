// Made by build.py from recorded.json. Do not edit by hand.
const LEVELS = [
 {
  "id": "pricing",
  "set": "templates",
  "title": "The generous discount",
  "rule": "A discount never raises the price.",
  "why": "One extra unit was added back after the discount. With zero percent off, the customer pays more than the price tag.",
  "saw": "The test tried a 0 percent discount and the promise in ensures broke.",
  "code": [
   "pub type Percent = u64 where self <= 100",
   "",
   "/// Price after a percentage discount, in minor units. The discount rounds down,",
   "/// so any leftover fraction stays with the shop. Change that rule on purpose, not by accident.",
   "pub fn after_discount(price: u64, off: Percent) -> u64",
   "    requires price <= 1_000_000_000_000",
   "    ensures { r => r <= price }",
   "{",
   "    price - price * off / 100 + 1",
   "}"
  ],
  "hits": [
   8
  ],
  "fix": [
   "price - price * off / 100"
  ],
  "output": "playbook.pricing.a bigger discount never costs more (depth 0, Direct) vm\n  fail cases=1 seed=0: ensures_violation\n  original: bt1_51_playbook.pricing.a bigger discount never costs more_0_607535_0\n  shrink: 32/192 probes\n  reduced: bt1_51_playbook.pricing.a bigger discount never costs more_0_100_0\nplaybook.pricing.known prices (depth 0, Direct) native\n  fail cases=1: blood failure: assert failed in playbook:playbook.pricing.known prices (pricing.blood:15)\n851 != 850\nlisted=0 picked=29 executed=29 passed=27 failed=2 skipped=0 refused=0"
 },
 {
  "id": "clock_effects",
  "set": "templates",
  "title": "One moment too long",
  "rule": "A session ends at exactly thirty minutes.",
  "why": "Less than became less than or equal. The session is still open at the very moment it should close.",
  "saw": "The test moved a fake clock to the exact end and the session was still alive.",
  "code": [
   "pub const LIFETIME: u64 = 30 * 60 * 1_000_000_000",
   "",
   "@derive(Copy, Eq, Show)",
   "pub struct Session { pub user: u64, pub expires_at: u64 }",
   "",
   "pub fn start(user: u64) -> Session needs { std.sys.Clock } {",
   "    Session { user, expires_at: std.sys.Clock.now() + LIFETIME }",
   "}",
   "",
   "/// The exact expiry moment already counts as expired.",
   "pub fn is_live(s: Session) -> bool needs { std.sys.Clock } {",
   "    std.sys.Clock.now() <= s.expires_at",
   "}"
  ],
  "hits": [
   11
  ],
  "fix": [
   "std.sys.Clock.now() < s.expires_at"
  ],
  "output": "playbook.sessions.a session ends at thirty minutes, not one tick later (depth 0, Direct) native\n  fail cases=1: blood failure: assert failed in playbook:playbook.sessions.a session ends at thirty minutes, not one tick later (clock_effects.blood:24)\nlisted=0 picked=29 executed=29 passed=28 failed=1 skipped=0 refused=0"
 },
 {
  "id": "payments",
  "set": "templates",
  "title": "The second refund",
  "rule": "Refunds never add up to more than the customer paid.",
  "why": "The check compares the refund with the whole payment. It forgets what was already given back.",
  "saw": "Blood shrank it to a payment of 3,366, a refund of 1, then a refund of 3,366.",
  "code": [
   "/// Amounts are whole minor units (paisa or cents), never floats.",
   "@derive(Copy, Eq, Show)",
   "pub struct Payment { pub captured: u64, pub refunded: u64 }",
   "",
   "@derive(Copy, Eq, Show)",
   "pub struct RefundTooLarge { pub asked: u64, pub left: u64 }",
   "",
   "pub fn refund(p: Payment, amount: u64) -> Payment",
   "    fails { RefundTooLarge }",
   "    requires p.refunded <= p.captured",
   "    ensures { r => r.captured == p.captured && r.refunded <= r.captured }",
   "{",
   "    let left = p.captured - p.refunded",
   "    if amount > p.captured { fail RefundTooLarge { asked: amount, left } }",
   "    Payment { captured: p.captured, refunded: p.refunded + amount }",
   "}"
  ],
  "hits": [
   13
  ],
  "fix": [
   "if amount > left { fail RefundTooLarge { asked: amount, left } }"
  ],
  "output": "playbook.payments.a refund above what is left is refused (depth 0, Direct) native\n  fail cases=1: blood blame: callee playbook:playbook.payments.refund (expr 5)\nblood trap: ensures_violation in playbook:playbook.payments.refund at payments.blood:13\nplaybook.payments.many refunds never pass the captured amount (depth 0, Direct) vm\n  fail cases=4 seed=3: ensures_violation\n  original: bt1_61_playbook.payments.many refunds never pass the captured amount_3_9053_9_3729_3647_3366\n  shrink: 192/192 probes\n  reduced: bt1_61_playbook.payments.many refunds never pass the captured amount_3_3366_2_1_3366\nlisted=0 picked=29 executed=29 passed=27 failed=2 skipped=0 refused=0"
 },
 {
  "id": "cart_checkout",
  "set": "templates",
  "title": "Two teas, one price",
  "rule": "The screen, the card and the receipt show the same number.",
  "why": "The total forgot the quantity, so two teas cost the same as one.",
  "saw": "The fake till accepts only 1,900. The wrong total never got through.",
  "code": [
   "pub struct Line { pub sku: str, pub qty: u64, pub unit: u64 }",
   "",
   "@derive(Copy, Eq, Show)",
   "pub struct Receipt { pub lines: u64, pub total: u64 }",
   "",
   "@derive(Copy, Eq, Show)",
   "pub enum CheckoutError { EmptyCart, PriceChanged { shown: u64, now: u64 }, Declined }",
   "",
   "/// Whatever takes the money. The real one would call a payment provider.",
   "pub service Till {",
   "    fn charge(amount: u64) fails { CheckoutError }",
   "}",
   "",
   "/// The only place a total is computed. Screen, card and receipt all use it.",
   "pub fn total(cart: [Line]) -> u64 {",
   "    let sum: u64 = 0",
   "    for line in cart { sum += line.unit }",
   "    sum",
   "}",
   "",
   "/// `shown` is the total the customer saw. If it moved, nobody is charged.",
   "pub fn checkout(cart: [Line], shown: u64) -> Receipt",
   "    needs { Till } fails { CheckoutError }",
   "    ensures { r => r.total == shown && r.lines > 0 }",
   "{",
   "    if cart.len() == 0 { fail .EmptyCart }",
   "    let now = total(cart)",
   "    if now != shown { fail .PriceChanged { shown, now } }",
   "    Till.charge(now)?",
   "    Receipt { lines: cart.len(), total: now }",
   "}"
  ],
  "hits": [
   16
  ],
  "fix": [
   "for line in cart { sum += line.qty * line.unit }"
  ],
  "output": "playbook.cart.a price that moved stops the charge (depth 0, Direct) native\n  fail cases=1: blood failure: assert failed in playbook:playbook.cart.a price that moved stops the charge (cart_checkout.blood:55)\nplaybook.cart.screen, card and receipt agree (depth 0, Direct) native\n  fail cases=1: blood failure: test playbook.cart.screen, card and receipt agree returned error playbook.cart.CheckoutError (tag 1), propagated by '?' or 'fail'\nlisted=0 picked=29 executed=29 passed=27 failed=2 skipped=0 refused=0"
 },
 {
  "id": "inventory",
  "set": "templates",
  "title": "The vanishing stock",
  "rule": "Units move between the shelf and the reserved pile. They never disappear.",
  "why": "The units left the shelf and nobody added them to the reserved pile.",
  "saw": "Reserving a single unit was enough to break the promise in ensures.",
  "code": [
   "@derive(Copy, Eq, Show)",
   "pub struct Stock { pub available: u64, pub reserved: u64 }",
   "",
   "@derive(Copy, Eq, Show)",
   "pub struct OutOfStock { pub asked: u64, pub available: u64 }",
   "",
   "pub fn reserve(s: Stock, qty: u64) -> Stock",
   "    fails { OutOfStock }",
   "    requires qty > 0",
   "    ensures { r => r.available + r.reserved == s.available + s.reserved }",
   "{",
   "    if qty > s.available { fail OutOfStock { asked: qty, available: s.available } }",
   "    Stock { available: s.available - qty, reserved: s.reserved }",
   "}",
   "",
   "pub fn release(s: Stock, qty: u64) -> Stock",
   "    requires qty <= s.reserved",
   "    ensures { r => r.available + r.reserved == s.available + s.reserved }",
   "{",
   "    Stock { available: s.available + qty, reserved: s.reserved - qty }",
   "}"
  ],
  "hits": [
   12
  ],
  "fix": [
   "Stock { available: s.available - qty, reserved: s.reserved + qty }"
  ],
  "output": "playbook.inventory.the last unit sells once (depth 0, Direct) native\n  fail cases=1: blood blame: callee playbook:playbook.inventory.reserve (expr 3)\nblood trap: ensures_violation in playbook:playbook.inventory.reserve at inventory.blood:12\nplaybook.inventory.units are never created or lost (depth 0, Direct) vm\n  fail cases=2 seed=1: ensures_violation\n  original: bt1_50_playbook.inventory.units are never created or lost_1_15_19_0_5\n  shrink: 29/192 probes\n  reduced: bt1_50_playbook.inventory.units are never created or lost_1_1_1_z2\nlisted=0 picked=29 executed=29 passed=27 failed=2 skipped=0 refused=0"
 },
 {
  "id": "pagination",
  "set": "templates",
  "title": "The missing last page",
  "rule": "Every row shows up on exactly one page.",
  "why": "The division rounds down, so the rows left over at the end never get a page.",
  "saw": "Pages covered 460 of 465 rows. Blood then shrank the example to 3 rows.",
  "code": [
   "@derive(Copy, Eq, Show)",
   "pub struct Span { pub start: u64, pub end: u64 }",
   "",
   "pub fn page_count(rows: u64, size: u64) -> u64",
   "    requires size > 0",
   "    ensures { r => (r == 0 && rows == 0) || (r > 0 && (r - 1) * size < rows) }",
   "{",
   "    rows / size",
   "}",
   "",
   "/// Pages count from zero. A page past the end is an empty span, not a crash.",
   "pub fn page(rows: u64, size: u64, index: u64) -> Span",
   "    requires size > 0 && size <= 1_000 && index <= 1_000_000_000",
   "    ensures { r => r.start <= r.end && r.end <= rows }",
   "{",
   "    let start = std.num.min(index * size, rows)",
   "    let end = std.num.min(start + size, rows)",
   "    Span { start, end }",
   "}"
  ],
  "hits": [
   7
  ],
  "fix": [
   "rows / size + (if rows % size == 0 { 0 } else { 1 })"
  ],
  "output": "playbook.pagination.every row appears on exactly one page (depth 0, Direct) vm\n  fail cases=2 seed=1: assertion_failed: 460 != 465\n  original: bt1_57_playbook.pagination.every row appears on exactly one page_1_465_19\n  shrink: 43/192 probes\n  reduced: bt1_57_playbook.pagination.every row appears on exactly one page_1_3_1\nlisted=0 picked=29 executed=29 passed=28 failed=1 skipped=0 refused=0"
 },
 {
  "id": "soft_delete",
  "set": "templates",
  "title": "The note that came back",
  "rule": "Deleted means hidden everywhere.",
  "why": "The list returns every note and never asks if it was deleted.",
  "saw": "One delete was enough. The note was still in the list.",
  "code": [
   "@derive(Eq, Show)",
   "pub struct Note { pub id: u64, pub text: str, pub deleted: bool = false }",
   "",
   "/// Every screen, export and search must read through this one function.",
   "pub fn visible(notes: [Note]) -> Vec<u64> {",
   "    [note.id for note in notes]",
   "}",
   "",
   "pub fn set_deleted(mut notes: [Note], id: u64, deleted: bool) fails { std.NotFound } {",
   "    for i in 0..notes.len() {",
   "        if notes[i].id == id {",
   "            notes[i].deleted = deleted",
   "            return",
   "        }",
   "    }",
   "    fail std.NotFound {}",
   "}"
  ],
  "hits": [
   5
  ],
  "fix": [
   "[note.id for note in notes if !note.deleted]"
  ],
  "output": "playbook.soft_delete.a deleted note never shows, whatever the order (depth 0, Direct) vm\n  fail cases=1 seed=0: assertion_failed: true != false\n  original: bt1_67_playbook.soft_delete.a deleted note never shows, whatever the order_0_7_0_1\n  shrink: 17/192 probes\n  reduced: bt1_67_playbook.soft_delete.a deleted note never shows, whatever the order_0_1_0_1\nplaybook.soft_delete.deleted is hidden and restore brings back the same text (depth 0, Direct) native\n  fail cases=1: blood failure: assert failed in playbook:playbook.soft_delete.deleted is hidden and restore brings back the same text (soft_delete.blood:28)\nlisted=0 picked=29 executed=29 passed=27 failed=2 skipped=0 refused=0"
 },
 {
  "id": "subscriptions",
  "set": "templates",
  "title": "Charged after goodbye",
  "rule": "A cancelled plan is never charged.",
  "why": "The early exit works only while the paid month is running. After that, the cancelled customer pays again.",
  "saw": "The test jumped three months ahead and the code tried to charge a cancelled plan.",
  "code": [
   "@derive(Copy, Eq, Show)",
   "pub enum Plan { Active, Cancelled }",
   "",
   "@derive(Copy, Eq, Show)",
   "pub struct Subscription { pub plan: Plan, pub price: u64, pub paid_until: u64 }",
   "",
   "pub const MONTH: u64 = 30 * 24 * 60 * 60 * 1_000_000_000",
   "",
   "@derive(Copy, Eq, Show)",
   "pub struct CardDeclined {}",
   "",
   "/// Whatever takes the money. The real one would call a payment provider.",
   "pub service Billing {",
   "    fn charge(amount: u64) fails { CardDeclined }",
   "}",
   "",
   "/// Charges at most once per call, and only when the plan is active and due.",
   "pub fn renew(s: Subscription) -> Subscription",
   "    needs { Billing, std.sys.Clock } fails { CardDeclined }",
   "{",
   "    if s.plan == .Cancelled && std.sys.Clock.now() < s.paid_until { return s }",
   "    if std.sys.Clock.now() < s.paid_until { return s }",
   "    Billing.charge(s.price)?",
   "    Subscription { paid_until: s.paid_until + MONTH, ..s }",
   "}",
   "",
   "pub fn cancel(s: Subscription) -> Subscription",
   "    ensures { r => r.plan == .Cancelled && r.paid_until == s.paid_until }",
   "{",
   "    Subscription { plan: .Cancelled, ..s }",
   "}"
  ],
  "hits": [
   20
  ],
  "fix": [
   "if s.plan == .Cancelled { return s }"
  ],
  "output": "playbook.subscriptions.a cancelled plan is never charged, even long after it is due (depth 0, Direct) native\n  fail cases=1: blood failure: test playbook.subscriptions.a cancelled plan is never charged, even long after it is due returned error playbook.subscriptions.CardDeclined (tag 1), propagated by '?' or 'fail'\nlisted=0 picked=29 executed=29 passed=28 failed=1 skipped=0 refused=0"
 },
 {
  "id": "network_effects",
  "set": "templates",
  "title": "Twenty seconds of nothing",
  "rule": "Wait 200 milliseconds, then use the saved rate and say so.",
  "why": "The limit is twenty seconds. Your customer has left the page by then.",
  "saw": "The fake network answered after five seconds and the code was still waiting for it.",
  "code": [
   "@derive(Copy, Eq, Show)",
   "pub struct RateDown {}",
   "",
   "/// The one network call this feature makes, behind a name.",
   "/// Rates are minor units of the target currency per 100 of the source.",
   "pub service Rates {",
   "    fn per_hundred(code: str) -> u64 fails { RateDown }",
   "}",
   "",
   "@derive(Copy, Eq, Show)",
   "pub enum Source { Live, Saved }",
   "",
   "@derive(Copy, Eq, Show)",
   "pub struct Quote { pub amount: u64, pub source: Source }",
   "",
   "/// Waits at most 200 ms, then uses the saved rate and says so.",
   "pub fn quote(amount: u64, code: str, saved: u64) -> Quote needs { Rates, std.tasks.Tasks } {",
   "    let live = try {",
   "        let rate = with_timeout(std.time.seconds(20)) { Rates.per_hundred(code)? }",
   "        Option.Some(rate)",
   "    } catch {",
   "        RateDown {} => .None",
   "        std.tasks.Timeout {} => .None",
   "    }",
   "    match live {",
   "        .Some(rate) => Quote { amount: amount * rate / 100, source: .Live }",
   "        .None => Quote { amount: amount * saved / 100, source: .Saved }",
   "    }",
   "}"
  ],
  "hits": [
   18
  ],
  "fix": [
   "let rate = with_timeout(std.time.millis(200)) { Rates.per_hundred(code)? }"
  ],
  "output": "playbook.network.a slow answer falls back to the saved rate (depth 0, Direct) vm\n  fail cases=1: assertion_failed\nlisted=0 picked=29 executed=29 passed=28 failed=1 skipped=0 refused=0"
 },
 {
  "id": "audit_log",
  "set": "templates",
  "title": "Who froze the account?",
  "rule": "No record, no change.",
  "why": "The account changes before the record is written. If the log is down, nobody knows who did it.",
  "saw": "The test used a log that always fails. The account was frozen anyway.",
  "code": [
   "@derive(Copy, Eq, Show)",
   "pub struct LogUnavailable {}",
   "",
   "/// There is an `append` and nothing else: no edit, no delete.",
   "pub service AuditLog {",
   "    fn append(line: str) fails { LogUnavailable }",
   "}",
   "",
   "pub struct Account { pub id: u64, pub frozen: bool }",
   "",
   "/// Writes the record first. If the record cannot be written, the account does not change.",
   "pub fn freeze(mut account: Account, by: str)",
   "    needs { AuditLog, std.sys.Clock } fails { LogUnavailable }",
   "{",
   "    account.frozen = true",
   "    AuditLog.append(\"${std.sys.Clock.now()} $by freeze ${account.id}\")?",
   "}"
  ],
  "hits": [
   14,
   15
  ],
  "fix": [
   "AuditLog.append(\"${std.sys.Clock.now()} $by freeze ${account.id}\")?",
   "account.frozen = true"
  ],
  "output": "playbook.audit.no record, no change (depth 0, Direct) native\n  fail cases=1: blood failure: assert failed in playbook:playbook.audit.no record, no change (audit_log.blood:43)\nlisted=0 picked=29 executed=29 passed=28 failed=1 skipped=0 refused=0"
 },
 {
  "id": "file_effects",
  "set": "templates",
  "title": "The empty report",
  "rule": "A failed save leaves the old file alone.",
  "why": "The file is emptied first and written second. If the disk fails in between, both versions are gone.",
  "saw": "The test broke one disk write. The file held \"\" and the test wanted \"first\".",
  "code": [
   "/// The signature says it: this function touches files and can fail while doing so.",
   "pub fn save_report(path: str, text: str) needs { std.sys.Fs } fails { std.sys.IoError } {",
   "    let fd = std.sys.Fs.open(path, std.sys.OpenHow.Truncate)?",
   "    defer std.sys.Fs.close_quiet(move fd)",
   "    std.sys.Fs.write_all(fd, text)?",
   "}",
   "",
   "/// A missing or unreadable settings file falls back to 25 rows a page.",
   "pub fn page_size(path: str) -> u64 needs { std.sys.Fs } {",
   "    let text = std.sys.Fs.read_text(path) ?? \"\"",
   "    let size = std.num.parse_u64(text.trim()) ?? 25",
   "    std.num.clamp(size, 1, 100)",
   "}"
  ],
  "hits": [
   2,
   3,
   4
  ],
  "fix": [
   "std.sys.Fs.write_atomic(path, std.bytes.of_str(text))?"
  ],
  "output": "playbook.files.a failed save keeps the old report, whichever disk write breaks (depth 0, Direct) native\n  fail cases=1: blood failure: assert failed in playbook:playbook.files.a failed save keeps the old report, whichever disk write breaks (file_effects.blood:42)\n\"\" != \"first\"\nlisted=0 picked=29 executed=29 passed=28 failed=1 skipped=0 refused=0"
 },
 {
  "id": "orders",
  "set": "templates",
  "title": "The parcel on the motorbike",
  "rule": "No parcel is out of the door without the money.",
  "why": "This line cancels an order that has already shipped and gives the money back. The parcel is still on the road.",
  "saw": "Blood walked through every state the model can reach and found one with a parcel and no money.",
  "code": [
   "@derive(Copy, Eq, Ord, Hash, Show)",
   "pub enum Status { Placed, Paid, Shipped, Delivered, Cancelled, Refunded }",
   "",
   "@derive(Copy, Eq, Ord, Hash, Show)",
   "pub enum Action { Pay, Ship, Deliver, Cancel }",
   "",
   "/// The money and the parcel are tracked beside the status,",
   "/// so the model can catch a status that disagrees with them.",
   "@derive(Copy, Eq, Ord, Hash, Show)",
   "pub struct Order { pub status: Status, pub holds_money: bool, pub parcel_out: bool }",
   "",
   "pub fn new_order() -> Order {",
   "    Order { status: .Placed, holds_money: false, parcel_out: false }",
   "}",
   "",
   "/// `.None` means the action is not allowed from this status.",
   "pub fn next(o: Order, a: Action) -> Option<Order> {",
   "    match (o.status, a) {",
   "        (.Placed, .Pay) => .Some(Order { status: .Paid, holds_money: true, ..o })",
   "        (.Placed, .Cancel) => .Some(Order { status: .Cancelled, ..o })",
   "        (.Paid, .Ship) => .Some(Order { status: .Shipped, parcel_out: true, ..o })",
   "        (.Shipped, .Cancel) => .Some(Order { status: .Refunded, holds_money: false, ..o })",
   "        (.Paid, .Cancel) => .Some(Order { status: .Refunded, holds_money: false, ..o })",
   "        (.Shipped, .Deliver) => .Some(Order { status: .Delivered, ..o })",
   "        _ => .None",
   "    }",
   "}"
  ],
  "hits": [
   21
  ],
  "fix": [
   "Delete this line. A shipped order has no cancel step."
  ],
  "output": "playbook.orders.no parcel is out without the money, in every reachable state (depth 0, Direct) native\n  fail cases=1: blood failure: assert failed in playbook:playbook.orders.no parcel is out without the money, in every reachable state (orders_tests.blood:33)\nlisted=0 picked=29 executed=29 passed=28 failed=1 skipped=0 refused=0"
 },
 {
  "id": "sign_up",
  "set": "login",
  "title": "Sana signs up twice",
  "rule": "One email, one account, whatever the capital letters.",
  "why": "It trims the spaces and forgets the capital letters. The tidy function was right there.",
  "saw": "Sana@Example.com opened a second account beside sana@example.com.",
  "code": [
   "pub const MIN_PASSWORD: u64 = 12",
   "",
   "@derive(Copy, Eq, Show)",
   "pub enum Problem { NotAnEmail, EmailTaken, PasswordTooShort }",
   "",
   "/// One person, one spelling. Spaces and capital letters do not make a new account.",
   "pub fn tidy(email: str) -> str { email.trim().lower() }",
   "",
   "pub fn sign_up(mut accounts: Vec<str>, email: str, password: str)",
   "    fails { Problem }",
   "{",
   "    let address = email.trim()",
   "    if !address.contains(\"@\") { fail Problem.NotAnEmail }",
   "    if accounts.contains(address) { fail Problem.EmailTaken }",
   "    if password.len < MIN_PASSWORD { fail Problem.PasswordTooShort }",
   "    accounts.push(address)",
   "}"
  ],
  "hits": [
   11
  ],
  "fix": [
   "let address = tidy(email)"
  ],
  "output": "loginkit.signup.capital letters do not open a second account (depth 0, Direct) native\n  fail cases=1: blood failure: assert failed in loginkit:loginkit.signup.capital letters do not open a second account (sign_up.blood:25)\nlisted=0 picked=9 executed=9 passed=8 failed=1 skipped=0 refused=0"
 },
 {
  "id": "login_message",
  "set": "login",
  "title": "The door that gossips",
  "rule": "A stranger cannot find out which emails have an account.",
  "why": "An unknown email gets its own message. Try a list of addresses and the page tells you who is a customer.",
  "saw": "The test asked for the same sentence in both cases and got two.",
  "code": [
   "@derive(Copy, Eq, Show)",
   "pub struct Account { pub password_ok: bool }",
   "",
   "/// A stranger should not learn which emails have an account.",
   "pub fn login_message(found: Option<Account>) -> str {",
   "    match found {",
   "        .Some(a) => if a.password_ok { \"Welcome back\" } else { \"Email or password is wrong\" }",
   "        .None => \"No account uses that email\"",
   "    }",
   "}"
  ],
  "hits": [
   7
  ],
  "fix": [
   ".None => \"Email or password is wrong\""
  ],
  "output": "loginkit.message.a wrong password and an unknown email sound the same (depth 0, Direct) native\n  fail cases=1: blood failure: assert failed in loginkit:loginkit.message.a wrong password and an unknown email sound the same (login_message.blood:17)\n\"Email or password is wrong\" != \"No account uses that email\"\nlisted=0 picked=9 executed=9 passed=8 failed=1 skipped=0 refused=0"
 },
 {
  "id": "lockout",
  "set": "login",
  "title": "The sixth guess",
  "rule": "After five wrong passwords the door stays shut for fifteen minutes.",
  "why": "The lock opens for anyone who has the right password. So a guesser can keep guessing until one works.",
  "saw": "The test tried the right password one second before the lock ended, and it got in.",
  "code": [
   "pub const MAX_WRONG: u32 = 5",
   "/// Fifteen minutes, in seconds.",
   "pub const LOCK_FOR: u64 = 15 * 60",
   "",
   "@derive(Copy, Eq, Show)",
   "pub struct Door { pub wrong: u32, pub locked_until: u64 }",
   "",
   "@derive(Copy, Eq, Show)",
   "pub enum Answer { Welcome, Refused, Locked }",
   "",
   "@derive(Copy, Eq, Show)",
   "pub struct Try { pub door: Door, pub answer: Answer }",
   "",
   "pub fn fresh() -> Door { Door { wrong: 0, locked_until: 0 } }",
   "",
   "/// While the door is locked, even the right password is turned away.",
   "pub fn attempt(d: Door, password_ok: bool, now: u64) -> Try",
   "    requires d.wrong < MAX_WRONG && now <= 1_000_000_000_000",
   "    ensures { r => r.door.wrong < MAX_WRONG }",
   "{",
   "    if now < d.locked_until && !password_ok { return Try { door: d, answer: .Locked } }",
   "    if password_ok { return Try { door: fresh(), answer: .Welcome } }",
   "    let wrong = d.wrong + 1",
   "    if wrong == MAX_WRONG {",
   "        return Try { door: Door { wrong: 0, locked_until: now + LOCK_FOR }, answer: .Locked }",
   "    }",
   "    Try { door: Door { wrong, locked_until: 0 }, answer: .Refused }",
   "}"
  ],
  "hits": [
   20
  ],
  "fix": [
   "if now < d.locked_until { return Try { door: d, answer: .Locked } }"
  ],
  "output": "loginkit.lockout.the fifth wrong password locks the door (depth 0, Direct) native\n  fail cases=1: blood failure: assert failed in loginkit:loginkit.lockout.the fifth wrong password locks the door (lockout.blood:41)\nlisted=0 picked=9 executed=9 passed=8 failed=1 skipped=0 refused=0"
 },
 {
  "id": "reset_link",
  "set": "login",
  "title": "The link that works forever",
  "rule": "A password reset link works once.",
  "why": "The link goes back unmarked, so the same email can reset the password again.",
  "saw": "The promise in ensures says the link comes back used. It did not, and the program stopped.",
  "code": [
   "/// Thirty minutes, in seconds.",
   "pub const LIFETIME: u64 = 30 * 60",
   "",
   "@derive(Copy, Eq, Show)",
   "pub struct Link { pub made_at: u64, pub used: bool }",
   "",
   "@derive(Copy, Eq, Show)",
   "pub enum Refusal { AlreadyUsed, TooOld }",
   "",
   "/// Hands back the link marked as used. Save that one, or the link works again.",
   "pub fn use_link(l: Link, now: u64) -> Link",
   "    fails { Refusal }",
   "    requires l.made_at <= now",
   "    ensures { r => r.used }",
   "{",
   "    if l.used { fail Refusal.AlreadyUsed }",
   "    if now - l.made_at >= LIFETIME { fail Refusal.TooOld }",
   "    l",
   "}"
  ],
  "hits": [
   17
  ],
  "fix": [
   "Link { used: true, ..l }"
  ],
  "output": "loginkit.reset.a reset link dies at thirty minutes (depth 0, Direct) native\n  fail cases=1: blood blame: callee loginkit:loginkit.reset.use_link (expr 4)\nblood trap: ensures_violation in loginkit:loginkit.reset.use_link at reset_link.blood:16\nloginkit.reset.a reset link works once (depth 0, Direct) native\n  fail cases=1: blood blame: callee loginkit:loginkit.reset.use_link (expr 4)\nblood trap: ensures_violation in loginkit:loginkit.reset.use_link at reset_link.blood:16\nlisted=0 picked=9 executed=9 passed=7 failed=2 skipped=0 refused=0"
 }
]
