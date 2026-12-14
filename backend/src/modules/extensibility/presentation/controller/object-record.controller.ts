import { IdParam } from '@modules/base/core/presentation/decorator';
import { Many, ok, okPage, One } from '@modules/base/response/use-case/factory';
import { ApiEndpoint } from '@modules/base/swagger/presentation/decorator';

import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { EXTENSIBILITY_MESSAGES as MSG } from '../../domain/constant';
import {
  deleteRecordEndpoint,
  getRecordEndpoint,
  listRecordsEndpoint,
  moveRecordEndpoint,
  saveRecordEndpoint,
} from '../../use-case/config';
import {
  MoveRecordRequestDto,
  ObjectRecordResponseDto,
  RecordQueryRequestDto,
  SaveRecordRequestDto,
} from '../../use-case/dto';
import { ObjectRecordService } from '../../use-case/service';

@ApiTags('Extensibility')
@Controller('extensibility/types/:key/records')
export class ObjectRecordController {
  constructor(private readonly records: ObjectRecordService) {}

  @Get()
  @ApiEndpoint(listRecordsEndpoint())
  async list(
    @Param('key') key: string,
    @Query() query: RecordQueryRequestDto
  ): Many<ObjectRecordResponseDto> {
    return okPage(
      await this.records.findPage(key, query, query.toPageRequest()),
      MSG.RECORDS_LOADED
    );
  }

  @Get(':id')
  @ApiEndpoint(getRecordEndpoint())
  async get(
    @Param('key') key: string,
    @IdParam() id: string
  ): One<ObjectRecordResponseDto> {
    return ok(await this.records.getOne(key, id), MSG.RECORD_LOADED);
  }

  @Post()
  @ApiEndpoint(saveRecordEndpoint())
  async create(
    @Param('key') key: string,
    @Body() body: SaveRecordRequestDto
  ): One<ObjectRecordResponseDto> {
    return ok(await this.records.create(key, body), MSG.RECORD_SAVED, true);
  }

  @Put(':id')
  @ApiEndpoint(saveRecordEndpoint())
  async update(
    @Param('key') key: string,
    @IdParam() id: string,
    @Body() body: SaveRecordRequestDto
  ): One<ObjectRecordResponseDto> {
    return ok(await this.records.update(key, id, body), MSG.RECORD_SAVED);
  }

  @Patch(':id/state')
  @ApiEndpoint(moveRecordEndpoint())
  async move(
    @Param('key') key: string,
    @IdParam() id: string,
    @Body() body: MoveRecordRequestDto
  ): One<ObjectRecordResponseDto> {
    return ok(await this.records.move(key, id, body.state), MSG.RECORD_SAVED);
  }

  @Delete(':id')
  @ApiEndpoint(deleteRecordEndpoint())
  async remove(@Param('key') key: string, @IdParam() id: string): One<null> {
    await this.records.remove(key, id);
    return ok(null, MSG.RECORD_SAVED);
  }
}
