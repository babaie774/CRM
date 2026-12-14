import { IdParam } from '@modules/base/core/presentation/decorator';
import { UnifiedGetResponse } from '@modules/base/response/domain/interface';
import { ApiEndpoint } from '@modules/base/swagger/presentation/decorator';

import { Body, Controller, Delete, Get, Post, Put } from '@nestjs/common';

import { EDUCATION_MESSAGES as MSG } from '../../domain/constant';
import {
  addGuardianEndpoint,
  deleteExamEndpoint,
  deleteGuardianEndpoint,
  getProfileEndpoint,
  listExamsEndpoint,
  listGuardiansEndpoint,
  listProgressEndpoint,
  saveExamEndpoint,
  saveProfileEndpoint,
  saveProgressEndpoint,
  updateGuardianEndpoint,
} from '../../use-case/config';
import {
  AddGuardianRequestDto,
  ExamResponseDto,
  GuardianAccessRequestDto,
  GuardianResponseDto,
  ProgressReportResponseDto,
  SaveExamRequestDto,
  SaveProgressReportRequestDto,
  SaveStudentProfileRequestDto,
  StudentProfileResponseDto,
} from '../../use-case/dto';
import { StudentRecordService } from '../../use-case/service';
import { EducationStaff } from '../decorator';

import { ok } from './education-response.util';

type One<T> = Promise<UnifiedGetResponse<T>>;

@Controller('education/students/:contactId')
@EducationStaff()
export class StudentRecordController {
  constructor(private readonly records: StudentRecordService) {}

  @Get('profile')
  @ApiEndpoint(getProfileEndpoint())
  async profile(
    @IdParam('contactId') contactId: string
  ): One<StudentProfileResponseDto> {
    return ok(await this.records.profile(contactId), MSG.PROFILE_LOADED);
  }

  @Put('profile')
  @ApiEndpoint(saveProfileEndpoint())
  async saveProfile(
    @IdParam('contactId') contactId: string,
    @Body() body: SaveStudentProfileRequestDto
  ): One<StudentProfileResponseDto> {
    return ok(
      await this.records.saveProfile(contactId, body),
      MSG.PROFILE_SAVED
    );
  }

  @Get('exams')
  @ApiEndpoint(listExamsEndpoint())
  async exams(@IdParam('contactId') contactId: string): One<ExamResponseDto[]> {
    return ok(await this.records.exams(contactId), MSG.EXAMS_LOADED);
  }

  @Post('exams')
  @ApiEndpoint(saveExamEndpoint())
  async addExam(
    @IdParam('contactId') contactId: string,
    @Body() body: SaveExamRequestDto
  ): One<ExamResponseDto> {
    return ok(await this.records.saveExam(contactId, body), MSG.EXAM_SAVED);
  }

  @Put('exams/:examId')
  @ApiEndpoint(saveExamEndpoint())
  async updateExam(
    @IdParam('contactId') contactId: string,
    @IdParam('examId') examId: string,
    @Body() body: SaveExamRequestDto
  ): One<ExamResponseDto> {
    return ok(
      await this.records.saveExam(contactId, body, examId),
      MSG.EXAM_SAVED
    );
  }

  @Delete('exams/:examId')
  @ApiEndpoint(deleteExamEndpoint())
  async deleteExam(
    @IdParam('contactId') contactId: string,
    @IdParam('examId') examId: string
  ): One<null> {
    await this.records.deleteExam(contactId, examId);
    return ok(null, MSG.EXAM_DELETED);
  }

  @Get('guardians')
  @ApiEndpoint(listGuardiansEndpoint())
  async guardians(
    @IdParam('contactId') contactId: string
  ): One<GuardianResponseDto[]> {
    return ok(await this.records.guardians(contactId), MSG.GUARDIANS_LOADED);
  }

  @Post('guardians')
  @ApiEndpoint(addGuardianEndpoint())
  async addGuardian(
    @IdParam('contactId') contactId: string,
    @Body() body: AddGuardianRequestDto
  ): One<GuardianResponseDto> {
    return ok(
      await this.records.addGuardian(contactId, body),
      MSG.GUARDIAN_SAVED
    );
  }

  @Put('guardians/:linkId')
  @ApiEndpoint(updateGuardianEndpoint())
  async updateGuardian(
    @IdParam('contactId') contactId: string,
    @IdParam('linkId') linkId: string,
    @Body() body: GuardianAccessRequestDto
  ): One<GuardianResponseDto> {
    return ok(
      await this.records.updateGuardian(contactId, linkId, body),
      MSG.GUARDIAN_SAVED
    );
  }

  @Delete('guardians/:linkId')
  @ApiEndpoint(deleteGuardianEndpoint())
  async deleteGuardian(
    @IdParam('contactId') contactId: string,
    @IdParam('linkId') linkId: string
  ): One<null> {
    await this.records.deleteGuardian(contactId, linkId);
    return ok(null, MSG.GUARDIAN_DELETED);
  }

  @Get('progress-reports')
  @ApiEndpoint(listProgressEndpoint())
  async progress(
    @IdParam('contactId') contactId: string
  ): One<ProgressReportResponseDto[]> {
    return ok(
      await this.records.progressReports(contactId),
      MSG.PROGRESS_LOADED
    );
  }

  @Post('progress-reports')
  @ApiEndpoint(saveProgressEndpoint())
  async addProgress(
    @IdParam('contactId') contactId: string,
    @Body() body: SaveProgressReportRequestDto
  ): One<ProgressReportResponseDto> {
    return ok(
      await this.records.saveProgress(contactId, body),
      MSG.PROGRESS_SAVED
    );
  }

  @Put('progress-reports/:reportId')
  @ApiEndpoint(saveProgressEndpoint())
  async updateProgress(
    @IdParam('contactId') contactId: string,
    @IdParam('reportId') reportId: string,
    @Body() body: SaveProgressReportRequestDto
  ): One<ProgressReportResponseDto> {
    return ok(
      await this.records.saveProgress(contactId, body, reportId),
      MSG.PROGRESS_SAVED
    );
  }
}
