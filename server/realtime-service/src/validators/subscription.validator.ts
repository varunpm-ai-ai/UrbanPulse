import { z } from 'zod';
import { SubscriptionChannel } from '../types/events.types';
import { InvalidSubscriptionError } from '../errors/validation.error';

const subscriptionChannelEnum = z.nativeEnum(SubscriptionChannel);

export class SubscriptionValidator {
  public static validateChannels(input: any): SubscriptionChannel[] {
    const rawChannels = Array.isArray(input) ? input : [input];
    
    if (rawChannels.length === 0) {
      throw new InvalidSubscriptionError('Subscription request must contain at least one valid channel.');
    }

    const validatedChannels: SubscriptionChannel[] = [];

    for (const ch of rawChannels) {
      const result = subscriptionChannelEnum.safeParse(ch);
      if (!result.success) {
        throw new InvalidSubscriptionError(`Invalid channel '${ch}'. Allowed channels: ${Object.values(SubscriptionChannel).join(', ')}`);
      }
      validatedChannels.push(result.data);
    }

    return Array.from(new Set(validatedChannels)); // De-duplicate
  }
}
