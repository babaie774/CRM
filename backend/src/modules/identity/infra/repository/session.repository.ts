import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, MoreThan, Repository } from 'typeorm';

import { AuthSession } from '../../domain/entity';
import { SessionRepositoryPort } from '../../domain/interface';

@Injectable()
export class SessionRepository implements SessionRepositoryPort {
  constructor(
    @InjectRepository(AuthSession) private readonly orm: Repository<AuthSession>
  ) {}

  create(values: Partial<AuthSession>): Promise<AuthSession> {
    return this.orm.save(this.orm.create(values));
  }

  findActive(id: string): Promise<AuthSession | null> {
    return this.orm.findOne({
      where: { id, revokedAt: IsNull(), expiresAt: MoreThan(new Date()) },
    });
  }

  findActiveForSubject(subjectId: string): Promise<AuthSession[]> {
    return this.orm.find({
      where: {
        subjectId,
        revokedAt: IsNull(),
        expiresAt: MoreThan(new Date()),
      },
      order: { lastUsedAt: 'DESC' },
    });
  }

  async rotate(
    id: string,
    refreshTokenHash: string,
    expiresAt: Date
  ): Promise<void> {
    await this.orm.update(
      { id },
      { refreshTokenHash, expiresAt, lastUsedAt: new Date() }
    );
  }

  async revoke(id: string, subjectId: string): Promise<boolean> {
    const result = await this.orm.update(
      { id, subjectId, revokedAt: IsNull() },
      { revokedAt: new Date() }
    );
    return (result.affected ?? 0) > 0;
  }

  async revokeAllForSubject(subjectId: string): Promise<void> {
    await this.orm.update(
      { subjectId, revokedAt: IsNull() },
      { revokedAt: new Date() }
    );
  }

  async revokeForSupportAccess(supportAccessId: string): Promise<void> {
    await this.orm.update(
      { supportAccessId, revokedAt: IsNull() },
      { revokedAt: new Date() }
    );
  }
}
