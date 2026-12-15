import { PortalNoticeKind } from '../../domain/constant';

export interface PortalNoticeInput {
  contactIds: string[];
  kind: PortalNoticeKind;
  title: string;
  body?: string;
  link?: string;
}

/** Other modules leave a notice for customers in the request tenant (21.08). */
export interface PortalNoticePort {
  notify(input: PortalNoticeInput): Promise<void>;
}

export const PORTAL_NOTICE_PORT = Symbol('PORTAL_NOTICE_PORT');
