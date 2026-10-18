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
import { WEBHOOK_URL_POLICY } from './webhook-url';

export {
  DeliveryController,
  DeliveryService,
  OutboxService,
  OutboxWorker,
  HttpWebhookDestination,
};
export * from './delivery-destination';
export * from './webhook-signing';
export * from './webhook-url';
export * from './webhook-subscription.entity';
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
    TypeOrmModule.forFeature([WebhookSubscriptionEntity, DeliveryOutboxEntity]),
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
  ],
  exports: [DeliveryService, OutboxService, OutboxWorker, WEBHOOK_URL_POLICY],
})
export class DeliveryModule {}