import {
  SERVER_ERROR_EVENT,
  ServerErrorEvent,
} from '@modules/base/error-monitoring/domain/interface';

import { Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';

import { ErrorSource } from '../../domain/enum';
import { ErrorRecorderService } from '../../use-case/service';

/** Keeps every unhandled server error (16.17). */
@Injectable()
export class ServerErrorListener {
  constructor(private readonly recorder: ErrorRecorderService) {}

  @OnEvent(SERVER_ERROR_EVENT, { async: true, promisify: true })
  async onError(event: ServerErrorEvent): Promise<void> {
    await this.recorder.record({
      source: ErrorSource.SERVER,
      message: event.message,
      stack: event.stack,
      method: event.method,
      route: event.route,
      appVersion: null,
    });
  }
}
