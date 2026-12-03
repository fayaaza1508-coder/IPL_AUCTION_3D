import fs from 'fs';
import path from 'path';
import { PlayerRecord } from '@auction/shared';

interface CachedPortrait {
  buffer: Buffer;
  contentType: string;
}

const CACHE_DIR = path.resolve(__dirname, '../../.portrait_cache');
const memoryCache = new Map<string, CachedPortrait | 'NONE'>();

if (!fs.existsSync(CACHE_DIR)) {
  try {
    fs.mkdirSync(CACHE_DIR, { recursive: true });
  } catch {
    // ignore
  }
}

export async function getVerifiedPlayerPortrait(player: PlayerRecord): Promise<CachedPortrait | null> {
  if (memoryCache.has(player.id)) {
    const hit = memoryCache.get(player.id);
    return hit === 'NONE' ? null : hit!;
  }

  // Check disk cache first
  const metaPath = path.join(CACHE_DIR, `${player.id}.json`);
  const imgPath = path.join(CACHE_DIR, `${player.id}.bin`);
  if (fs.existsSync(metaPath) && fs.existsSync(imgPath)) {
    try {
      const meta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
      if (meta.none) {
        memoryCache.set(player.id, 'NONE');
        return null;
      }
      const buffer = fs.readFileSync(imgPath);
      const result: CachedPortrait = { buffer, contentType: meta.contentType || 'image/jpeg' };
      memoryCache.set(player.id, result);
      return result;
    } catch {
      // fall through to fetch
    }
  }

  try {
    // Query Wikipedia REST summary API with player's exact verified name
    const wikiTitle = encodeURIComponent(player.name.trim().replace(/\s+/g, '_'));
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 4500);

    const res = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${wikiTitle}`, {
      headers: { 'User-Agent': 'IPLAuctionSimulator/1.0 (cricket-educational-game)' },
      signal: controller.signal,
    });
    clearTimeout(timeout);

    if (!res.ok) {
      return markNone(player.id, metaPath);
    }

    const data = (await res.json()) as {
      description?: string;
      extract?: string;
      thumbnail?: { source?: string };
    };

    // Strict Cricket Verification: ensure the page actually belongs to a cricketer (never wrong person!)
    const textCheck = `${data.description || ''} ${data.extract || ''}`.toLowerCase();
    const isCricketer =
      textCheck.includes('cricket') ||
      textCheck.includes('ipl') ||
      textCheck.includes('batsman') ||
      textCheck.includes('batter') ||
      textCheck.includes('bowler') ||
      textCheck.includes('wicketkeeper');

    if (!isCricketer || !data.thumbnail?.source) {
      return markNone(player.id, metaPath);
    }

    const imgController = new AbortController();
    const imgTimeout = setTimeout(() => imgController.abort(), 5000);
    const imgRes = await fetch(data.thumbnail.source, {
      headers: { 'User-Agent': 'IPLAuctionSimulator/1.0 (cricket-educational-game)' },
      signal: imgController.signal,
    });
    clearTimeout(imgTimeout);

    if (!imgRes.ok) {
      return markNone(player.id, metaPath);
    }

    const arrayBuf = await imgRes.arrayBuffer();
    const buffer = Buffer.from(arrayBuf);
    const contentType = imgRes.headers.get('content-type') || 'image/jpeg';

    memoryCache.set(player.id, { buffer, contentType });
    try {
      fs.writeFileSync(imgPath, buffer);
      fs.writeFileSync(metaPath, JSON.stringify({ contentType, source: data.thumbnail.source }));
    } catch {
      // ignore disk write issues
    }

    return { buffer, contentType };
  } catch {
    return null;
  }
}

function markNone(playerId: string, metaPath: string): null {
  memoryCache.set(playerId, 'NONE');
  try {
    fs.writeFileSync(metaPath, JSON.stringify({ none: true }));
  } catch {
    // ignore
  }
  return null;
}
