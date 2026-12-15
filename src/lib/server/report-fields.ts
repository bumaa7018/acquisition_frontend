// Excel тайлангуудын дундын талбарууд: бүтээн байгуулалтын төрөл, НЗД-ын захирамж.

export interface DecreeInfo {
  number: string;
  /** YYYY-MM-DD, огноогүй бол "" */
  date: string;
}

export type BackendGet = (path: string) => Promise<any>;

const CONFIRMED = 2; // decision_draft.status — Баталгаажсан
const PAGE_SIZE = 200;
const CONCURRENCY = 10;

export const decreeKey = (acquisitionId: string, parcelId: string) =>
  `${acquisitionId}|${parcelId}`;

/** «Ерөнхий / Дэд ангилал» — тайлангийн дэлгэцийн баганатай ижил. */
export function constructionTypeText(row: {
  general_category_name?: string | null;
  sub_category_name?: string | null;
}): string {
  return [row.general_category_name, row.sub_category_name].filter(Boolean).join(" / ");
}

export function decreeText(
  linked: DecreeInfo[] | undefined,
  legacy: { decree_number?: string | null; decree_date?: string | null },
): string {
  const list = linked?.length
    ? linked
    : [{ number: legacy.decree_number ?? "", date: (legacy.decree_date ?? "").slice(0, 10) }];
  return list
    .map((d) => [d.date, d.number].filter(Boolean).join(" / "))
    .filter(Boolean)
    .join("; ");
}

/**
 * Нэгж талбар бүрийн БАТАЛГААЖСАН захирамж.
 *
 * Захирамж нэгж талбарт захирамжийн төслөөр холбогддог; чөлөөлөлтийн
 * decree_number нь зөвхөн хуучин бүртгэлд бөглөгдсөн. Төслийн acquisition_id нь
 * зөвхөн ЭХНИЙ холбосон талбарынх тул түүгээр шүүхгүй.
 */
export async function fetchParcelDecrees(get: BackendGet): Promise<Map<string, DecreeInfo[]>> {
  const result = new Map<string, DecreeInfo[]>();
  const listUrl = (page: number) =>
    `/api/v1/decision-drafts?status=${CONFIRMED}&page=${page}&page_size=${PAGE_SIZE}`;

  let drafts: any[];
  try {
    const first = await get(listUrl(1));
    drafts = first.data ?? [];
    for (let p = 2; p <= (first.total_pages ?? 1); p++) {
      drafts = drafts.concat((await get(listUrl(p))).data ?? []);
    }
  } catch (err) {
    // decision:read эрхгүй хэрэглэгч тайлангаа хуучин талбараар авсаар байна.
    if (err instanceof Error && err.message.endsWith("→ 403")) return result;
    throw err;
  }

  drafts = drafts.filter((d) => d.decree_number?.trim());
  for (let i = 0; i < drafts.length; i += CONCURRENCY) {
    const chunk = drafts.slice(i, i + CONCURRENCY);
    const links = await Promise.all(
      chunk.map((d) => get(`/api/v1/decision-drafts/${d.id}/parcels`)),
    );
    links.forEach((res, idx) => {
      const decree: DecreeInfo = {
        number: chunk[idx].decree_number.trim(),
        date: (chunk[idx].decision_date ?? "").slice(0, 10),
      };
      for (const link of res.data ?? []) {
        if (link.removed_at) continue;
        const key = decreeKey(link.acquisition_id, link.parcel_id);
        const list = result.get(key) ?? [];
        if (!list.some((d) => d.number === decree.number && d.date === decree.date)) {
          result.set(key, [...list, decree]);
        }
      }
    });
  }
  return result;
}
