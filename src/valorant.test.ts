import { describe, expect, test } from "bun:test";
import { toPublicPayload } from "./payload";
import { isVerified, publishVerified, VALORANT_TARGETS, type ValorantTarget } from "./valorant";

const hedef: ValorantTarget = { ...VALORANT_TARGETS[0]!, reference: { inGame: 40, measured: 42, date: "2026-12-30" } };
const olcum = (ping: number | null) => ({ ...hedef, ping, status: ping === null ? "error" as const : "online" as const });

describe("publishVerified", () => {
  test("doğrulanmış hedefin canlı değerini, hat yavaşlasa da yayınlar", () => {
    expect(publishVerified(hedef, olcum(80)).ping).toBe(80);
  });
  test("referansı olmayan hedefi yayınlamaz", () => {
    expect(publishVerified({ ...hedef, reference: null }, olcum(40)).ping).toBeNull();
  });
  test("oyunla tutmayan hedefi yayınlamaz", () => {
    const sapan = { ...hedef, reference: { inGame: 32, measured: 38, date: "2026-12-30" } };
    expect(publishVerified(sapan, olcum(38)).ping).toBeNull();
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

test("yayındaki her hedef oyunla doğrulanmış", () => {
  expect(VALORANT_TARGETS.filter((t) => !isVerified(t)).map((t) => t.id)).toEqual([]);
});
