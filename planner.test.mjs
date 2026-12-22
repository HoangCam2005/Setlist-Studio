import { test } from "node:test";
import assert from "node:assert/strict";
import {
  normalize,
  clashes,
  replaceConflicts,
  calendar,
} from "./src/planner.ts";
const a = { id: 1, artist: "A", day: 0, start: 960, end: 1015, stage: "Solar" };
const b = { ...a, id: 2, start: 1015, end: 1075 };
const c = { ...a, id: 3, start: 995, end: 1055 };
test("Gõ tiếng Việt không dấu", () =>
  assert.equal(normalize("Đêm Sóng"), "dem song"));
test("Hai suất liền kề", () => assert.equal(clashes(a, b), false));
test("Cùng giờ khác ngày", () =>
  assert.equal(clashes(a, { ...c, day: 1 }), false));
test("Trùng một phần", () => assert.ok(clashes(a, c)));
test("Đổi một lần hai suất trùng", () =>
  assert.deepEqual(replaceConflicts([a, b], c), [c]));
test("Không lưu lặp", () => assert.deepEqual(replaceConflicts([a], a), [a]));
test("Tệp lịch chuyển giờ Việt Nam sang UTC", () =>
  assert.match(calendar([a]), /DTSTART:20270116T090000Z/));
import { recommend } from "./src/planner.ts";
test("Chọn được hai suất nối tiếp thay cho một suất chen giữa", () =>
  assert.deepEqual(recommend([c, a, b], [], []), [a, b]));
test("Ưu tiên nghệ sĩ yêu thích", () =>
  assert.deepEqual(recommend([a, b, c], [3], []), [c]));
test("Giữ lịch đã chốt", () =>
  assert.deepEqual(recommend([a, b, c], [3], [a]), [a, b]));
test("Gợi ý được hai ngày khác nhau", () =>
  assert.equal(recommend([a, { ...c, day: 1 }], [], []).length, 2));

import { validShows, filterShows } from "./src/planner.ts";
import { readFileSync, existsSync } from "node:fs";
const rows = JSON.parse(readFileSync("public/shows.json", "utf8"));
test("Dữ liệu lịch và các tệp ảnh đều dùng được", () => {
  assert.ok(validShows(rows));
  assert.ok(rows.every((s) => existsSync("public/art/" + s.art + ".jpg")));
});
test("Phát hiện ID trùng và giờ kết thúc sai", () => {
  assert.ok(!validShows([rows[0], rows[0]]));
  assert.ok(!validShows([{ ...rows[0], end: 0 }]));
});
test("Lọc kết hợp ngày, sân khấu, thể loại và tên", () => {
  assert.deepEqual(filterShows(rows, 0, "R&B", "Solar", "ha lam"), [rows[2]]);
  assert.equal(filterShows(rows, 0, "R&B", "Echo", "ha lam").length, 0);
});
test("Lịch gợi ý thực tế không có hai suất trùng", () => {
  const plan = recommend(rows, [2, 5, 9], [rows[0]]);
  assert.ok(plan.includes(rows[0]));
  assert.ok(plan.every((a) => !plan.some((b) => clashes(a, b))));
});
test("Chừa thời gian đổi sân", () => {
  const d = { ...b, stage: "Echo", start: a.end + 5 };
  assert.equal(recommend([a, d], [], [a], 10).length, 1);
  assert.equal(recommend([a, d], [], [a], 5).length, 2);
});
test("Gợi ý theo bộ lọc và vẫn giữ lịch cũ", () => {
  const selected = filterShows(rows, 0, "", "Lunar", "");
  const plan = recommend(selected, [], [rows[0]], 10);
  assert.ok(
    plan.includes(rows[0]) &&
      plan.length > 1 &&
      plan.every((s) => s === rows[0] || selected.includes(s)),
  );
});
test("Gợi ý mặc định đa dạng sân khấu", () => {
  assert.ok(new Set(recommend(rows, [], [], 10).map((s) => s.stage)).size > 1);
});
