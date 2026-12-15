import { lookup } from 'node:dns/promises';

import { isPrivateAddress } from '@modules/base/core/domain/util';
import {
  ENVIRONMENT_CONFIG_KEY,
  Environment,
} from '@modules/base/core/infra/config';

import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import {
  INSURANCE_ERROR_MAX_LENGTH,
  INSURANCE_TIMEOUT_MS,
} from '../../domain/constant';
import {
  EligibilityQuery,
  EligibilityResult,
  InsuranceEndpoint,
  InsuranceGatewayPort,
  PrescriptionSubmission,
} from '../../domain/interface';
import { readEligibility, readTrackingCode } from '../../domain/util';

/**
 * The JSON contract of the insurance bridge (28.14). Access to the insurers'
 * systems (Tamin, Salamat, armed forces, supplementary insurers) is granted
 * only to certified software, so a bridge that holds that access serves:
 *   POST {base}/eligibility    { insurer, nationalCode, centerCode }
 *                              -> { covered, planName, coverPercent, validUntil, message }
 *   POST {base}/prescriptions  { insurer, nationalCode, centerCode, doctorCode, items, note };
 *                              Idempotency-Key header -> { trackingCode }
 * Private addresses are refused unless CLINIC_LINK_ALLOW_PRIVATE_ENDPOINT is
 * true; redirects are not followed.
 */
@Injectable()
export class HttpJsonInsuranceGateway implements InsuranceGatewayPort {
  private readonly allowPrivate: boolean;

  constructor(config: ConfigService) {
    this.allowPrivate = config.getOrThrow<Environment>(
      ENVIRONMENT_CONFIG_KEY
    ).clinicLink.allowPrivateEndpoint;
  }

  async checkEligibility(
    endpoint: InsuranceEndpoint,
    query: EligibilityQuery
  ): Promise<EligibilityResult> {
    const body = await this.post(endpoint, '/eligibility', {
      ...query,
      centerCode: endpoint.centerCode,
    });
    return readEligibility(body);
  }

  async submitPrescription(
    endpoint: InsuranceEndpoint,
    prescription: PrescriptionSubmission
  ): Promise<string> {
    const { idempotencyKey, ...rest } = prescription;
    const body = await this.post(
      endpoint,
      '/prescriptions',
      { ...rest, centerCode: endpoint.centerCode },
      { 'idempotency-key': idempotencyKey }
    );
    const trackingCode = readTrackingCode(body);
    if (!trackingCode) throw new Error('The bridge sent no trackingCode');
    return trackingCode;
  }

  private async post(
    endpoint: InsuranceEndpoint,
    path: string,
    payload: object,
    headers: Record<string, string> = {}
  ): Promise<unknown> {
    const url = new URL(`${endpoint.baseUrl.replace(/\/+$/, '')}${path}`);
    await this.assertReachable(url);
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        accept: 'application/json',
        'content-type': 'application/json',
        ...(endpoint.apiToken
          ? { authorization: `Bearer ${endpoint.apiToken}` }
          : {}),
        ...headers,
      },
      body: JSON.stringify(payload),
      redirect: 'manual',
      signal: AbortSignal.timeout(INSURANCE_TIMEOUT_MS),
    });
    if (!response.ok) {
      const detail = await response.text().catch(() => '');
      throw new Error(
        `HTTP ${response.status} ${detail}`.slice(0, INSURANCE_ERROR_MAX_LENGTH)
      );
    }
    return response.json().catch(() => null);
  }

  private async assertReachable(url: URL): Promise<void> {
    if (this.allowPrivate) return;
    const addresses = await lookup(url.hostname, { all: true });
    if (addresses.some(entry => isPrivateAddress(entry.address))) {
      throw new Error('The bridge resolves to a private address');
    }
  }
}
