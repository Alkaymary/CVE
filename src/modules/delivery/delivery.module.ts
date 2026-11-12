import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { WebhookSubscriptionEntity } from './webhook-subscription.entity';
import { DeliveryOutboxEntity } from './delivery-outbox.entity';
import { DeliveryController } from './delivery.controller';
import { DeliveryService } from './delivery.service';
import { OutboxService } from './outbox.service';
import { OutboxWorker } from './outbox.worker';
import { HttpWebhookDestination } from './http-webhook.destination';
import { EmailDestination } from './email.destination';
import { EmailService } from './email.service';
import { EmailSubscriptionEntity } from './email-subscription.entity';
import { TelegramDestination } from './telegram.destination';
import { TelegramService } from './telegram.service';
import { TelegramSubscriptionEntity } from './telegram-subscription.entity';
import { WEBHOOK_URL_POLICY } from './webhook-url';
import { TelegramSecretBox } from './telegram-secret-box.service';
import { TelegramBotEntity } from './telegram-bot.entity';
import { TelegramBotService } from './telegram-bot.service';
import { EmailServerService } from './email-server.service';
import { WorkspaceEntity } from '../../core/entities/workspace.entity';
import { WorkspaceSmtpServerEntity } from '../../core/entities/workspace-smtp-server.entity';
import { BillingModule } from '../billing/billing.module';
import { WorkspaceSettingsModule } from '../workspace-settings/workspace-settings.module';

export {
  DeliveryController,
  DeliveryService,
  OutboxService,
  OutboxWorker,
  HttpWebhookDestination,
  EmailDestination,
  EmailService,
  EmailServerService,
  TelegramDestination,
  TelegramService,
  TelegramSecretBox,
  TelegramBotService,
};
export * from './delivery-destination';
export * from './webhook-signing';
export * from './webhook-url';
export * from './webhook-subscription.entity';
export * from './webhook-events';
export * from './email-subscription.entity';
export * from './telegram-subscription.entity';
export * from './delivery-outbox.entity';

/**
 * Assembles the integration layer.
 *
 * The module owns its own repository classes rather than expecting `TypeOrmModule.forRoot`
 * to have auto-registered them, so it works whether entities are auto-registered or
 * explicitly listed in `app.module.ts` — the two differ between environments.
 *
 * The URL policy is provided from config once and shared by both the registration path and
 * the transport. They must agree: a subscription accepted under a lax policy but enforced
 * under a strict one looks like a broken integration, and the reverse is an SSRF hole.
 */
@Module({
  imports: [
    ConfigModule,
    WorkspaceSettingsModule,
    BillingModule,
    TypeOrmModule.forFeature([
      WebhookSubscriptionEntity,
      EmailSubscriptionEntity,
      TelegramSubscriptionEntity,
      TelegramBotEntity,
      WorkspaceSmtpServerEntity,
      WorkspaceEntity,
      DeliveryOutboxEntity,
    ]),
  ],
  controllers: [DeliveryController],
  providers: [
    {
      provide: WEBHOOK_URL_POLICY,
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        allowPrivateAddresses: config.get<boolean>('delivery.allowPrivateAddresses') ?? false,
      }),
    },
    DeliveryService,
    OutboxService,
    OutboxWorker,
    HttpWebhookDestination,
    EmailDestination,
    EmailService,
    EmailServerService,
    TelegramDestination,
    TelegramService,
    TelegramSecretBox,
    TelegramBotService,
  ],
  exports: [DeliveryService, EmailService, EmailServerService, TelegramService, TelegramBotService, OutboxService, OutboxWorker, WEBHOOK_URL_POLICY],
})
export class DeliveryModule {}
