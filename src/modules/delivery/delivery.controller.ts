import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Query,
} from '@nestjs/common';
import { DeliveryService } from './delivery.service';
import { OutboxService } from './outbox.service';

/**
 * Operator-facing API for the integration layer.
 *
 * These endpoints exist so an integration can be registered and diagnosed without a
 * redeploy — the property that makes this layer reusable for systems nobody has named
 * yet. Delivery history in particular is the only way to answer "did the other side
 * actually get it?", which is the question an integration always ends up asking.
 */
/**
 * Mounted under the global `/api` prefix, so the controller path is `delivery` and the
 * public route is `/api/delivery/*`. Nest does not strip a duplicated segment, and every
 * other controller in this service follows the same convention.
 */
@Controller('delivery')
export class DeliveryController {
  constructor(
    private readonly delivery: DeliveryService,
    private readonly outbox: OutboxService,
  ) {}

  /**
   * Register a destination. The response carries the signing secret exactly once.
   *
   * This is a privileged operation: it decides where signed payloads about our corpus are
   * sent. Auth policy belongs to the deployment's existing guard chain, matching every
   * other mutating endpoint in this service.
   */
  @Post('subscriptions')
  create(@Body() body: { name?: string; url?: string; events?: string[] }) {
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

  @Post('subscriptions/:id/enable')
  enable(@Param('id', ParseIntPipe) id: number) {
    return this.delivery.setActive(id, true);
  }

  @Post('subscriptions/:id/disable')
  disable(@Param('id', ParseIntPipe) id: number) {
    return this.delivery.setActive(id, false);
  }

  @Delete('subscriptions/:id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.delivery.remove(id);
  }

  /** Newest-first delivery log, optionally narrowed to one subscription. */
  @Get('deliveries')
  history(
    @Query('subscriptionId') subscriptionId?: string,
    @Query('limit') limit?: string,
  ) {
    return this.outbox.history(
      subscriptionId ? Number(subscriptionId) : undefined,
      limit ? Number(limit) : undefined,
    );
  }

  @Get('stats')
  stats() {
    return this.outbox.stats();
  }

  /** Put a message that exhausted its retries back on the queue. */
  @Post('deliveries/:deliveryId/retry')
  retry(@Param('deliveryId') deliveryId: string) {
    return this.outbox.retryNow(deliveryId).then((retried) => ({ retried }));
  }
}