import { OnGatewayConnection, OnGatewayDisconnect, WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { TokenService } from '../auth/service/token.service';
import { User } from '../user/models/user';
import { WsPayload } from './models/ws-payload';

@WebSocketGateway({ cors: { origin: '*' } })
export class NotificationGateway implements OnGatewayConnection, OnGatewayDisconnect {
  private clients = new Map<User['id'], Socket>();

  constructor(private tokenService: TokenService) {}

  @WebSocketServer()
  server!: Server;

  handleConnection(client: Socket) {
    try {
      const tokenPayload = this.tokenService.verify(client.handshake.auth['token']);
      this.clients.set(tokenPayload.user.id, client);
    } catch (e: any) {
      console.warn(e.message ?? e);
    }
  }

  handleDisconnect(client: Socket) {
    const userId = Array.from(this.clients.entries()).find(([, socket]) => socket.id === client.id)?.[0];
    if (userId) this.clients.delete(userId);
  }

  send(userId: User['id'], payload: WsPayload) {
    this.clients.get(userId)?.emit(payload.event, payload.message);
  }
}
