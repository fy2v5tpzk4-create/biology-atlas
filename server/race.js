import { randomBytes } from "node:crypto";
import { createServer } from "node:http";
import { pathToFileURL } from "node:url";
import { grade } from "../src/challengeDeck.js";
const token = () => randomBytes(18).toString("base64url");
export function referee(now = Date.now) {
  const rooms = new Map();
  const expire = (time = now()) => {
    for (const [id, r] of rooms)
      if (time - r.created >= 3600000) rooms.delete(id);
  };
  const game = ({ op, room, key, index, choice }) => {
    const time = now();
    expire(time);
    const check = (x) => {
      if (!x) throw Error("Invalid request");
    };
    if (op === "create") {
      check(rooms.size < 500);
      room = token();
      rooms.set(room, {
        created: time,
        start: null,
        seed: token(),
        players: new Map(),
      });
    }
    const r = rooms.get(room);
    check(r);
    if (["create", "join"].includes(op)) {
      check(!r.start && r.players.size < 50);
      key = token();
      r.players.set(key, { n: r.players.size + 1, log: [] });
    }
    const p = r.players.get(key);
    check(p);
    if (op === "start") {
      check(p.n === 1 && !r.start);
      r.start = time + 5000;
    }
    const elapsed = r.start === null ? null : time - r.start;
    if (op === "answer") {
      check(
        Number.isInteger(choice) &&
          choice >= 0 &&
          choice < 4 &&
          index === p.log.length &&
          index < 10 &&
          elapsed !== null &&
          elapsed <= 120000 &&
          elapsed - (p.log.at(-1)?.at ?? 0) >= 180,
      );
      p.log.push({ choice, at: elapsed });
    }
    const over =
      elapsed !== null &&
      (elapsed >= 120000 ||
        [...r.players.values()].every((a) => a.log.length === 10));
    return {
      key,
      room,
      n: p.n,
      elapsed,
      seed: elapsed !== null && elapsed >= 0 ? r.seed : null,
      over,
      players: [...r.players.values()].map(({ n, log }) => ({
        n,
        count: log.length,
        ...(over
          ? {
              log,
              ...grade(r.seed, log, log.length === 10 ? log[9].at / 1000 : 120),
            }
          : {}),
      })),
    };
  };
  return Object.assign(game, { expire });
}
export function serve(origin = process.env.ALLOW_ORIGIN || "*") {
  const game = referee();
  const server = createServer(async (req, res) => {
    res.setHeader("Content-Type", "application/json");
    res.setHeader("Cache-Control", "no-store");
    if (origin !== "*" && req.headers.origin !== origin) {
      res.writeHead(403);
      return res.end("{}");
    }
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Access-Control-Allow-Headers", "content-type");
    res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
    if (req.method === "OPTIONS") return res.end();
    try {
      if (req.method !== "POST" || req.url !== "/race") throw Error();
      let bytes = 0;
      const chunks = [];
      for await (const buf of req) {
        bytes += buf.length;
        if (bytes > 2048) throw Error();
        chunks.push(buf);
      }
      res.end(
        JSON.stringify(
          game(JSON.parse(Buffer.concat(chunks).toString("utf8"))),
        ),
      );
    } catch {
      res.writeHead(400);
      res.end("{}");
    }
  });
  const timer = setInterval(game.expire, 60000).unref();
  server.once("close", () => clearInterval(timer));
  return server;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  serve().listen(Number(process.env.PORT || 8787), "127.0.0.1");
