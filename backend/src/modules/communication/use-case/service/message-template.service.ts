import { AppException } from '@modules/base/error-monitoring/domain/exception';

import { Inject, Injectable } from '@nestjs/common';

import { COMMUNICATION_MESSAGES } from '../../domain/constant';
import { MessageTemplate } from '../../domain/entity';
import { MessageChannel } from '../../domain/enum';
import {
  MESSAGE_TEMPLATE_REPOSITORY_TOKEN,
  MessageTemplateRepositoryPort,
} from '../../domain/interface';
import {
  MessageTemplateResponseDto,
  SaveMessageTemplateRequestDto,
} from '../dto';

/** Message templates of the tenant (06.16). */
@Injectable()
export class MessageTemplateService {
  constructor(
    @Inject(MESSAGE_TEMPLATE_REPOSITORY_TOKEN)
    private readonly templates: MessageTemplateRepositoryPort
  ) {}

  async findAll(
    channel?: MessageChannel
  ): Promise<MessageTemplateResponseDto[]> {
    const rows = await this.templates.findAll(channel);
    return rows.map(row => MessageTemplateResponseDto.fromEntity(row));
  }

  async create(
    input: SaveMessageTemplateRequestDto
  ): Promise<MessageTemplateResponseDto> {
    const template = await this.templates.create(
      await this.prepare(input, null)
    );
    return MessageTemplateResponseDto.fromEntity(template);
  }

  async update(
    id: string,
    input: SaveMessageTemplateRequestDto
  ): Promise<MessageTemplateResponseDto> {
    const template = await this.getById(id);
    Object.assign(template, await this.prepare(input, id));
    return MessageTemplateResponseDto.fromEntity(
      await this.templates.save(template)
    );
  }

  async remove(id: string): Promise<void> {
    await this.getById(id);
    await this.templates.softDelete(id);
  }

  async getById(id: string): Promise<MessageTemplate> {
    const template = await this.templates.findById(id);
    if (!template)
      throw AppException.notFound(COMMUNICATION_MESSAGES.TEMPLATE_NOT_FOUND);
    return template;
  }

  private async prepare(
    input: SaveMessageTemplateRequestDto,
    currentId: string | null
  ): Promise<Partial<MessageTemplate>> {
    const name = input.name.trim();
    const sameName = await this.templates.findByName(name);
    if (sameName && sameName.id !== currentId) {
      throw AppException.conflict(COMMUNICATION_MESSAGES.TEMPLATE_NAME_TAKEN);
    }
    return {
      name,
      channel: input.channel,
      subject:
        input.channel === MessageChannel.EMAIL ? (input.subject ?? null) : null,
      body: input.body,
      isActive: input.isActive ?? true,
    };
  }
}
