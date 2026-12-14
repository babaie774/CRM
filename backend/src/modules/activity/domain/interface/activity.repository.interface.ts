import { Page, PageRequest } from '@modules/base/repository/domain/interface';

import { Activity } from '../entity';
import { ActivityType } from '../enum';

export interface ActivityListFilter {
  contactId?: string;
  relatedType?: string;
  relatedId?: string;
  type?: ActivityType;
}

export interface ActivityRepositoryPort {
  findPage(
    filter: ActivityListFilter,
    page: PageRequest
  ): Promise<Page<Activity>>;
  findById(id: string): Promise<Activity | null>;
  create(values: Partial<Activity>): Promise<Activity>;
  save(activity: Activity): Promise<Activity>;
  softDelete(id: string): Promise<void>;
  moveContact(fromId: string, toId: string): Promise<void>;
}

export const ACTIVITY_REPOSITORY_TOKEN = Symbol('ACTIVITY_REPOSITORY_TOKEN');
