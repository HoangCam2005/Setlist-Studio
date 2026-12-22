import { api } from "./api.mjs";
import { test } from "node:test";
import assert from "node:assert/strict";
test("Tài khoản, xác thực, kiểm tra dữ liệu, lưu và khôi phục SQLite", async (t) => {
  const server = api(":memory:").listen(0, "127.0.0.1");
  t.after(() => server.close());
  await new Promise((r) => server.once("listening", r));
  let cookie = "";
  async function request(route, body) {
    const r = await fetch(
      "http://127.0.0.1:" + server.address().port + "/" + route,
      {
        method: !body ? "GET" : route === "me" ? "PUT" : "POST",
        headers: {
          cookie,
          "Content-Type": "application/json",
          "x-setlist": "1",
        },
        body: JSON.stringify(body),
      },
    );
    cookie = r.headers.get("set-cookie")?.split(";")[0] ?? cookie;
    return r;
  }
  const cred = { login: "demo", password: "test-demo-1" };
  const profile = { login: "demo", name: "Demo", likes: [1], plan: [1, 3] };
  assert.equal((await request("me", profile)).status, 401);
  assert.equal((await request("register", cred)).status, 200);
  assert.equal((await request("register", cred)).status, 409);
  assert.equal((await request("me", { ...profile, plan: [1, 6] })).status, 400);
  assert.equal((await request("me", { ...profile, plan: [1000] })).status, 400);
  assert.deepEqual(await (await request("me", profile)).json(), profile);
  await request("logout", {});
  assert.equal(await (await request("me")).json(), null);
  assert.equal(
    (await request("login", { ...cred, password: "wrongpass" })).status,
    401,
  );
  assert.deepEqual(await (await request("login", cred)).json(), profile);
});
