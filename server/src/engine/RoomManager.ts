import { AuctionEngine } from './AuctionEngine';
import { AuctionRoomState, AuctionConfig, ArenaLayoutType, AuctionMode } from '@auction/shared';
import { BotStrategyEngine } from '../ai/botStrategy';

export class RoomManager {
  private static instance: RoomManager;
  private rooms: Map<string, { engine: AuctionEngine; botEngine: BotStrategyEngine }> = new Map();

  private constructor() {}

  public static getInstance(): RoomManager {
    if (!RoomManager.instance) {
      RoomManager.instance = new RoomManager();
    }
    return RoomManager.instance;
  }

  public createRoom(
    roomName: string,
    hostUserId: string,
    mode: AuctionMode = 'MEGA_AUCTION',
    layout: ArenaLayoutType = 'REFERENCE_343',
    onStateChange: (roomId: string, state: AuctionRoomState) => void,
    onEvent: (roomId: string, eventName: string, data: any) => void,
    customConfig?: Partial<AuctionConfig>
  ): AuctionEngine {
    const roomId = 'room_' + Math.random().toString(36).substring(2, 8).toUpperCase();

    const engine = new AuctionEngine(
      roomId,
      roomName,
      hostUserId,
      mode,
      layout,
      (state) => onStateChange(roomId, state),
      (event, data) => onEvent(roomId, event, data),
      customConfig
    );

    const botEngine = new BotStrategyEngine(engine);

    this.rooms.set(roomId, { engine, botEngine });
    botEngine.startBotLoop();

    return engine;
  }

  public getRoom(roomId: string): AuctionEngine | undefined {
    return this.rooms.get(roomId)?.engine;
  }

  public deleteRoom(roomId: string): void {
    const entry = this.rooms.get(roomId);
    if (entry) {
      entry.botEngine.stopBotLoop();
      entry.engine.destroy();
      this.rooms.delete(roomId);
    }
  }

  public getAllRooms(): { roomId: string; roomName: string; mode: string; status: string }[] {
    const list: { roomId: string; roomName: string; mode: string; status: string }[] = [];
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
