"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RoomManager = void 0;
const AuctionEngine_1 = require("./AuctionEngine");
const botStrategy_1 = require("../ai/botStrategy");
class RoomManager {
    static instance;
    rooms = new Map();
    constructor() { }
    static getInstance() {
        if (!RoomManager.instance) {
            RoomManager.instance = new RoomManager();
        }
        return RoomManager.instance;
    }
    createRoom(roomName, hostUserId, mode = 'MEGA_AUCTION', layout = 'REFERENCE_343', onStateChange, onEvent, customConfig) {
        const roomId = 'room_' + Math.random().toString(36).substring(2, 8).toUpperCase();
        const engine = new AuctionEngine_1.AuctionEngine(roomId, roomName, hostUserId, mode, layout, (state) => onStateChange(roomId, state), (event, data) => onEvent(roomId, event, data), customConfig);
        const botEngine = new botStrategy_1.BotStrategyEngine(engine);
        this.rooms.set(roomId, { engine, botEngine });
        botEngine.startBotLoop();
        return engine;
    }
    getRoom(roomId) {
        return this.rooms.get(roomId)?.engine;
    }
    deleteRoom(roomId) {
        const entry = this.rooms.get(roomId);
        if (entry) {
            entry.botEngine.stopBotLoop();
            entry.engine.destroy();
            this.rooms.delete(roomId);
        }
    }
    getAllRooms() {
        const list = [];
        this.rooms.forEach((val, id) => {
            list.push({
                roomId: id,
                roomName: val.engine.state.roomName,
                mode: val.engine.state.mode,
                status: val.engine.state.status
            });
        });
        return list;
    }
}
exports.RoomManager = RoomManager;
