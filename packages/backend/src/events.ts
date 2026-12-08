import { EventEmitter } from 'events';
import type { CompanyEvent } from './types';

export class CompanyEventBus extends EventEmitter {
  emitEvent(event: CompanyEvent) {
    this.emit('company.event', event);
  }
  onEvent(listener: (event: CompanyEvent) => void) {
    this.on('company.event', listener);
  }
}

export const eventBus = new CompanyEventBus();
