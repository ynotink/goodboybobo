// Motion / audio event hooks (Option C phase-2 contract, Jan 2 2027). Screens and gameplay report what really happened;
// ChatGPT's later motion and sound packages subscribe here. Nothing is animated or played by this module itself.
//
// Events (name -> detail):
//   home.show / home.idle / home.hide / home.play
//   map.show / map.chapter {chapter} / map.weather {weather} / map.play {level}
//   toybox.select {chapter, toy, unlocked} / toybox.chapter {chapter}
//   nav.tap {tab} / button.tap {label}
//   shop.purchase {id, ok} / shop.booster {booster} / friends.invite
//   gift.open {day, ready} / gift.claim {day, bones, booster}
//   level.ready {level, moves, goals} / level.start {level}
//   board.match {count, combo} / board.cascade {depth} / board.special {kind} / board.booster {booster}
//   level.goal {left} / level.lowMoves {moves} / level.pause / level.resume
//   level.win {level, stars, bones} / level.fail {level} / level.retry {level}
//
// Each listener runs in a try block so a broken add-on can never break play. `reducedMotion` mirrors the
// phone setting for motion packages; `recent()` keeps the last 50 events for testing.
const subs = new Map(), log = [];
export function on(name, fn) { if (!subs.has(name)) subs.set(name, new Set()); subs.get(name).add(fn); return () => subs.get(name).delete(fn); }
export function emit(name, detail = {}) {
  log.push({ name, detail, t: Math.round(performance.now()) }); if (log.length > 50) log.shift();
  for (const key of [name, '*']) { const s = subs.get(key); if (s) for (const fn of [...s]) { try { fn(detail, name); } catch (e) {} } }
}
export const recent = () => log.slice();
export const reducedMotion = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
window.GBB_EVENTS = { on, emit, recent, reducedMotion };
