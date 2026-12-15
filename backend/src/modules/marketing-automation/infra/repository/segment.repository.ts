import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { ContactSegment } from '../../domain/entity';
import { SegmentRepositoryPort } from '../../domain/interface';

import { TenantCrudRepository } from './tenant-crud.repository';

@Injectable()
export class SegmentRepository
  extends TenantCrudRepository<ContactSegment>
  implements SegmentRepositoryPort
{
  constructor(
    @InjectRepository(ContactSegment) orm: Repository<ContactSegment>,
    context: RequestContextService
  ) {
    super(orm, context);
  }
}
