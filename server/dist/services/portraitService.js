"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getVerifiedPlayerPortrait = getVerifiedPlayerPortrait;
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const CACHE_DIR = path_1.default.resolve(__dirname, '../../.portrait_cache');
const memoryCache = new Map();
if (!fs_1.default.existsSync(CACHE_DIR)) {
    try {
        fs_1.default.mkdirSync(CACHE_DIR, { recursive: true });
    }
    catch {
        // ignore
    }
}
async function getVerifiedPlayerPortrait(player) {
    if (memoryCache.has(player.id)) {
        const hit = memoryCache.get(player.id);
        return hit === 'NONE' ? null : hit;
    }
    // Check disk cache first
    const metaPath = path_1.default.join(CACHE_DIR, `${player.id}.json`);
    const imgPath = path_1.default.join(CACHE_DIR, `${player.id}.bin`);
    if (fs_1.default.existsSync(metaPath) && fs_1.default.existsSync(imgPath)) {
        try {
            const meta = JSON.parse(fs_1.default.readFileSync(metaPath, 'utf8'));
            if (meta.none) {
                memoryCache.set(player.id, 'NONE');
                return null;
            }
            const buffer = fs_1.default.readFileSync(imgPath);
            const result = { buffer, contentType: meta.contentType || 'image/jpeg' };
            memoryCache.set(player.id, result);
            return result;
        }
        catch {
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
        const data = (await res.json());
        // Strict Cricket Verification: ensure the page actually belongs to a cricketer (never wrong person!)
        const textCheck = `${data.description || ''} ${data.extract || ''}`.toLowerCase();
        const isCricketer = textCheck.includes('cricket') ||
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
            fs_1.default.writeFileSync(imgPath, buffer);
            fs_1.default.writeFileSync(metaPath, JSON.stringify({ contentType, source: data.thumbnail.source }));
        }
        catch {
            // ignore disk write issues
        }
        return { buffer, contentType };
    }
    catch {
        return null;
    }
}
function markNone(playerId, metaPath) {
    memoryCache.set(playerId, 'NONE');
    try {
        fs_1.default.writeFileSync(metaPath, JSON.stringify({ none: true }));
    }
    catch {
        // ignore
    }
    return null;
}
