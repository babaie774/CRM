import {
  ENVIRONMENT_CONFIG_KEY,
  Environment,
} from '@modules/base/core/infra/config';

import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import {
  LEAD_SOURCE_ERROR_MAX_LENGTH,
  META_GRAPH_HOST,
  META_GRAPH_VERSION,
  META_TIMEOUT_MS,
} from '../../domain/constant';
import { MetaLeadGatewayPort, MetaLeadResult } from '../../domain/interface';

const FIELDS = 'field_data,created_time,ad_name,form_id';

/**
 * Reads a lead ad answer from graph.facebook.com. MESSENGER_API_BASE_OVERRIDE
 * (dev only) sends the call to a mock under /meta, like the messengers.
 */
@Injectable()
export class MetaLeadGateway implements MetaLeadGatewayPort {
  private readonly host: string;

  constructor(config: ConfigService) {
    const override = config
      .getOrThrow<Environment>(ENVIRONMENT_CONFIG_KEY)
      .messenger.apiBaseOverride.replace(/\/$/, '');
    this.host = override ? `${override}/meta` : META_GRAPH_HOST;
  }

  async fetchLead(
    leadgenId: string,
    pageAccessToken: string
  ): Promise<MetaLeadResult> {
    const url = new URL(
      `${this.host}/${META_GRAPH_VERSION}/${encodeURIComponent(leadgenId)}`
    );
    url.searchParams.set('fields', FIELDS);
    url.searchParams.set('access_token', pageAccessToken);
    try {
      const response = await fetch(url, {
        redirect: 'error',
        signal: AbortSignal.timeout(META_TIMEOUT_MS),
      });
      const data = (await response.json().catch(() => ({}))) as Record<
        string,
        unknown
      >;
      if (!response.ok) {
        return {
          lead: null,
          error: JSON.stringify(data.error ?? response.status).slice(
            0,
            LEAD_SOURCE_ERROR_MAX_LENGTH
          ),
        };
      }
      return { lead: data, error: null };
    } catch (error) {
      return {
        lead: null,
        error: String(error).slice(0, LEAD_SOURCE_ERROR_MAX_LENGTH),
      };
    }
  }
}
