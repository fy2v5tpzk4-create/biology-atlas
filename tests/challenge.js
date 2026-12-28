import { test } from "node:test";
import assert from "node:assert/strict";
import { cards, round, question, grade } from "../src/challengeDeck.js";
import { assessment } from "../src/challenge.js";
import { experiments } from "../src/learnModels.js";
import { referee, serve } from "../server/race.js";

test("100 distinct bilingual clues and keys, one key per four choices", () => {
  assert.equal(cards.length, 100);
  for (let j = 0; j < 4; j++)
    assert.equal(new Set(cards.map((c) => c[j])).size, 100);
  cards.forEach((c, i) => {
    assert.equal(c.length, 4);
    assert.ok(c.every(Boolean));
    const q = question("test", i);
    assert.equal(new Set(q.choices).size, 4);
    assert.ok(q.choices.includes(i));
  });
  assert.deepEqual(round("today"), round("today"));
  assert.notDeepEqual(round("today"), round("tomorrow"));
  assert.equal(new Set(round("today").map((q) => q.i)).size, 10);
});
test("45 practical designs, exactly one pair varies x alone", () => {
  assert.equal(experiments.length, 45);
  for (const e of experiments) {
    const a = assessment(e);
    assert.equal(
      a.runs.filter(([x, z]) => x !== e.x.initial && z === e.z.initial).length,
      1,
    );
    for (const [x, z] of a.runs) assert.ok(Number.isFinite(e.predict(x, z)));
    assert.equal(
      a.direction,
      Math.sign(e.predict(...a.runs[1]) - e.predict(...a.runs[0])),
    );
  }
});
test("private multiplayer, server time, authentication, replay and deadlines", () => {
  let time = 0;
  const game = referee(() => time);
  const host = game({ op: "create" });
  const guest = game({ op: "join", room: host.room });
  assert.equal(host.seed, null);
  assert.throws(() => game({ ...guest, op: "start" }));
  assert.throws(() => game({ ...host, key: "bad" }));
  game({ ...host, op: "start" });
  assert.throws(() => game({ op: "join", room: host.room }));
  const pick = { ...host, op: "answer", index: 0, choice: 1 };
  assert.throws(() => game(pick));
  time = 5000;
  const { seed } = game({ ...guest, op: "poll" });
  assert.throws(() => game(pick));
  const questions = round(seed);
  questions.forEach(({ i, choices }, index) => {
    time += 500;
    const action = { ...pick, index, choice: choices.indexOf(i), score: -1 };
    const res = game(action);
    assert.equal(res.players[0].accuracy, undefined);
    assert.throws(() => game(action));
  });
  time = 125001;
  assert.throws(() => game({ ...pick, key: guest.key }));
  const {
    players: [a, b],
  } = game({ ...guest, op: "poll" });
  assert.equal(a.accuracy, 100);
  assert.equal(a.seconds, 5);
  assert.equal(a.score, 100115);
  assert.equal(b.accuracy, 0);
  assert.equal(grade(seed, a.log, 5).score, a.score);
  time = 3600000;
  assert.throws(() => game({ ...host, op: "poll" }));
});
test("real loopback HTTP server creates room and rejects malformed inputs", async () => {
  const srv = serve("*");
  await new Promise((r) => srv.listen(0, "127.0.0.1", r));
  try {
    const url = "http://127.0.0.1:" + srv.address().port + "/race";
    const post = (body) => fetch(url, { method: "POST", body });
    assert.equal((await post("bad")).status, 400);
    assert.equal((await post("x".repeat(2049))).status, 400);
    const room = await (await post('{"op":"create"}')).json();
    assert.ok(room.room && room.key);
  } finally {
    srv.close();
  }
});

import {
  assays,
  suspects,
  probe,
  evidence,
  identify,
  mysteryLab,
} from "../src/challengeNutrients.js";
test("Six blinded samples give the expected four-test fingerprint, independent of order", () => {
  const expected = {
    water: "0000",
    starch: "1000",
    dextrose: "0100",
    albumin: "0010",
    oil: "0001",
    milk: "0111",
  };
  assert.deepEqual(assays, ["iodine", "benedict", "biuret", "sudan"]);
  for (const sample of suspects) {
    const { observations, matches } = evidence(sample, assays);
    assert.deepEqual(matches, [sample]);
    assert.equal(
      observations.map((o) => (o.observed === o.positive ? "1" : "0")).join(""),
      expected[sample],
    );
    for (const o of observations) {
      assert.notEqual(o.blank, o.positive);
      assert.ok([o.positive, o.blank].includes(o.observed));
    }
    assert.equal(identify(sample, [...assays].reverse(), sample).score, 100);
  }
  assert.equal(identify("milk", ["biuret"], "milk").score, 70);
  assert.equal(identify("milk", ["biuret", "benedict"], "albumin").score, 30);
  assert.throws(() => identify("milk", [], "water"));
  assert.throws(() => probe("water", "acid"));
});
test("Detective keeps answers hidden, avoids duplicate scores and saves observations", () => {
  const state = { unknown: { sample: "milk", tests: [], guess: null } };
  const records = [];
  const mode = mysteryLab(
    state,
    (_, en) => en,
    (a, b) => a + b,
    (...args) => records.push(args),
  );
  assert.ok(!mode.panel().includes("X = Milk"));
  mode.click("guess-milk");
  assert.equal(records.length, 0);
  for (const a of [
    "test-biuret",
    "test-biuret",
    "test-benedict",
    "guess-milk",
    "guess-oil",
  ])
    mode.click(a);
  assert.equal(records.length, 1);
  assert.equal(records[0][1], 100);
  assert.equal(records[0][3].observations.length, 2);
  assert.ok(mode.panel().includes("X = Milk"));
  mode.click("another");
  assert.notEqual(state.unknown.sample, "milk");
});

test("configured classroom origin is enforced before handling requests", async () => {
  const origin = "https://atlas.test";
  const srv = serve(origin);
  await new Promise((resolve) => srv.listen(0, "127.0.0.1", resolve));
  try {
    const post = (headers, extra = "") =>
      fetch("http://127.0.0.1:" + srv.address().port + "/race", {
        method: "POST",
        headers,
        body: JSON.stringify({ op: "create", extra }),
      });
    assert.equal((await post({})).status, 403);
    assert.equal(
      (await post({ origin: "https://elsewhere.test" })).status,
      403,
    );
    assert.equal((await post({ origin }, "字".repeat(700))).status, 400);
    const response = await post({ origin });
    assert.equal(response.status, 200);
    assert.equal(response.headers.get("access-control-allow-origin"), origin);
  } finally {
    srv.close();
  }
});
