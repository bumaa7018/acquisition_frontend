import { test } from "node:test";
import assert from "node:assert/strict";
import {
  constructionTypeText, decreeKey, decreeText, fetchParcelDecrees,
} from "../src/lib/server/report-fields.ts";

test("бүтээн байгуулалтын төрөл: ерөнхий / дэд ангилал", () => {
  assert.equal(constructionTypeText({ general_category_name: "Зам", sub_category_name: "Гүүр" }), "Зам / Гүүр");
  assert.equal(constructionTypeText({ general_category_name: "Зам", sub_category_name: "" }), "Зам");
});

test("холбогдсон захирамж давуу, байхгүй бол хуучин талбар", () => {
  const legacy = { decree_number: "А/1", decree_date: "2020-01-02" };
  assert.equal(decreeText([{ number: "А/9", date: "2026-03-04" }], legacy), "2026-03-04 / А/9");
  assert.equal(decreeText(undefined, legacy), "2020-01-02 / А/1");
  assert.equal(decreeText(undefined, {}), "");
});

test("бүх хуудсыг уншиж, хасагдсан холбоосыг алгасна", async () => {
  const get = async (url) => {
    if (url.includes("/d1/parcels")) return { data: [
      { acquisition_id: "a", parcel_id: "1" },
      { acquisition_id: "a", parcel_id: "2", removed_at: "2026-01-01" },
    ] };
    if (url.includes("/d2/parcels")) return { data: [{ acquisition_id: "b", parcel_id: "1" }] };
    return url.includes("&page=1&")
      ? { data: [{ id: "d1", decree_number: "А/1", decision_date: "2026-05-06T00:00:00Z" }], total_pages: 2 }
      : { data: [{ id: "d2", decree_number: "А/2" }], total_pages: 2 };
  };
  const map = await fetchParcelDecrees(get);
  assert.deepEqual(map.get(decreeKey("a", "1")), [{ number: "А/1", date: "2026-05-06" }]);
  assert.equal(map.has(decreeKey("a", "2")), false);
  assert.deepEqual(map.get(decreeKey("b", "1")), [{ number: "А/2", date: "" }]);
});

test("403 үед хоосон, бусад алдааг дамжуулна", async () => {
  const fail = (s) => async () => { throw new Error(`Backend /x → ${s}`); };
  assert.equal((await fetchParcelDecrees(fail(403))).size, 0);
  await assert.rejects(fetchParcelDecrees(fail(500)));
});
