{
const $ = (id) => document.getElementById(id)
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const WORDS = /(\/\/\/.*$)|("(?:[^"\\]|\\.)*")|\b(pub|fn|struct|enum|type|const|service|let|if|else|for|in|match|return|fail|fails|needs|requires|ensures|mut|move|defer|try|catch|where)\b/g
const paint = (line) => {
  let out = '', at = 0
  for (const m of line.matchAll(WORDS)) {
    out += esc(line.slice(at, m.index)) + `<span class="${m[1] ? 'c' : m[2] ? 's' : 'k'}">${esc(m[0])}</span>`
    at = m.index + m[0].length
  }
  return out + esc(line.slice(at))
}

// Progress: { levelId: { points, done, ran, wrong: [line] } }, kept in this browser only.
const KEY = 'catch-the-bug-1'
let saved = {}
try { saved = JSON.parse(localStorage.getItem(KEY)) || {} } catch {}
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(saved)) } catch {} }
const stateOf = (l) => saved[l.id] ??= { points: 0, done: false, ran: false, wrong: [] }
let now = Math.max(0, LEVELS.findIndex((l) => !saved[l.id]?.done))

const draw = () => {
  const l = LEVELS[now], s = stateOf(l), last = LEVELS.every((x) => saved[x.id]?.done)
  $('tray').innerHTML = LEVELS.map((x, i) => `<button data-i="${i}" class="${saved[x.id]?.points ? 'won' : ''}" aria-current="${i === now}" aria-label="Level ${i + 1}, ${esc(x.title)}${saved[x.id]?.done ? ', finished' : ''}"><svg viewBox="0 0 200 200" aria-hidden="true"><use href="#bug"/></svg>${i + 1}</button>`).join('')
  $('rule').textContent = l.rule
  $('sub').textContent = `Level ${now + 1} of ${LEVELS.length}: ${l.title}`
  $('code').firstElementChild.innerHTML = l.code.map((line, i) => `<button data-i="${i}" data-n="${i + 1}" class="${s.done && l.hits.includes(i) ? 'hit' : s.wrong.includes(i) ? 'no' : ''}">${paint(line) || ' '}</button>`).join('')
  $('vt').textContent = s.done ? (s.points ? `Caught it. ${s.points} ${s.points === 1 ? 'point' : 'points'}` : 'Here it is') : s.wrong.length ? 'Not that line' : 'One line breaks the rule'
  $('vp').textContent = s.done ? l.why : s.wrong.length ? (s.ran ? 'Read the test result again and follow the numbers.' : 'Try another line, or run the test for a clue.') : 'Tap it in the code. Stuck? Run the test for a clue.'
  $('run').hidden = s.done || s.ran
  $('show').hidden = s.done
  $('next').hidden = !s.done || last
  $('fixbox').hidden = !s.done
  $('fix').textContent = l.fix.join('\n')
  $('outbox').hidden = !(s.ran || s.done)
  $('saw').textContent = l.saw
  $('out').textContent = l.output
  const total = LEVELS.reduce((n, x) => n + (saved[x.id]?.points || 0), 0), caught = LEVELS.filter((x) => saved[x.id]?.points).length
  $('score').textContent = `${caught} of ${LEVELS.length} caught, ${total} points`
}
const finish = (l, points) => { Object.assign(stateOf(l), { done: true, points }); keep(); draw() }

$('tray').onclick = (e) => { const b = e.target.closest('button'); if (b) { now = +b.dataset.i; draw(); $('tray').children[now].focus({ preventScroll: true }) } }
$('code').onclick = (e) => {
  const b = e.target.closest('button'), l = LEVELS[now], s = stateOf(l)
  if (!b || s.done) return
  const i = +b.dataset.i
  if (l.hits.includes(i)) finish(l, s.wrong.length ? 1 : s.ran ? 2 : 3)
  else if (l.code[i].trim() && !s.wrong.includes(i)) { s.wrong.push(i); keep(); draw() }
  $('code').firstElementChild.children[i].focus({ preventScroll: true })
}
$('run').onclick = () => { stateOf(LEVELS[now]).ran = true; keep(); draw() }
$('show').onclick = () => finish(LEVELS[now], 0)
$('next').onclick = () => {
  for (let k = 1; k <= LEVELS.length; k++) { const i = (now + k) % LEVELS.length; if (!saved[LEVELS[i].id]?.done) { now = i; break } }
  draw(); $('rule').scrollIntoView({ block: 'start' })
}
$('share').onclick = async () => {
  const caught = LEVELS.filter((x) => saved[x.id]?.points).length
  const text = `I caught ${caught} of ${LEVELS.length} bugs in Blood, the new programming language. https://umeramin-durrani.github.io/blood-playbook/play/`
  try { await navigator.clipboard.writeText(text); $('share').textContent = 'Copied' } catch { $('share').textContent = 'Copy is blocked here' }
  setTimeout(() => { $('share').textContent = 'Copy my score' }, 1800)
}
draw()

