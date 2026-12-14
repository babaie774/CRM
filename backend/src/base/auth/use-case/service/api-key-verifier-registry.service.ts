import { Injectable } from '@nestjs/common';

import { ApiKeyIdentity, ApiKeyVerifier } from '../../domain/interface';

/** Holds the API key verifier a business module registers; none = API keys off. */
@Injectable()
export class ApiKeyVerifierRegistry {
  private verifier: ApiKeyVerifier | null = null;

  register(verifier: ApiKeyVerifier): void {
    this.verifier = verifier;
  }

  verify(rawKey: string): Promise<ApiKeyIdentity | null> {
    return this.verifier ? this.verifier.verify(rawKey) : Promise.resolve(null);
  }
}
