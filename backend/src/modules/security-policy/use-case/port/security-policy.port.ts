/** Read by identity: whether owners and managers must use two-step sign-in (12.09). */
export interface SecurityPolicyPort {
  isTwoFactorRequiredForManagers(): Promise<boolean>;
}
export const SECURITY_POLICY_PORT = Symbol('SECURITY_POLICY_PORT');
