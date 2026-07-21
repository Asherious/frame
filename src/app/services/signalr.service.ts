import { Injectable } from '@angular/core';
import { HubConnection, HubConnectionBuilder } from '@microsoft/signalr';
import { Observable, Subject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class SignalRService {
  private connection?: HubConnection;
  private currentGroup?: string;

  private timeUpdateSubject = new Subject<{
    connectionId: string;
    position: number;
    isPlaying: boolean;
  }>();
  private seekSubject = new Subject<{ connectionId: string; position: number }>();

  onTimeUpdate: Observable<{
    connectionId: string;
    position: number;
    isPlaying: boolean;
  }> = this.timeUpdateSubject.asObservable();

  onSeek: Observable<{ connectionId: string; position: number }> =
    this.seekSubject.asObservable();

  isConnected(): boolean {
    return this.connection?.state === 'Connected';
  }

  async connect(backendUrl: string): Promise<void> {
    if (this.connection?.state === 'Connected') return;

    var url = new URL(backendUrl);
    var hubUrl = `${url.origin}/hubs/player`;

    this.connection = new HubConnectionBuilder()
      .withUrl(hubUrl)
      .withAutomaticReconnect()
      .build();

    this.connection.on('ReceiveTimeUpdate', (connectionId: string, position: number, isPlaying: boolean) => {
      this.timeUpdateSubject.next({ connectionId, position, isPlaying });
    });

    this.connection.on('ReceiveSeek', (connectionId: string, position: number) => {
      this.seekSubject.next({ connectionId, position });
    });

    await this.connection.start();
  }

  async disconnect(): Promise<void> {
    if (this.connection?.state === 'Connected') {
      await this.connection.stop();
    }
  }

  async joinGroup(movieId: string): Promise<void> {
    if (this.currentGroup) {
      await this.connection?.invoke('LeaveGroup', this.currentGroup);
    }
    this.currentGroup = movieId;
    await this.connection?.invoke('JoinGroup', movieId);
  }

  async leaveGroup(movieId: string): Promise<void> {
    await this.connection?.invoke('LeaveGroup', movieId);
    this.currentGroup = undefined;
  }

  async sendTimeUpdate(movieId: string, position: number, isPlaying: boolean): Promise<void> {
    if (this.connection?.state !== 'Connected') return;
    await this.connection.invoke('BroadcastTimeUpdate', movieId, position, isPlaying);
  }

  async sendSeek(movieId: string, position: number): Promise<void> {
    if (this.connection?.state !== 'Connected') return;
    await this.connection.invoke('BroadcastSeek', movieId, position);
  }
}
