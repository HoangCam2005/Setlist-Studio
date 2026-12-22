import express from "express";
import { DatabaseSync } from "node:sqlite";
import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { readFileSync, mkdirSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { clashes } from "./src/planner.ts";
const derive = promisify(scrypt);
const rows = JSON.parse(
  readFileSync(new URL("./public/shows.json", import.meta.url)),
);
const valid = (a) =>
  Array.isArray(a) &&
  a.length <= rows.length &&
  new Set(a).size === a.length &&
  a.every((id) => rows.some((s) => s.id === id));
export function api(path) {
  if (!path) {
    const folder = join(homedir(), ".setlist-studio");
    mkdirSync(folder, { recursive: true });
    path = join(folder, "festival.sqlite");
  }
  const db = new DatabaseSync(path);
  db.exec(
    "CREATE TABLE IF NOT EXISTS users(login TEXT PRIMARY KEY, name TEXT, salt TEXT, hash BLOB, plan TEXT, likes TEXT)",
  );
  const sessions = new Map(),
    attempts = new Map(),
    app = express();
  app.disable("x-powered-by");
  app.use((req, res, next) => {
    res.set("Cache-Control", "no-store");
    if (
      req.method !== "GET" &&
      (!req.is("application/json") ||
        req.headers["x-setlist"] !== "1" ||
        (req.headers.origin &&
          new URL(req.headers.origin).host !== req.headers.host))
    )
      return res.sendStatus(403);
    const token = req.headers.cookie?.match(
      /(?:^|; *)setlist=([a-f0-9]+)/,
    )?.[1];
    const session = sessions.get(token);
    if (session && session.until > Date.now()) res.locals.login = session.login;
    res.locals.token = token;
    next();
  });
  app.use(express.json({ limit: "8kb" }));
  function profile(req, res) {
    const u = db
      .prepare("SELECT login,name,plan,likes FROM users WHERE login=?")
      .get(res.locals.login || "");
    res.json(
      u ? { ...u, plan: JSON.parse(u.plan), likes: JSON.parse(u.likes) } : null,
    );
  }
  app.get("/me", profile);
  app.post(["/register", "/login"], async (req, res) => {
    const { login, password } = req.body || {};
    if (
      typeof login !== "string" ||
      !/^[a-z0-9_]{3,24}$/.test(login) ||
      typeof password !== "string" ||
      password.length < 8 ||
      password.length > 128
    )
      return res.sendStatus(400);
    const k = req.socket.remoteAddress,
      now = Date.now();
    const recent = (attempts.get(k) || []).filter((t) => now - t < 60000);
    if (recent.length >= 15) return res.sendStatus(429);
    attempts.set(k, [...recent, now]);
    const u = db
      .prepare("SELECT salt,hash FROM users WHERE login=?")
      .get(login);
    const salt = u?.salt || randomBytes(16).toString("hex");
    const hash = await derive(password, salt, 64);
    if (req.path === "/register") {
      if (
        !db
          .prepare("INSERT OR IGNORE INTO users VALUES(?,?,?,?,'[]','[]')")
          .run(login, login, salt, hash).changes
      )
        return res.sendStatus(409);
    } else if (!u || !timingSafeEqual(hash, u.hash)) return res.sendStatus(401);
    for (const [key, s] of sessions) if (s.until < now) sessions.delete(key);
    sessions.delete(res.locals.token);
    const token = randomBytes(32).toString("hex");
    sessions.set(token, { login, until: now + 86400000 });
    res.locals.login = login;
    res.cookie("setlist", token, {
      httpOnly: true,
      sameSite: "strict",
      path: "/api",
    });
    profile(req, res);
  });
  app.post("/logout", (req, res) => {
    sessions.delete(res.locals.token);
    res.clearCookie("setlist", { path: "/api" });
    res.json(null);
  });
  app.put("/me", (req, res) => {
    const { name, plan, likes, login } = req.body || {};
    if (!res.locals.login || login !== res.locals.login)
      return res.sendStatus(401);
    if (
      typeof name !== "string" ||
      !name.trim() ||
      name.length > 32 ||
      !valid(plan) ||
      !valid(likes)
    )
      return res.sendStatus(400);
    const chosen = rows.filter((s) => plan.includes(s.id));
    if (chosen.some((s) => chosen.some((t) => clashes(s, t))))
      return res.sendStatus(400);
    db.prepare("UPDATE users SET name=?,plan=?,likes=? WHERE login=?").run(
      name.trim(),
      JSON.stringify(plan),
      JSON.stringify(likes),
      login,
    );
    profile(req, res);
  });
  return app;
}
