import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';

import {
  DocDataReaderPort,
  RawItem,
  RawRecord,
  RawRow,
} from '../../domain/interface';

import {
  BUSINESS_SQL,
  CONTACT_SQL,
  CONTRACT_SQL,
  INVOICE_ITEMS_SQL,
  INVOICE_SQL,
} from './doc-data.sql';

const PERCENT = 100;
const num = (value: unknown): number => Number(value ?? 0);

interface ContractLine {
  description?: string;
  quantity?: number;
  unitPrice?: number;
  discountAmount?: number;
  taxRate?: number;
}

/** A contract keeps its lines as JSON; work out the same sums an invoice keeps. */
const contractItem = (line: ContractLine): RawItem => {
  const base =
    num(line.quantity) * num(line.unitPrice) - num(line.discountAmount);
  const tax = Math.round((base * num(line.taxRate)) / PERCENT);
  return {
    description: line.description ?? '',
    quantity: num(line.quantity),
    unitPrice: num(line.unitPrice),
    discountAmount: num(line.discountAmount),
    taxAmount: tax,
    lineTotal: base + tax,
  };
};

@Injectable()
export class DocDataReader implements DocDataReaderPort {
  constructor(
    @InjectDataSource() private readonly data: DataSource,
    private readonly context: RequestContextService
  ) {}

  async business(): Promise<RawRow> {
    const [row] = await this.rows(BUSINESS_SQL, []);
    return row ?? {};
  }

  async contact(id: string, ownerUserId?: string): Promise<RawRow | null> {
    const [row] = await this.rows(CONTACT_SQL, [id, ownerUserId ?? null]);
    return row ?? null;
  }

  async invoice(id: string, ownerUserId?: string): Promise<RawRecord | null> {
    const [row] = await this.rows(INVOICE_SQL, [id, ownerUserId ?? null]);
    if (!row) return null;
    const lines = await this.rows(INVOICE_ITEMS_SQL, [id]);
    return {
      row,
      contactId: (row.contact_id as string | null) ?? null,
      items: lines.map(line => ({
        description: String(line.description ?? ''),
        quantity: num(line.quantity),
        unitPrice: num(line.unit_price),
        discountAmount: num(line.discount_amount),
        taxAmount: num(line.tax_amount),
        lineTotal: num(line.line_total),
      })),
    };
  }

  async contract(id: string, ownerUserId?: string): Promise<RawRecord | null> {
    const [row] = await this.rows(CONTRACT_SQL, [id, ownerUserId ?? null]);
    if (!row) return null;
    const lines = Array.isArray(row.lines) ? (row.lines as ContractLine[]) : [];
    return {
      row,
      contactId: (row.contact_id as string | null) ?? null,
      items: lines.map(contractItem),
    };
  }

  private rows(sql: string, params: unknown[]): Promise<RawRow[]> {
    return this.data.query(sql, [this.context.getTenantId(), ...params]);
  }
}
