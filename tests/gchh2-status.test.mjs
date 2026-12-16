import { test } from "node:test";
import assert from "node:assert/strict";
import { gchh2Group, gchh2Period } from "../src/lib/server/gchh2-status.ts";

test("төлөв бүр мэдээний зөв баганад орно", () => {
  const want = {
    101: "unvalued", 102: "unvalued", 103: "removed", 104: "valued", 105: "inProgress",
    106: "unvalued", 107: "inProgress", 108: "inProgress", 109: "released",
  };
  for (const [status, group] of Object.entries(want)) {
    assert.equal(gchh2Group(Number(status), 0), group, status);
  }
});

test("батлагдсан олговортой чөлөөлөөгүй талбар — үнэлгээ хийгдсэн", () => {
  for (const status of [101, 102, 106]) assert.equal(gchh2Group(status, 100), "valued");
  assert.equal(gchh2Group(109, 100), "released");
});

test("танигдаагүй төлөв мэдээнээс алга болохгүй", () => {
  assert.equal(gchh2Group(999, 0), "unvalued");
});

test("төлөвийн огноог мэдээний оноор өмнө / онд / хойно гэж хуваана", () => {
  assert.equal(gchh2Period("2025-12-31T00:00:00Z", 2026), "before");
  assert.equal(gchh2Period("2026-01-01T00:00:00Z", 2026), "current");
  assert.equal(gchh2Period("2026-03-01T00:00:00Z", 2025), "after");
  assert.equal(gchh2Period(null, 2026), "current");
});
