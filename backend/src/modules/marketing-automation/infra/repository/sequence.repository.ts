import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { FollowUpSequence } from '../../domain/entity';
import { SequenceRepositoryPort } from '../../domain/interface';

import { TenantCrudRepository } from './tenant-crud.repository';

@Injectable()
export class SequenceRepository
  extends TenantCrudRepository<FollowUpSequence>
  implements SequenceRepositoryPort
{
  constructor(
    @InjectRepository(FollowUpSequence) orm: Repository<FollowUpSequence>,
    context: RequestContextService
  ) {
    super(orm, context);
  }
}
