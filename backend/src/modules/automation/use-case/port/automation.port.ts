import { AutomationRun } from '../../domain/entity';
import {
  AutomationHandler,
  EnqueueAutomationInput,
} from '../../domain/interface';

/** How other modules queue background work (10.11). */
export interface AutomationQueuePort {
  enqueue(input: EnqueueAutomationInput): Promise<AutomationRun>;
}

/** How other modules offer background work at startup. */
export interface AutomationHandlerRegistryPort {
  register(handler: AutomationHandler): void;
}

export const AUTOMATION_QUEUE_PORT = Symbol('AUTOMATION_QUEUE_PORT');
export const AUTOMATION_HANDLER_REGISTRY_PORT = Symbol(
  'AUTOMATION_HANDLER_REGISTRY_PORT'
);
