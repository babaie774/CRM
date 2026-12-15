import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Repository } from 'typeorm';

import { SurveyRequest } from '../../domain/entity';
import { PublicSurveyRepositoryPort } from '../../domain/interface';

/** No session on the public page: the token is the only key (20.11). */
@Injectable()
export class PublicSurveyRepository implements PublicSurveyRepositoryPort {
  constructor(
    @InjectRepository(SurveyRequest)
    private readonly requests: Repository<SurveyRequest>
  ) {}

  findByToken(token: string): Promise<SurveyRequest | null> {
    return this.requests.findOne({ where: { token, deletedAt: IsNull() } });
  }

  /** Writes the answer once; false when it was already answered. */
  async saveAnswer(
    id: string,
    answer: { score: number; comment: string | null; answeredAt: Date }
  ): Promise<boolean> {
    const result = await this.requests.update(
      { id, answeredAt: IsNull() },
      answer
    );
    return (result.affected ?? 0) > 0;
  }
}
