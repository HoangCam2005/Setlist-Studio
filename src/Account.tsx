import { useState, useEffect } from "react";
import { Modal } from "./Dialogs";
import { UserRound, CloudUpload, CloudDownload } from "lucide-react";
type User = { login: string; name: string; plan: number[]; likes: number[] };
async function request(route: string, data?: object): Promise<User | null> {
  const res = await fetch("./api/" + route, {
    method: !data ? "GET" : route === "me" ? "PUT" : "POST",
    headers: { "Content-Type": "application/json", "X-Setlist": "1" },
    body: JSON.stringify(data),
  });
  if (!res.ok)
    throw Error(
      res.status === 409
        ? "Tên đăng nhập đã được dùng."
        : res.status === 429
          ? "Thử lại sau một phút."
          : res.status === 401
            ? "Kiểm tra thông tin đăng nhập hoặc đăng nhập lại."
            : "Không thể lưu. Kiểm tra dữ liệu và máy chủ.",
    );
  return res.json();
}
export function Account({
  plan,
  likes,
  restore,
}: {
  plan: number[];
  likes: number[];
  restore: (p: number[], l: number[]) => void;
}) {
  const [user, set] = useState<User | null>(null),
    [online, available] = useState(true),
    [opened, show] = useState(false),
    [register, signUp] = useState(false),
    [msg, notify] = useState(""),
    [busy, wait] = useState(false);
  useEffect(() => {
    request("me")
      .then(set)
      .catch(() => available(false));
  }, []);
  async function run(path: string, data: object) {
    wait(true);
    notify("");
    try {
      const u = await request(path, data);
      set(u);
      signUp(false);
      notify(
        path === "me"
          ? "Đã lưu tên, lịch và yêu thích."
          : path === "logout"
            ? "Đã đăng xuất. Lịch trên trình duyệt vẫn còn."
            : "Đã đăng nhập.",
      );
    } catch (e) {
      notify((e as Error).message);
    } finally {
      wait(false);
    }
  }
  return (
    <>
      <button
        className="account"
        onClick={() => {
          show(true);
          notify("");
        }}
      >
        <UserRound />
        {user?.name || (online ? "Đăng nhập" : "Khách")}
      </button>
      {opened && (
        <Modal close={() => show(false)}>
          <h2 id="modal-title">
            {user
              ? "Tài khoản của tôi"
              : !online
                ? "Chế độ khách"
                : register
                  ? "Tạo tài khoản"
                  : "Đăng nhập"}
          </h2>
          {!online ? (
            <p>
              Bản tĩnh lưu lịch trên trình duyệt. Chạy bằng Chay-Windows.cmd để
              dùng tài khoản SQLite.
            </p>
          ) : user ? (
            <form
              className="auth"
              key={user.login}
              onSubmit={(e) => {
                e.preventDefault();
                if (
                  confirm(
                    "Ghi đè lịch và yêu thích trong tài khoản bằng dữ liệu trên máy này?",
                  )
                )
                  run("me", {
                    login: user.login,
                    name: new FormData(e.currentTarget).get("name"),
                    plan,
                    likes,
                  });
              }}
            >
              Tên hiển thị
              <input
                aria-label="Tên hiển thị"
                required
                maxLength={32}
                defaultValue={user.name}
                name="name"
              />
              <p>
                Máy này · {plan.length} suất · {likes.length} yêu thích
                <br />@{user.login} · {user.plan.length} suất ·{" "}
                {user.likes.length} yêu thích
              </p>
              <button disabled={busy} className="accent">
                <CloudUpload />
                Lưu vào tài khoản
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  if (
                    confirm(
                      "Thay lịch và yêu thích trên máy bằng bản trong tài khoản?",
                    )
                  ) {
                    restore(user.plan, user.likes);
                    show(false);
                  }
                }}
              >
                <CloudDownload />
                Khôi phục từ tài khoản
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => run("logout", {})}
              >
                Đăng xuất
              </button>
            </form>
          ) : (
            <form
              className="auth"
              onSubmit={(e) => {
                e.preventDefault();
                run(
                  register ? "register" : "login",
                  Object.fromEntries(new FormData(e.currentTarget)),
                );
              }}
            >
              Tên đăng nhập
              <input
                required
                autoComplete="username"
                name="login"
                placeholder="3–24 ký tự a-z, 0-9 hoặc _"
                pattern="[a-z0-9_]{3,24}"
              />
              Mật khẩu
              <input
                required
                type="password"
                autoComplete={register ? "new-password" : "current-password"}
                minLength={8}
                maxLength={128}
                name="password"
                placeholder="Ít nhất 8 ký tự"
              />
              <button disabled={busy} className="accent">
                {register ? "Tạo tài khoản" : "Đăng nhập"}
              </button>
              <button
                disabled={busy}
                type="button"
                onClick={() => {
                  signUp(!register);
                  notify("");
                }}
              >
                {register ? "Quay lại đăng nhập" : "Tạo tài khoản mới"}
              </button>
              <span>
                Tài khoản demo trên máy này. Hãy dùng mật khẩu riêng cho demo.
              </span>
            </form>
          )}
          <p role="status">{msg}</p>
        </Modal>
      )}
    </>
  );
}
