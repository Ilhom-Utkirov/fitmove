# 12 — Payments & membership

The payment module is more than one "Pay" button. It is the part of the product that most
often breaks silently and costs the most revenue when it does.

## Member payment features

| Feature | Priority |
|---|---|
| Plan comparison | MVP |
| Monthly and annual subscription | MVP |
| Transformation programme (fixed-term package) | MVP |
| Coach package | P1 |
| Gym pass | P2 |
| Event ticket | P2 |
| Family plan | P1 |
| Corporate access code | P2 |
| Promo code | MVP |
| Referral reward | P1 |
| Gift membership | P2 |
| Payment history | MVP |
| Invoice and receipt | MVP |
| Subscription pause | MVP |
| Subscription cancellation | MVP |
| Refund request | MVP |
| Failed-payment recovery (dunning) | MVP |

**Pause is a retention feature, not a courtesy.** A member who can pause for a month during
Ramadan, exams or travel comes back; a member who has to cancel usually does not.

## Partner financial features

Coach earnings · Gym payout · Marketplace commission · Refund allocation ·
Tax/invoice documents · Payout status

## Local providers (Uzbekistan)

Architecture must be ready for local payment providers from the start. Click Business
documents online integration for services and subscriptions plus QR and invoice payments;
Payme and Uzum are the other providers to design for.

Implications for the architecture:

1. **Provider abstraction layer.** One internal `PaymentProvider` interface; providers are
   plug-ins. Never let provider-specific fields leak into the subscription model.
2. **Recurring billing may not be native.** Several local flows are invoice- or QR-based rather
   than card-on-file. The subscription engine must support "invoice issued → awaiting payment →
   grace period → suspended" as first-class states, not just card retries.
3. **Idempotency keys on every charge.** Duplicate-payment protection is listed as an operations
   metric for a reason.
4. **Webhook-driven state**, with reconciliation: a nightly job compares provider records against
   internal subscription state and reports drift.
5. **Currency and tax**: UZS primary, invoice documents formatted for local accounting.

## Subscription states

```
trial → active → past_due → grace → suspended → cancelled
                    ↘ paused ↗
```

| State | Access | Notes |
|---|---|---|
| trial | Full | Fixed length, one per user |
| active | Full | |
| past_due | Full | Retry window, in-app + email notice |
| grace | Read-only history, no new coaching | Configurable, default 7 days |
| paused | Read-only, data retained | Member-initiated, max 3 months |
| suspended | Login only | Data retained per retention policy |
| cancelled | Login only | Export available for 30 days |

## Failed-payment recovery

1. Immediate retry (provider-dependent)
2. Day 1 — push + email, one-tap fix link
3. Day 3 — retry + coach dashboard billing flag
4. Day 7 — grace begins, offer pause instead of cancel
5. Day 14 — suspend, exit survey

## Data model sketch

```
plan(id, code, name, interval, price, currency, features jsonb, is_active)
subscription(id, user_id, plan_id, state, started_at, current_period_end, paused_until,
             cancel_at, provider, provider_ref)
invoice(id, subscription_id, user_id, amount, currency, status, issued_at, paid_at, pdf_key)
payment(id, invoice_id, provider, provider_ref, amount, status, idempotency_key, created_at)
promo_code(id, code, kind, value, max_uses, used, valid_from, valid_to)
referral(id, referrer_id, referee_id, status, reward_granted_at)
payout(id, partner_id, period, gross, commission, net, status)
```
