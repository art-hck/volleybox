import { OnGatewayConnection, WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { TokenService } from '../auth/service/token.service';
import { User } from '../user/model/user';
import { WsPayload } from './model/ws-payload';

@WebSocketGateway({ path: '/ws', cors: { origin: '*' } })
export class NotificationGateway implements OnGatewayConnection {
  constructor(private tokenService: TokenService) {}

  @WebSocketServer()
  server!: Server;

  async handleConnection(socket: Socket) {
    try {
      socket.join(`${this.tokenService.verify(socket.handshake.auth['token']).user.id}-room`);
    } catch (e) {
      socket.emit('error', e);
    }
  }

  async connections(userId: User['id']): Promise<number> {
    return (await this.server.in(`${userId}-room`).fetchSockets()).length;
  }

  async emit<T extends keyof WsPayload>(userId: User['id'], event: T, message: WsPayload[T]) {
    this.server.to(`${userId}-room`).emit(event, message);
  }

  broadcast<T extends keyof WsPayload>(userId: User['id'], event: T, message: WsPayload[T]) {
    this.server.except(`${userId}-room`).emit(event, message);
  }
}
