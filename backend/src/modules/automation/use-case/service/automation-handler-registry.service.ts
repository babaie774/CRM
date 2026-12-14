import { Injectable } from '@nestjs/common';

import { AutomationHandler } from '../../domain/interface';

/** Modules register the background work they offer here at startup. */
@Injectable()
export class AutomationHandlerRegistry {
  private readonly handlers = new Map<string, AutomationHandler>();

  register(handler: AutomationHandler): void {
    this.handlers.set(handler.key, handler);
  }

  find(key: string): AutomationHandler | undefined {
    return this.handlers.get(key);
  }
}
