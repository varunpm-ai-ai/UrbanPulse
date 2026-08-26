import { eventBus } from '../events/event-bus';
import { SystemEventType, SubscriptionChannel, SystemNotificationPayload } from '../types/events.types';
import { EventPayloadValidator } from '../validators/event-payloads.validator';
import { logger } from '../utils/logger';

export class NotificationService {
  /**
   * Broadcasts a realtime notification to specified tenant or targeted user IDs
   */
  public static broadcastNotification(payload: SystemNotificationPayload): void {
    const validated = EventPayloadValidator.validate(SystemEventType.SYSTEM_NOTIFICATION, payload) as SystemNotificationPayload;

    eventBus.publish({
      channel: SubscriptionChannel.NOTIFICATIONS,
      type: SystemEventType.SYSTEM_NOTIFICATION,
      tenantId: validated.tenantId,
      payload: validated,
      targetUserIds: validated.targetUserIds,
    });

    logger.info('Broadcasted system notification', {
      notificationId: validated.notificationId,
      level: validated.level,
      tenantId: validated.tenantId,
      targetedUserCount: validated.targetUserIds?.length || 0,
    });
  }
}
