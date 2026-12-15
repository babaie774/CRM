import { ApiProperty } from '@nestjs/swagger';

import {
  Installment,
  Invoice,
  InvoiceItem,
  Payment,
  PaymentAllocation,
} from '../../domain/entity';
import {
  InvoiceKind,
  InvoiceStatus,
  PaymentDirection,
  PaymentMethod,
} from '../../domain/enum';

const OPEN_INVOICE = [InvoiceStatus.ISSUED, InvoiceStatus.PARTIALLY_PAID];

export class InvoiceResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty({ enum: InvoiceKind }) kind!: InvoiceKind;
  @ApiProperty() number!: number;
  @ApiProperty({ enum: InvoiceStatus }) status!: InvoiceStatus;
  @ApiProperty() contactId!: string;
  @ApiProperty({ nullable: true }) contactName!: string | null;
  @ApiProperty({ nullable: true }) serviceContactId!: string | null;
  @ApiProperty({ nullable: true }) serviceContactName!: string | null;
  @ApiProperty() issueDate!: string;
  @ApiProperty({ nullable: true }) dueDate!: string | null;
  @ApiProperty({ nullable: true }) validUntil!: string | null;
  @ApiProperty() version!: number;
  @ApiProperty({ nullable: true }) previousVersionId!: string | null;
  @ApiProperty({ nullable: true }) sourceQuoteId!: string | null;
  @ApiProperty() subtotal!: number;
  @ApiProperty() discountTotal!: number;
  @ApiProperty() taxTotal!: number;
  @ApiProperty() total!: number;
  @ApiProperty() paidTotal!: number;
  @ApiProperty() balance!: number;
  @ApiProperty() isOverdue!: boolean;
  @ApiProperty({ nullable: true }) notes!: string | null;
  @ApiProperty({ nullable: true }) cancelReason!: string | null;
  @ApiProperty() ownerUserId!: string;
  @ApiProperty({
    description: 'Waits for a manager to approve the discount (09.04).',
  })
  needsDiscountApproval!: boolean;
  @ApiProperty({ nullable: true }) discountApprovedBy!: string | null;
  @ApiProperty({ nullable: true }) issuedAt!: string | null;
  @ApiProperty() createdAt!: string;

  static fromEntity(
    invoice: Invoice,
    names: Map<string, string>,
    today: string
  ): InvoiceResponseDto {
    return {
      id: invoice.id,
      kind: invoice.kind,
      number: invoice.number,
      status: invoice.status,
      contactId: invoice.contactId,
      contactName: names.get(invoice.contactId) ?? null,
      serviceContactId: invoice.serviceContactId,
      serviceContactName: invoice.serviceContactId
        ? (names.get(invoice.serviceContactId) ?? null)
        : null,
      issueDate: invoice.issueDate,
      dueDate: invoice.dueDate,
      validUntil: invoice.validUntil,
      version: invoice.version,
      previousVersionId: invoice.previousVersionId,
      sourceQuoteId: invoice.sourceQuoteId,
      subtotal: invoice.subtotal,
      discountTotal: invoice.discountTotal,
      taxTotal: invoice.taxTotal,
      total: invoice.total,
      paidTotal: invoice.paidTotal,
      balance: invoice.total - invoice.paidTotal,
      isOverdue:
        OPEN_INVOICE.includes(invoice.status) &&
        invoice.dueDate !== null &&
        invoice.dueDate < today,
      notes: invoice.notes,
      cancelReason: invoice.cancelReason,
      ownerUserId: invoice.ownerUserId,
      needsDiscountApproval: invoice.needsDiscountApproval,
      discountApprovedBy: invoice.discountApprovedBy,
      issuedAt: invoice.issuedAt?.toISOString() ?? null,
      createdAt: invoice.createdAt.toISOString(),
    };
  }
}

export class InvoiceItemResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty({ nullable: true }) productId!: string | null;
  @ApiProperty() description!: string;
  @ApiProperty({ nullable: true }) unit!: string | null;
  @ApiProperty() quantity!: number;
  @ApiProperty() unitPrice!: number;
  @ApiProperty() discountAmount!: number;
  @ApiProperty() taxRate!: number;
  @ApiProperty() taxAmount!: number;
  @ApiProperty() lineTotal!: number;
  @ApiProperty() position!: number;

  static fromEntity(item: InvoiceItem): InvoiceItemResponseDto {
    return {
      id: item.id,
      productId: item.productId,
      description: item.description,
      unit: item.unit,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      discountAmount: item.discountAmount,
      taxRate: item.taxRate,
      taxAmount: item.taxAmount,
      lineTotal: item.lineTotal,
      position: item.position,
    };
  }
}

