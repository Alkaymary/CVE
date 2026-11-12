import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { Roles } from '../auth/decorators';
import { DeliveryChannel } from './delivery-outbox.entity';
import { DeliveryService } from './delivery.service';
import { EmailService, type EmailSubscriptionInput } from './email.service';
import { TelegramService, type TelegramSubscriptionInput } from './telegram.service';
import { TelegramBotService, type TelegramBotInput } from './telegram-bot.service';
import { OutboxService } from './outbox.service';
import { listWebhookEvents } from './webhook-events';

interface WebhookSubscriptionBody {
  name?: string;
  url?: string;
  events?: string[];
}

interface TelegramTestBody {
  template?: unknown;
}

function channelQuery(value?: string): DeliveryChannel | undefined {
  if (!value) return undefined;
  if (
    value === DeliveryChannel.Email ||
    value === DeliveryChannel.Telegram ||
    value === DeliveryChannel.HttpWebhook
  ) {
    return value;
  }
  throw new BadRequestException('channel must be email, telegram or http-webhook');
}

/** Operator-facing API for webhook and email integrations (platform administration). */
@Roles('admin')
@Controller('delivery')
export class DeliveryController {
  constructor(
    private readonly delivery: DeliveryService,
    private readonly outbox: OutboxService,
    private readonly email: EmailService,
    private readonly telegram: TelegramService,
    private readonly telegramBots: TelegramBotService,
  ) {}

  /** Public event names, payload schemas, and examples for integration builders. */
  @Get('events')
  events() {
    return listWebhookEvents();
  }

  /** Register a webhook. The signing secret is returned exactly once. */
  @Post('subscriptions')
  create(@Body() body: WebhookSubscriptionBody) {
    return this.delivery.create({
      name: body.name ?? '',
      url: body.url ?? '',
      events: body.events,
    });
  }

  @Get('subscriptions')
  list() {
    return this.delivery.list();
  }

  @Get('subscriptions/:id')
  get(@Param('id', ParseIntPipe) id: number) {
    return this.delivery.get(id);
  }

  @Patch('subscriptions/:id')
  update(@Param('id', ParseIntPipe) id: number, @Body() body: WebhookSubscriptionBody) {
    return this.delivery.update(id, body);
  }

  @Post('subscriptions/:id/enable')
  enable(@Param('id', ParseIntPipe) id: number) {
    return this.delivery.setActive(id, true);
  }

  @Post('subscriptions/:id/disable')
  disable(@Param('id', ParseIntPipe) id: number) {
    return this.delivery.setActive(id, false);
  }

  @Post('subscriptions/:id/test')
  test(@Param('id', ParseIntPipe) id: number) {
    return this.delivery.test(id);
  }

  @Post('subscriptions/:id/rotate-secret')
  rotateSecret(@Param('id', ParseIntPipe) id: number) {
    return this.delivery.rotateSecret(id);
  }

  @Delete('subscriptions/:id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.delivery.remove(id);
  }

  @Get('email/status')
  emailStatus() {
    return this.email.status();
  }

  @Post('email-subscriptions')
  createEmail(@Body() body: EmailSubscriptionInput) {
    return this.email.create(body);
  }

  @Get('email-subscriptions')
  listEmail() {
    return this.email.list();
  }

  @Get('email-subscriptions/:id')
  getEmail(@Param('id', ParseIntPipe) id: number) {
    return this.email.get(id);
  }

  @Patch('email-subscriptions/:id')
  updateEmail(@Param('id', ParseIntPipe) id: number, @Body() body: EmailSubscriptionInput) {
    return this.email.update(id, body);
  }

  @Post('email-subscriptions/:id/enable')
  enableEmail(@Param('id', ParseIntPipe) id: number) {
    return this.email.setActive(id, true);
  }

  @Post('email-subscriptions/:id/disable')
  disableEmail(@Param('id', ParseIntPipe) id: number) {
    return this.email.setActive(id, false);
  }

  @Post('email-subscriptions/:id/test')
  testEmail(@Param('id', ParseIntPipe) id: number) {
    return this.email.test(id);
  }

  @Delete('email-subscriptions/:id')
  removeEmail(@Param('id', ParseIntPipe) id: number) {
    return this.email.remove(id);
  }

  @Get('telegram/status')
  telegramStatus() {
    return this.telegram.status();
  }

  @Post('telegram-subscriptions')
  createTelegram(@Body() body: TelegramSubscriptionInput) {
    return this.telegram.create(body);
  }

  @Post('telegram-bots')
  createTelegramBot(@Body() body: TelegramBotInput) {
    return this.telegramBots.create(body);
  }

  @Get('telegram-bots')
  listTelegramBots() {
    return this.telegramBots.list();
  }

  @Post('telegram-bots/:id/verify')
  verifyTelegramBot(@Param('id', ParseIntPipe) id: number) {
    return this.telegramBots.verify(id);
  }

  @Get('telegram-subscriptions')
  listTelegram() {
    return this.telegram.list();
  }

  @Get('telegram-subscriptions/:id')
  getTelegram(@Param('id', ParseIntPipe) id: number) {
    return this.telegram.get(id);
  }

  @Patch('telegram-subscriptions/:id')
  updateTelegram(@Param('id', ParseIntPipe) id: number, @Body() body: TelegramSubscriptionInput) {
    return this.telegram.update(id, body);
  }

  @Post('telegram-subscriptions/:id/enable')
  enableTelegram(@Param('id', ParseIntPipe) id: number) {
    return this.telegram.setActive(id, true);
  }

  @Post('telegram-subscriptions/:id/disable')
  disableTelegram(@Param('id', ParseIntPipe) id: number) {
    return this.telegram.setActive(id, false);
  }

  @Post('telegram-subscriptions/:id/test')
  testTelegram(@Param('id', ParseIntPipe) id: number, @Body() body: TelegramTestBody = {}) {
    return this.telegram.test(id, body.template);
  }

  @Delete('telegram-subscriptions/:id')
  removeTelegram(@Param('id', ParseIntPipe) id: number) {
    return this.telegram.remove(id);
  }

  /** Newest-first delivery log, optionally narrowed to one subscription or channel. */
  @Get('deliveries')
  history(
    @Query('subscriptionId') subscriptionId?: string,
    @Query('limit') limit?: string,
    @Query('channel') channel?: string,
  ) {
    return this.outbox.history(
      subscriptionId ? Number(subscriptionId) : undefined,
      limit ? Number(limit) : undefined,
      channelQuery(channel),
    );
  }

  @Get('stats')
  stats(@Query('channel') channel?: string) {
    return this.outbox.stats(channelQuery(channel));
  }

  /** Put a message that exhausted its retries back on the queue. */
  @Post('deliveries/:deliveryId/retry')
  retry(@Param('deliveryId') deliveryId: string) {
    return this.outbox.retryNow(deliveryId).then((retried) => ({ retried }));
  }
}