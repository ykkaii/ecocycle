import type { UserSubscription } from '../types';
import { PREMIUM_PLANS } from '../data/premiumPlans';
import { recordDemoSubscriptionPayment } from './adminFinance';

const KEY = 'ecocycle_subscriptions';

function readAll(): Record<string, UserSubscription> {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '{}');
  } catch {
    return {};
  }
}

function writeAll(map: Record<string, UserSubscription>) {
  localStorage.setItem(KEY, JSON.stringify(map));
}

export function getSubscription(userId: string): UserSubscription | null {
  const sub = readAll()[userId];
  if (!sub) return null;
  if (sub.expiresAt && new Date(sub.expiresAt) < new Date()) {
    return { ...sub, active: false };
  }
  return sub;
}

export function setSubscription(
  userId: string,
  planId: string,
  period: 'monthly' | 'yearly'
): UserSubscription {
  const plan = PREMIUM_PLANS.find((p) => p.id === planId);
  const now = new Date();
  const expires = new Date(now);
  if (period === 'yearly') expires.setFullYear(expires.getFullYear() + 1);
  else expires.setMonth(expires.getMonth() + 1);

  const sub: UserSubscription = {
    planId,
    planName: plan?.name ?? planId,
    period,
    commissionRate: plan?.commissionRate ?? 0.05,
    startedAt: now.toISOString(),
    expiresAt: expires.toISOString(),
    active: true,
  };

  const all = readAll();
  all[userId] = sub;
  writeAll(all);

  // В демонстрационной версии фиксируем выбранный платный тариф как тестовую операцию.
  const amount = period === 'yearly' ? plan?.priceYearly ?? 0 : plan?.priceMonthly ?? 0;
  if (amount > 0) {
    recordDemoSubscriptionPayment({
      id: `subpay_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      userId,
      planId,
      planName: plan?.name ?? planId,
      period,
      amount,
      createdAt: now.toISOString(),
    });
  }
  window.dispatchEvent(new CustomEvent('ecocycle-subscription', { detail: { userId, sub } }));
  return sub;
}

export function clearSubscription(userId: string) {
  const all = readAll();
  delete all[userId];
  writeAll(all);
}

export function getCommissionRate(userId: string | null | undefined): number {
  if (!userId) return 0.05;
  const sub = getSubscription(userId);
  if (sub?.active) return sub.commissionRate;
  return 0.05;
}

/** Приоритет в каталоге: Pro, Business, Enterprise */
export function hasCatalogPriority(userId: string | null | undefined): boolean {
  const sub = userId ? getSubscription(userId) : null;
  return !!(sub?.active && ['pro', 'business', 'enterprise'].includes(sub.planId));
}

/** Бейдж «Проверенный» */
export function hasVerifiedBadge(userId: string | null | undefined): boolean {
  return hasCatalogPriority(userId);
}

/** Лимит объявлений: Старт 10, Pro 50, Бизнес/Enterprise без лимита */
export function getListingLimit(userId: string | null | undefined): number {
  const sub = userId ? getSubscription(userId) : null;
  if (!sub?.active || sub.planId === 'starter') return 10;
  if (sub.planId === 'pro') return 50;
  return 9999;
}

export function hasAnalytics(userId: string | null | undefined): boolean {
  const sub = userId ? getSubscription(userId) : null;
  return !!(sub?.active && ['pro', 'business', 'enterprise'].includes(sub.planId));
}

export function hasApiAccess(userId: string | null | undefined): boolean {
  const sub = userId ? getSubscription(userId) : null;
  return !!(sub?.active && ['business', 'enterprise'].includes(sub.planId));
}

export function getPlanById(planId: string) {
  return PREMIUM_PLANS.find((p) => p.id === planId);
}