// The login demo. Every decision below comes from the Blood rules in login/, compiled to WebAssembly.
const load = async (text) => {
  const bytes = Uint8Array.from(atob(text), (c) => c.charCodeAt(0))
  const { instance: { exports: e } } = await WebAssembly.instantiate(bytes)
  e.__wasm_call_ctors?.()
  return e
}
const put = (e, text) => {
  const b = new TextEncoder().encode(text), at = e.blood_alloc(b.length + 1, 16) >>> 0
  new Uint8Array(e.memory.buffer).set(b, at)
  return [at, b.length]
}
const free = (e, [at, n]) => e.blood_free(at, n + 1)
const says = (e, exists, ok) => {
  const at = e.blood_alloc(128, 16) >>> 0, n = Number(e.login_says(exists, ok, at, 128))
  const text = new TextDecoder().decode(new Uint8Array(e.memory.buffer, at, Math.min(n, 128)))
  e.blood_free(at, 128)
  return text
}
const PASSWORD = 'chai and samosa', START = 9 * 3600
let e = null, broken = false, clock, accounts, doors, link
const say = (id, text, kind = '') => { $(id).textContent = text; $(id).className = kind }
const time = (s) => `${String(Math.floor(s / 3600) % 24).padStart(2, '0')}:${String(Math.floor(s / 60) % 60).padStart(2, '0')}`
const show = () => {
  $('ck').textContent = time(clock)
  $('sl').textContent = `Accounts: ${accounts.map((a) => a.email).join(', ')}`
  const age = Math.floor((clock - link.made) / 60)
  $('rl').textContent = `Sent ${age ? `${age} ${age === 1 ? 'minute' : 'minutes'} ago` : 'just now'}. A link lives for thirty minutes.`
}
const reset = () => {
  clock = START; accounts = [{ email: 'sana@example.com', password: PASSWORD }]; doors = {}; link = { made: START, used: false }
  say('so', 'Sana already has an account. Try to open a second one.')
  say('lo', 'Guess wrong five times. Then try the real one.')
  say('ro', 'Open it twice, or wait too long.')
  show()
}
const choose = async (bad) => {
  $('good').setAttribute('aria-pressed', !bad); $('bad').setAttribute('aria-pressed', bad)
  broken = bad; e = null; reset()
  const loaded = await load(bad ? BROKEN : RULES)
  if (broken === bad) e = loaded
}
// If a rule traps, its memory can no longer be trusted, so the module is loaded again.
const ask = (id, work) => {
  if (!e) return say(id, 'The rules are still loading. Try again.')
  try { work() } catch { say(id, 'The program stopped itself. Its own promise, ensures, was broken.', 'bad'); const bad = broken; e = null; load(bad ? BROKEN : RULES).then((x) => { if (broken === bad) e = x }) }
  show()
}
$('fs').onsubmit = (ev) => {
  ev.preventDefault()
  ask('so', () => {
    const email = $('se').value, password = $('sp').value
    const parts = [accounts.map((a) => a.email).join('\n'), email, password].map((t) => put(e, t))
    const code = e.sign_up_check(...parts.flat()); parts.forEach((p) => free(e, p))
    if (code === 0) { accounts.push({ email: broken ? email.trim() : email.trim().toLowerCase(), password }); say('so', 'Account created.', 'ok') }
    else say('so', ['', 'That is not an email address.', 'That email already has an account.', 'Use at least 12 characters.', 'That text could not be read.'][code], 'bad')
  })
}
$('fl').onsubmit = (ev) => {
  ev.preventDefault()
  ask('lo', () => {
    const typed = $('le').value.trim(), key = typed.toLowerCase()
    const a = accounts.find((x) => x.email === typed) || accounts.find((x) => x.email.toLowerCase() === key), ok = !!a && a.password === $('lp').value
    // An unknown email is counted like a known one, so the lock gives nothing away either.
    const d = doors[key] ??= { wrong: 0, until: 0n }
    const r = e.login_attempt(d.wrong, d.until, ok, BigInt(clock))
    d.wrong = Number((r >> 40n) & 255n); d.until = r & ((1n << 40n) - 1n)
    const code = Number(r >> 48n)
    if (code === 2) say('lo', `Too many tries. Locked until ${time(Number(d.until))}.`, 'bad')
    else say('lo', says(e, !!a, ok) + (code ? `. Wrong tries: ${d.wrong} of 5.` : '.'), code ? 'bad' : 'ok')
  })
}
$('ru').onclick = () => ask('ro', () => {
  const code = e.reset_use(BigInt(link.made), link.used, BigInt(clock))
  if (code === 0) { link.used = true; say('ro', 'It works. Sana can choose a new password.', 'ok') }
  else say('ro', code === 1 ? 'This link was already used.' : 'This link is too old.', 'bad')
})
$('rn').onclick = () => { link = { made: clock, used: false }; say('ro', 'A new link is in the inbox.'); show() }
$('t1').onclick = () => { clock += 60; show() }
$('t15').onclick = () => { clock += 900; show() }
$('t0').onclick = reset
$('good').onclick = () => choose(false)
$('bad').onclick = () => choose(true)
choose(false)
}
