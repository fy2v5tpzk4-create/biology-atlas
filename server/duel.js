import { serve } from "./race.js";
import { round, grade } from "../src/challengeDeck.js";
import assert from "node:assert/strict";
import { setTimeout as delay } from "node:timers/promises";
const srv = serve();
await new Promise((resolve) => srv.listen(0, "127.0.0.1", resolve));
try {
  const api = async (op, auth = {}, body = {}) => {
    const r = await fetch("http://127.0.0.1:" + srv.address().port + "/race", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ op, room: auth.room, key: auth.key, ...body }),
    });
    assert.equal(r.status, 200, op);
    return r.json();
  };
  const host = await api("create"),
    other = await api("join", { room: host.room });
  assert.notEqual(host.key, other.key);
  await api("start", host);
  await delay(5300);
  const players = [host, other];
  const [a, b] = await Promise.all(players.map((auth) => api("poll", auth)));
  assert.ok(a.seed);
  assert.equal(a.seed, b.seed);
  const deck = round(a.seed);
  for (let index = 0; index < deck.length; index++) {
    const { choices, i } = deck[index];
    await delay(220);
    await Promise.all(
      players.map((auth, n) =>
        api("answer", auth, { index, choice: (choices.indexOf(i) + n) % 4 }),
      ),
    );
  }
  const final = await api("poll", other);
  assert.ok(final.over);
  assert.deepEqual(
    final.players.map((x) => x.accuracy),
    [100, 0],
  );
  for (const p of final.players)
    assert.equal(grade(a.seed, p.log, p.seconds).score, p.score);
  console.log(
    "HTTP private room, two clients, shared seed, 20 submissions, verified replay and scores",
  );
} finally {
  srv.close();
}
