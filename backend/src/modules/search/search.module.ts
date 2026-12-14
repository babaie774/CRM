import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { SavedFilter } from './domain/entity';
import { SAVED_FILTER_REPOSITORY_TOKEN } from './domain/interface';
import { SavedFilterRepository } from './infra/repository';
import { SearchController } from './presentation/controller';
import { SavedFilterService, SearchService } from './use-case/service';

/**
 * Global search over the providers other modules register, and saved list
 * filters (15.04, 15.05).
 */
@Module({
  imports: [TypeOrmModule.forFeature([SavedFilter])],
  controllers: [SearchController],
  providers: [
    SearchService,
    SavedFilterService,
    SavedFilterRepository,
    {
      provide: SAVED_FILTER_REPOSITORY_TOKEN,
      useExisting: SavedFilterRepository,
    },
  ],
})
export class SearchModule {}
