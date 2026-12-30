import type { Server, ServerResult } from "./payload";

// Aynı gün, aynı hattan: oyun içi sunucu listesindeki değer ve bizim hedefe TCP ölçümümüz.
// Yoksa hedef doğrulanmamıştır.
export interface Reference {
  inGame: number;
  measured: number;
  date: string;
}

export interface ValorantTarget extends Server {
  reference: Reference | null;
}

export const TOLERANCE_MS = 5;

const target = (id: string, name: string, host: string, reference: Reference | null): ValorantTarget => ({
  id: `valorant-${id}`,
  name,
  host,
  port: 443,
  games: "VALORANT",
  region: name,
  reference,
});

// Riot oyun sunucusu adreslerini yayınlamıyor; hedefler aynı şehirdeki veri merkezleri.
// Hedef değişirse referans da kafe PC'sindeki sunucu listesinden yeniden okunmalı.
export const VALORANT_TARGETS: ValorantTarget[] = [
  target("frankfurt", "Frankfurt", "s3.de.io.cloud.ovh.net", { inGame: 32, measured: 34.2, date: "2026-12-30" }),
  target("london", "London", "dynamodb.eu-west-2.amazonaws.com", { inGame: 43, measured: 47.3, date: "2026-12-30" }),
  target("paris", "Paris", "dynamodb.eu-west-3.amazonaws.com", { inGame: 39, measured: 39.7, date: "2026-12-30" }),
  target("warsaw", "Warsaw", "s3.waw.io.cloud.ovh.net", { inGame: 49, measured: 51.9, date: "2026-12-30" }),
  target("istanbul", "Istanbul", "obs.tr-west-1.myhuaweicloud.com", { inGame: 1, measured: 3.9, date: "2026-12-30" }),
];

export function isVerified({ reference }: ValorantTarget): boolean {
  return reference !== null && Math.abs(reference.measured - reference.inGame) <= TOLERANCE_MS;
}

// Doğrulama hedefe aittir, tek tek ölçümlere değil: hat yavaşlarsa kart bunu göstermeli.
export function publishVerified(target: ValorantTarget, measured: ServerResult): ServerResult {
  const { reference: _reference, ...server } = target;
  return isVerified(target)
    ? { ...server, ping: measured.ping, status: measured.status }
    : { ...server, ping: null, status: "error" };
}
