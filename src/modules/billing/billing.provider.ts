import { Injectable } from '@nestjs/common';

/** DI token for the active billing provider. */
export const BILLING_PROVIDER = Symbol('BILLING_PROVIDER');

/**
 * The billing-provider seam. Domain code depends on this contract, never on a
 * vendor SDK. A Stripe adapter implements the same interface and is selected by
 * configuration; today only the manual provider ships.
 */
export interface BillingProvider {
  /** Stable provider id stored on the subscription row. */
  readonly name: string;
  /** False when this provider cannot take a card payment (manual assignment). */
  readonly supportsCheckout: boolean;
}

/** Default provider: a platform administrator assigns plans by hand. */
@Injectable()
export class ManualBillingProvider implements BillingProvider {
  readonly name = 'manual';
  readonly supportsCheckout = false;
}
