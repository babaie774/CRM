import { AppException } from '@modules/base/error-monitoring/domain/exception';
import {
  USER_DIRECTORY_PORT,
  UserDirectoryPort,
} from '@modules/identity/use-case/port';

import { Inject, Injectable } from '@nestjs/common';

import { CLINIC_MESSAGES } from '../../domain/constant';
import { ClinicService, ClinicSettings } from '../../domain/entity';
import {
  CLINIC_SETUP_REPOSITORY_TOKEN,
  ClinicSetupRepositoryPort,
  FormField,
} from '../../domain/interface';
import {
  ClinicMemberResponseDto,
  ClinicServiceResponseDto,
  ClinicSettingsResponseDto,
  FormFieldRequestDto,
  SaveClinicSettingsRequestDto,
  SaveMemberRequestDto,
  SaveServiceRequestDto,
} from '../dto';

import { ClinicAccessService } from './clinic-access.service';

/** Settings, staff roles and the service catalog (23.01, 28.05, 28.08, 28.12). */
@Injectable()
export class ClinicSetupService {
  constructor(
    @Inject(CLINIC_SETUP_REPOSITORY_TOKEN)
    private readonly setup: ClinicSetupRepositoryPort,
    @Inject(USER_DIRECTORY_PORT) private readonly users: UserDirectoryPort,
    private readonly access: ClinicAccessService
  ) {}

  async load(): Promise<ClinicSettings> {
    return (await this.setup.findSettings()) ?? this.setup.upsertSettings({});
  }

  async getSettings(): Promise<ClinicSettingsResponseDto> {
    return ClinicSettingsResponseDto.fromEntity(await this.load());
  }

  async saveSettings(
    body: SaveClinicSettingsRequestDto
  ): Promise<ClinicSettingsResponseDto> {
    return ClinicSettingsResponseDto.fromEntity(
      await this.setup.upsertSettings({ ...body })
    );
  }

  async members(): Promise<ClinicMemberResponseDto[]> {
    const rows = await this.setup.listMembers();
    const userName = await this.access.userNames(rows.map(row => row.userId));
    return rows.map(row => ClinicMemberResponseDto.fromEntity(row, userName));
  }

  async saveMember(
    userId: string,
    body: SaveMemberRequestDto
  ): Promise<ClinicMemberResponseDto> {
    if (!(await this.users.isActiveMember(userId))) {
      throw AppException.badRequest(CLINIC_MESSAGES.MEMBER_INVALID);
    }
    const row = await this.setup.saveMember({
      userId,
      role: body.role,
      department: body.department?.trim() || null,
      canSeeClinical: body.canSeeClinical,
    });
    return ClinicMemberResponseDto.fromEntity(
      row,
      await this.access.userNames([userId])
    );
  }

  removeMember(userId: string): Promise<void> {
    return this.setup.removeMember(userId);
  }

  async services(isActiveOnly: boolean): Promise<ClinicServiceResponseDto[]> {
    const rows = await this.setup.listServices(isActiveOnly);
    return rows.map(row => ClinicServiceResponseDto.fromEntity(row));
  }

  /** A changed consent text gets the next version number (28.09). */
  async saveService(
    body: SaveServiceRequestDto,
    id?: string
  ): Promise<ClinicServiceResponseDto> {
    const current = id ? await this.setup.findService(id) : null;
    if (id && !current) {
      throw AppException.notFound(CLINIC_MESSAGES.SERVICE_NOT_FOUND);
    }
    const consentText = body.consentText?.trim() || null;
    const row = await this.setup.saveService({
      ...(id ? { id } : {}),
      name: body.name.trim(),
      department: body.department?.trim() || null,
      durationMinutes: body.durationMinutes,
      price: body.price,
      depositAmount: body.depositAmount,
      followUpDays: body.followUpDays ?? null,
      formFields: body.formFields.map(cleanField),
      consentText,
      consentVersion: nextConsentVersion(current, consentText),
      isActive: body.isActive,
    });
    return ClinicServiceResponseDto.fromEntity(row);
  }
}

const cleanField = (field: FormFieldRequestDto): FormField => ({
  key: field.key,
  label: field.label.trim(),
  type: field.type,
  ...(field.options
    ? { options: field.options.map(option => option.trim()) }
    : {}),
});

const nextConsentVersion = (
  current: ClinicService | null,
  consentText: string | null
): number => {
  const version = current?.consentVersion ?? 0;
  const isChanged = consentText !== (current?.consentText ?? null);
  return consentText && isChanged ? version + 1 : version;
};
