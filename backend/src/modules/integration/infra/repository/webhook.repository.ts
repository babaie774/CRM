import { Page, PageRequest } from '@modules/base/repository/domain/interface';
import { TenantScopedRepository } from '@modules/base/repository/infra/repository';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { WebhookDelivery, WebhookEndpoint } from '../../domain/entity';
import {
  WebhookDeliveryRepositoryPort,
  WebhookEndpointRepositoryPort,
} from '../../domain/interface';

@Injectable()
export class WebhookEndpointRepository implements WebhookEndpointRepositoryPort {
  private readonly scoped: TenantScopedRepository<WebhookEndpoint>;

  constructor(
    @InjectRepository(WebhookEndpoint) orm: Repository<WebhookEndpoint>,
    context: RequestContextService
  ) {
    this.scoped = new TenantScopedRepository(orm, context);
  }

  findAll(): Promise<WebhookEndpoint[]> {
    return this.scoped.orm.find({
      where: this.scoped.scopedWhere(),
      order: { createdAt: 'ASC' },
    });
  }

  count(): Promise<number> {
    return this.scoped.orm.count({ where: this.scoped.scopedWhere() });
  }

  findById(id: string): Promise<WebhookEndpoint | null> {
    return this.scoped.findById(id);
  }

  create(values: Partial<WebhookEndpoint>): Promise<WebhookEndpoint> {
    return this.scoped.create(values);
  }

  save(endpoint: WebhookEndpoint): Promise<WebhookEndpoint> {
    return this.scoped.save(endpoint);
  }

  softDelete(id: string): Promise<void> {
    return this.scoped.softDelete(id);
  }
}

@Injectable()
export class WebhookDeliveryRepository implements WebhookDeliveryRepositoryPort {
  private readonly scoped: TenantScopedRepository<WebhookDelivery>;

  constructor(
    @InjectRepository(WebhookDelivery) orm: Repository<WebhookDelivery>,
    context: RequestContextService
  ) {
    this.scoped = new TenantScopedRepository(orm, context);
  }

  findPage(
    endpointId: string,
    page: PageRequest
  ): Promise<Page<WebhookDelivery>> {
    return this.scoped.findPage({ endpointId }, page);
  }

  findById(id: string): Promise<WebhookDelivery | null> {
    return this.scoped.findById(id);
  }

  create(values: Partial<WebhookDelivery>): Promise<WebhookDelivery> {
    return this.scoped.create(values);
  }

  save(delivery: WebhookDelivery): Promise<WebhookDelivery> {
    return this.scoped.save(delivery);
  }
}
