import { describe, expect, test } from "bun:test";
import { toPublicPayload } from "./payload";
import { publishVerified, TOLERANCE_MS, VALORANT_TARGETS, type ValorantTarget } from "./valorant";

const hedef: ValorantTarget = { ...VALORANT_TARGETS[0]!, inGame: { ping: 40, date: "2026-12-30" } };
const olcum = (ping: number | null) => ({ ...hedef, ping, status: ping === null ? "error" as const : "online" as const });

describe("publishVerified", () => {
  test("oyun değeriyle tutan ölçümü yayınlar", () => {
    expect(publishVerified(hedef, olcum(40 + TOLERANCE_MS)).ping).toBe(45);
  });
  test("tutmayan ölçümü yayınlamaz", () => {
    expect(publishVerified(hedef, olcum(41 + TOLERANCE_MS)).ping).toBeNull();
  });
  test("doğrulanmamış hedefi yayınlamaz", () => {
    expect(publishVerified({ ...hedef, inGame: null }, olcum(40)).ping).toBeNull();
  });
  test("ölçülemeyen hedef null kalır", () => {
    expect(publishVerified(hedef, olcum(null)).ping).toBeNull();
  });
});

test("beş şehir ayrı ayrı tanımlı", () => {
  expect(VALORANT_TARGETS.map((t) => t.id)).toEqual(
    ["frankfurt", "london", "paris", "warsaw", "istanbul"].map((c) => `valorant-${c}`),
  );
});

test("VALORANT grubu ayrı alanda gider, hedef ve referans sızmaz", () => {
  const sonuc = toPublicPayload({
    servers: [], valorant: [publishVerified(hedef, olcum(40))], lastUpdate: null, internetSpeed: "2 Gbit/s",
  });
  expect(sonuc.servers).toEqual([]);
  expect(sonuc.valorant).toEqual([
    { id: "valorant-frankfurt", name: "Frankfurt", games: "VALORANT", region: "Frankfurt", ping: 40, status: "online" },
  ]);
});
