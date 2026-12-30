export interface Server {
  id: string;
  name: string;
  host: string;
  port: number;
  games: string;
  region: string;
}

export interface ServerResult extends Server {
  ping: number | null;
  status: "online" | "offline" | "error";
}

export interface CachedResults {
  servers: ServerResult[];
  valorant: ServerResult[];
  lastUpdate: string | null;
  internetSpeed: string;
}

export type PublicServer = Omit<ServerResult, "host" | "port">;

export interface PublicPayload {
  servers: PublicServer[];
  valorant: PublicServer[];
  lastUpdate: string | null;
  internetSpeed: string;
}

// Ölçüm hedefleri bölge vekilidir, oyun firmasının kendi sunucusu değil.
// Bu depo public olduğu için hedefler sır değil; amaç canlı sitenin yanıtının
// vekil kullanımını ziyaretçiye doğrudan duyurmaması.
const toPublicServer = ({ host: _host, port: _port, ...gorunen }: ServerResult): PublicServer => gorunen;

export function toPublicPayload(results: CachedResults): PublicPayload {
  return {
    servers: results.servers.map(toPublicServer),
    valorant: results.valorant.map(toPublicServer),
    lastUpdate: results.lastUpdate,
    internetSpeed: results.internetSpeed,
  };
}