export class PaymentResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() contactId!: string;
  @ApiProperty({ nullable: true }) contactName!: string | null;
  @ApiProperty({ enum: PaymentDirection }) direction!: PaymentDirection;
  @ApiProperty() amount!: number;
  @ApiProperty({ enum: PaymentMethod }) method!: PaymentMethod;
  @ApiProperty() paidAt!: string;
  @ApiProperty({ nullable: true }) reference!: string | null;
  @ApiProperty({ nullable: true }) note!: string | null;
  @ApiProperty() allocatedAmount!: number;
  @ApiProperty() unallocatedAmount!: number;
  @ApiProperty() createdAt!: string;

  static fromEntity(
    payment: Payment,
    names: Map<string, string>
  ): PaymentResponseDto {
    return {
      id: payment.id,
      contactId: payment.contactId,
      contactName: names.get(payment.contactId) ?? null,
      direction: payment.direction,
      amount: payment.amount,
      method: payment.method,
      paidAt: payment.paidAt.toISOString(),
      reference: payment.reference,
      note: payment.note,
      allocatedAmount: payment.allocatedAmount,
      unallocatedAmount: payment.amount - payment.allocatedAmount,
      createdAt: payment.createdAt.toISOString(),
    };
  }
}

/** A payment settled against the invoice, with the payment fields flattened. */
export class InvoicePaymentResponseDto {
  @ApiProperty() allocationId!: string;
  @ApiProperty() paymentId!: string;
  @ApiProperty() amount!: number;
  @ApiProperty({ enum: PaymentMethod, nullable: true })
  paymentMethod!: PaymentMethod | null;
  @ApiProperty({ nullable: true }) paymentPaidAt!: string | null;
  @ApiProperty({ nullable: true }) paymentReference!: string | null;

  static fromEntity(
    allocation: PaymentAllocation,
    payment: Payment | undefined
  ): InvoicePaymentResponseDto {
    return {
      allocationId: allocation.id,
      paymentId: allocation.paymentId,
      amount: allocation.amount,
      paymentMethod: payment?.method ?? null,
      paymentPaidAt: payment?.paidAt.toISOString() ?? null,
      paymentReference: payment?.reference ?? null,
    };
  }
}

export class InstallmentResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() invoiceId!: string;
  @ApiProperty() dueDate!: string;
  @ApiProperty() amount!: number;
  @ApiProperty() paidAmount!: number;
  @ApiProperty() isPaid!: boolean;
  @ApiProperty() isOverdue!: boolean;

  static fromEntity(row: Installment, today: string): InstallmentResponseDto {
    const isPaid = row.paidAmount >= row.amount;
    return {
      id: row.id,
      invoiceId: row.invoiceId,
      dueDate: row.dueDate,
      amount: row.amount,
      paidAmount: row.paidAmount,
      isPaid,
      isOverdue: !isPaid && row.dueDate < today,
    };
  }
}

export class StatementRowResponseDto {
  @ApiProperty({ example: '2026-12-14' }) date!: string;
  @ApiProperty({ enum: ['invoice', 'receipt', 'refund'] }) rowType!:
    'invoice' | 'receipt' | 'refund';
  @ApiProperty() documentId!: string;
  @ApiProperty({ nullable: true }) invoiceNumber!: number | null;
  @ApiProperty({ description: 'What the contact owes from this row.' })
  debit!: number;
  @ApiProperty({ description: 'What the contact paid in this row.' })
  credit!: number;
  @ApiProperty({
    description: 'Running balance; positive means the contact owes.',
  })
  balance!: number;
}

export class InvoiceSummaryResponseDto {
  @ApiProperty() outstandingAmount!: number;
  @ApiProperty() overdueAmount!: number;
  @ApiProperty() overdueCount!: number;
  @ApiProperty() receivedThisMonthAmount!: number;
  @ApiProperty() openQuoteCount!: number;
  @ApiProperty() openQuoteAmount!: number;
}
