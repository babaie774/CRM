import { TENANT_WIDE_ROLES } from '@modules/base/auth/domain/constant';
import { RoleType, AccessSection } from '@modules/base/auth/domain/enum';
import { Roles, AccessArea } from '@modules/base/auth/presentation/decorator';
import {
  UnifiedGetResponse,
  UnifiedPaginatedResponse,
} from '@modules/base/response/domain/interface';
import {
  GetResponseFactory,
  PaginatedResponseFactory,
} from '@modules/base/response/use-case/factory';
import { ApiEndpoint } from '@modules/base/swagger/presentation/decorator';

import {
  Body,
  Controller,
  Delete,
  Get,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { CATALOG_MESSAGES } from '../../domain/constant';
import {
  deleteProductEndpoint,
  listProductsEndpoint,
  productOptionsEndpoint,
  saveProductEndpoint,
} from '../../use-case/config';
import {
  ProductListQueryRequestDto,
  ProductResponseDto,
  SaveProductRequestDto,
} from '../../use-case/dto';
import { ProductService } from '../../use-case/service';

const MANAGERS = TENANT_WIDE_ROLES;

@ApiTags('Products')
@Controller('products')
@AccessArea(AccessSection.PRODUCTS)
@Roles(RoleType.OWNER, RoleType.MANAGER, RoleType.AGENT)
export class ProductController {
  constructor(private readonly products: ProductService) {}

  @Get()
  @ApiEndpoint(listProductsEndpoint())
  async list(
    @Query() query: ProductListQueryRequestDto
  ): Promise<UnifiedPaginatedResponse<ProductResponseDto>> {
    const page = await this.products.findPage(query);
    return PaginatedResponseFactory.createPaginatedResponse({
      ...page,
      data: page.items.map(item => ProductResponseDto.fromEntity(item)),
      message: CATALOG_MESSAGES.LIST_LOADED,
    });
  }

  @Get('options')
  @ApiEndpoint(productOptionsEndpoint())
  async options(): Promise<UnifiedGetResponse<ProductResponseDto[]>> {
    const products = await this.products.findOptions();
    return GetResponseFactory.createGetResponse({
      data: products.map(item => ProductResponseDto.fromEntity(item)),
      message: CATALOG_MESSAGES.LIST_LOADED,
    });
  }

  @Post()
  @Roles(...MANAGERS)
  @ApiEndpoint(saveProductEndpoint())
  async create(
    @Body() body: SaveProductRequestDto
  ): Promise<UnifiedGetResponse<ProductResponseDto>> {
    return GetResponseFactory.createGetResponse({
      data: ProductResponseDto.fromEntity(await this.products.create(body)),
      message: CATALOG_MESSAGES.SAVED,
      status: HttpStatus.CREATED,
    });
  }

  @Put(':id')
  @Roles(...MANAGERS)
  @ApiEndpoint(saveProductEndpoint())
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: SaveProductRequestDto
  ): Promise<UnifiedGetResponse<ProductResponseDto>> {
    return GetResponseFactory.createGetResponse({
      data: ProductResponseDto.fromEntity(await this.products.update(id, body)),
      message: CATALOG_MESSAGES.SAVED,
    });
  }

  @Delete(':id')
  @Roles(...MANAGERS)
  @ApiEndpoint(deleteProductEndpoint())
  async remove(
    @Param('id', ParseUUIDPipe) id: string
  ): Promise<UnifiedGetResponse<null>> {
    await this.products.remove(id);
    return GetResponseFactory.createGetResponse({
      data: null,
      message: CATALOG_MESSAGES.DELETED,
    });
  }
}
