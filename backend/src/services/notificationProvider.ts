import fs from 'fs';
import { cert, getApps, initializeApp, ServiceAccount } from 'firebase-admin/app';
import { getMessaging } from 'firebase-admin/messaging';
import { env } from '../config/env';

export interface PushAlertPayload {
  topic: string;
  regionId: string;
  regionName: string;
  category: string;
  title: string;
  body: string;
  updatedAtDisplay: string;
  shortActionId: string;
  shortActionAceh: string;
  shortActionGayo: string;
}

/**
 * Modular NotificationProvider interface (Lampiran Bagian 10 angka 5).
 * Default production adapter uses Firebase Cloud Messaging (permitted by committee),
 * and can be swapped cleanly with open-source alternatives (e.g., ntfy / UnifiedPush).
 */
export interface NotificationProvider {
  readonly providerName: string;
  sendTopicAlert(payload: PushAlertPayload): Promise<{ delivered: boolean; detail: string }>;
}

class LogOnlyNotificationProvider implements NotificationProvider {
  readonly providerName = 'log-only (FCM credentials not configured)';

  async sendTopicAlert(payload: PushAlertPayload): Promise<{ delivered: boolean; detail: string }> {
    console.log(
      `[Notification:${this.providerName}] Topic=${payload.topic} Title="${payload.title}" Body="${payload.body}"`
    );
    return {
      delivered: false,
      detail: 'Logged locally (configure FIREBASE_SERVICE_ACCOUNT_PATH or BASE64 to enable FCM)',
    };
  }
}

class FcmNotificationProvider implements NotificationProvider {
  readonly providerName = 'firebase-cloud-messaging';

  async sendTopicAlert(payload: PushAlertPayload): Promise<{ delivered: boolean; detail: string }> {
    const messageId = await getMessaging().send({
      topic: payload.topic,
      notification: {
        title: payload.title,
        body: payload.body,
      },
      android: {
        priority: 'high',
        notification: {
          channelId: 'siaga_gampong_alerts',
          sound: 'default',
        },
      },
      data: {
        regionId: payload.regionId,
        regionName: payload.regionName,
        category: payload.category,
        updatedAtDisplay: payload.updatedAtDisplay,
        shortActionId: payload.shortActionId,
        shortActionAceh: payload.shortActionAceh,
        shortActionGayo: payload.shortActionGayo,
        source: 'MAGMA Indonesia, PVMBG',
        disclaimer: 'Aplikasi ini bukan kanal peringatan resmi PVMBG.',
      },
    });

    return {
      delivered: true,
      detail: `FCM messageId=${messageId}`,
    };
  }
}

function createNotificationProvider(): NotificationProvider {
  try {
    let serviceAccount: ServiceAccount | null = null;

    if (env.FIREBASE_SERVICE_ACCOUNT_BASE64) {
      const jsonStr = Buffer.from(env.FIREBASE_SERVICE_ACCOUNT_BASE64, 'base64').toString('utf8');
      serviceAccount = JSON.parse(jsonStr) as ServiceAccount;
    } else if (
      env.FIREBASE_SERVICE_ACCOUNT_PATH &&
      fs.existsSync(env.FIREBASE_SERVICE_ACCOUNT_PATH)
    ) {
      const jsonStr = fs.readFileSync(env.FIREBASE_SERVICE_ACCOUNT_PATH, 'utf8');
      serviceAccount = JSON.parse(jsonStr) as ServiceAccount;
    }

    if (serviceAccount) {
      if (getApps().length === 0) {
        initializeApp({
          credential: cert(serviceAccount),
        });
      }
      return new FcmNotificationProvider();
    }
  } catch (err) {
    console.warn('[Notification] Failed to initialize Firebase Admin, falling back to log-only:', err);
  }

  return new LogOnlyNotificationProvider();
}

export const notificationProvider: NotificationProvider = createNotificationProvider();
