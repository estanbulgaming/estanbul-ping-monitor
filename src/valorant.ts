import type { Server, ServerResult } from "./payload";

// Oyun içi sunucu listesinden okunan değer; yoksa hedef doğrulanmamıştır.
export interface InGameReference {
  ping: number;
  date: string;
}

export interface ValorantTarget extends Server {
  inGame: InGameReference | null;
}

// Ağ dalgalanması ve oyunun kendi yuvarlaması için pay
export const TOLERANCE_MS = 5;

const target = (id: string, name: string, host: string, inGame: InGameReference | null): ValorantTarget => ({
  id: `valorant-${id}`,
  name,
  host,
  port: 443,
  games: "VALORANT",
  region: name,
  inGame,
});

// Riot oyun sunucusu adreslerini yayınlamıyor; hedefler aynı şehirdeki veri merkezleri.
// inGame yalnız kafe PC'sindeki sunucu listesinden okunarak doldurulur, tahminle değil.
export const VALORANT_TARGETS: ValorantTarget[] = [
  target("frankfurt", "Frankfurt", "dynamodb.eu-central-1.amazonaws.com", null),
  target("london", "London", "dynamodb.eu-west-2.amazonaws.com", null),
  target("paris", "Paris", "dynamodb.eu-west-3.amazonaws.com", null),
  target("warsaw", "Warsaw", "s3.waw.io.cloud.ovh.net", null),
  target("istanbul", "Istanbul", "obs.tr-west-1.myhuaweicloud.com", null),
];

// Hedef oyunla tutmuyorsa sayı yerine null: yanlış değer yayınlanmaz, kart "-" gösterir.
export function publishVerified(target: ValorantTarget, measured: ServerResult): ServerResult {
  const { inGame, ...server } = target;
  const verified =
    inGame !== null && measured.ping !== null && Math.abs(measured.ping - inGame.ping) <= TOLERANCE_MS;
  return verified
    ? { ...server, ping: measured.ping, status: measured.status }
    : { ...server, ping: null, status: "error" };
}
