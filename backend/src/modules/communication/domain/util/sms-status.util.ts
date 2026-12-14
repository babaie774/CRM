import { MessageStatus } from '../enum';
import { SmsGatewayResult } from '../interface';

/** Log status for a gateway answer: no provider = skipped. */
export const smsStatusOf = (result: SmsGatewayResult): MessageStatus => {
  if (!result.isConfigured) return MessageStatus.SKIPPED;
  return result.isSent ? MessageStatus.SENT : MessageStatus.FAILED;
};
