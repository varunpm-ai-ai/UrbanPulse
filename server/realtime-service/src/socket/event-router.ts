import { CustomSocket } from '../types/socket.types';
import { SubscriptionManager } from '../subscriptions/subscription-manager';
import { NavigationService } from '../services/navigation.service';
import { SocketRateLimiter } from '../middlewares/rate-limit.middleware';
import { logger } from '../utils/logger';

export class SocketEventRouter {
  /**
   * Binds incoming client socket events to corresponding domain handlers
   */
  public static registerEvents(socket: CustomSocket): void {
    // Channel Subscription
    socket.on('subscribe', async (channels, ack) => {
      try {
        SocketRateLimiter.checkRateLimit(socket);
        const subscribed = await SubscriptionManager.subscribe(socket, channels);
        if (typeof ack === 'function') {
          ack({ success: true, channels: subscribed });
        }
      } catch (err: any) {
        logger.warn('Error during socket channel subscription', { socketId: socket.id, error: err.message });
        socket.emit('error', { code: 'SUBSCRIPTION_ERROR', message: err.message });
        if (typeof ack === 'function') ack({ success: false, channels: [] });
      }
    });

    // Channel Unsubscription
    socket.on('unsubscribe', async (channels, ack) => {
      try {
        SocketRateLimiter.checkRateLimit(socket);
        const unsubscribed = await SubscriptionManager.unsubscribe(socket, channels);
        if (typeof ack === 'function') {
          ack({ success: true, channels: unsubscribed });
        }
      } catch (err: any) {
        logger.warn('Error during socket channel unsubscription', { socketId: socket.id, error: err.message });
        socket.emit('error', { code: 'UNSUBSCRIPTION_ERROR', message: err.message });
        if (typeof ack === 'function') ack({ success: false, channels: [] });
      }
    });

    // Start Navigation Session
    socket.on('start_navigation', async (payload, ack) => {
      try {
        SocketRateLimiter.checkRateLimit(socket);
        await NavigationService.startNavigation(socket, payload);
        if (typeof ack === 'function') ack({ success: true });
      } catch (err: any) {
        logger.error('Error starting navigation session', { socketId: socket.id, error: err.message });
        socket.emit('error', { code: 'NAVIGATION_START_ERROR', message: err.message });
        if (typeof ack === 'function') ack({ success: false, error: err.message });
      }
    });

    // Stop Navigation Session
    socket.on('stop_navigation', async (payload, ack) => {
      try {
        SocketRateLimiter.checkRateLimit(socket);
        await NavigationService.stopNavigation(socket, payload as any);
        if (typeof ack === 'function') ack({ success: true });
      } catch (err: any) {
        logger.error('Error stopping navigation session', { socketId: socket.id, error: err.message });
        socket.emit('error', { code: 'NAVIGATION_STOP_ERROR', message: err.message });
        if (typeof ack === 'function') ack({ success: false, error: err.message });
      }
    });

    // Pause Navigation Session
    socket.on('pause_navigation', async (payload, ack) => {
      try {
        SocketRateLimiter.checkRateLimit(socket);
        await NavigationService.pauseNavigation(socket, payload.navigationId);
        if (typeof ack === 'function') ack({ success: true });
      } catch (err: any) {
        if (typeof ack === 'function') ack({ success: false, error: err.message });
      }
    });

    // Resume Navigation Session
    socket.on('resume_navigation', async (payload, ack) => {
      try {
        SocketRateLimiter.checkRateLimit(socket);
        await NavigationService.resumeNavigation(socket, payload.navigationId);
        if (typeof ack === 'function') ack({ success: true });
      } catch (err: any) {
        if (typeof ack === 'function') ack({ success: false, error: err.message });
      }
    });
  }
}
