/** ГЧХ-2 мэдээний баганын бүлэг. */
export type Gchh2Group = "released" | "removed" | "inProgress" | "valued" | "unvalued";

// Нэгж талбарын төлөвийн дугаар (parcel_status.id) — backend-ийн domain/land.go-той ижил.
const GROUP_BY_STATUS: Record<number, Gchh2Group> = {
  103: "removed", // Нөлөөллөөс гаргасан
  104: "valued", // Үнэлгээ хийгдсэн
  105: "inProgress", // Зөвшилцөх шатандаа
  107: "inProgress", // Захирамжийн төсөлд
  108: "inProgress", // Төлбөрийн гүйцэтгэл
  109: "released", // Чөлөөлсөн
};

/**
 * Бусад төлөв (101 Судлагдаагүй, 102 Хээрийн судалгаа, 106 Татгалзсан, шинээр
 * нэмэгдсэн нь) — чөлөөлөөгүй: батлагдсан олговортой бол үнэлгээ хийгдсэн.
 * Танигдаагүй төлөвийг алгасахгүй — эс бөгөөс талбар мэдээнээс чимээгүй алга болно.
 */
export function gchh2Group(status: number, approvedAmount: number): Gchh2Group {
  return GROUP_BY_STATUS[status] ?? (approvedAmount > 0 ? "valued" : "unvalued");
}
