import { getOrders } from './orders';

const SUBSCRIPTION_PAYMENTS_KEY = 'ecocycle_demo_subscription_payments';

export interface SubscriptionPaymentRecord {
  id: string;
  userId: string;
  planId: string;
  planName: string;
  period: 'monthly' | 'yearly';
  amount: number;
  createdAt: string;
}

export interface PlatformFinanceSummary {
  salesCommission: number;
  subscriptionRevenue: number;
  totalRevenue: number;
  paidOrders: number;
  activeSubscriptions: number;
  subscriptionPayments: SubscriptionPaymentRecord[];
}

function readSubscriptionPayments(): SubscriptionPaymentRecord[] {
  try {
    return JSON.parse(localStorage.getItem(SUBSCRIPTION_PAYMENTS_KEY) || '[]') as SubscriptionPaymentRecord[];
  } catch {
    return [];
  }
}

export function recordDemoSubscriptionPayment(record: SubscriptionPaymentRecord) {
  const payments = readSubscriptionPayments();
  payments.unshift(record);
  localStorage.setItem(SUBSCRIPTION_PAYMENTS_KEY, JSON.stringify(payments));
  window.dispatchEvent(new CustomEvent('ecocycle-finance-update'));
}

export function getPlatformFinanceSummary(): PlatformFinanceSummary {
  const paidOrders = getOrders().filter((order) => order.status !== 'created');
  const salesCommission = paidOrders.reduce((sum, order) => sum + order.commission, 0);
  const subscriptionPayments = readSubscriptionPayments();
  const subscriptionRevenue = subscriptionPayments.reduce((sum, payment) => sum + payment.amount, 0);

  let activeSubscriptions = 0;
  try {
    const subscriptions = JSON.parse(localStorage.getItem('ecocycle_subscriptions') || '{}') as Record<string, { active?: boolean; expiresAt?: string }>;
    activeSubscriptions = Object.values(subscriptions).filter((subscription) =>
      subscription.active !== false && (!subscription.expiresAt || new Date(subscription.expiresAt) >= new Date())
    ).length;
  } catch {
    activeSubscriptions = 0;
  }

  return {
    salesCommission,
    subscriptionRevenue,
    totalRevenue: salesCommission + subscriptionRevenue,
    paidOrders: paidOrders.length,
    activeSubscriptions,
    subscriptionPayments,
  };
}
