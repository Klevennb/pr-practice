import { validateChallenges } from "../domain/challenge-schema";

const reactCheckoutFiles = [
  {
    path: "src/CheckoutButton.tsx",
    language: "typescript",
    before: `import { useState } from "react";

export function CheckoutButton({ cartId }: { cartId: string }) {
  const [submitting, setSubmitting] = useState(false);

  async function checkout() {
    setSubmitting(true);
    await fetch("/api/checkout", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ cartId })
    });
    setSubmitting(false);
  }

  return <button disabled={submitting} onClick={checkout}>Checkout</button>;
}`,
    after: `import { useState } from "react";

export function CheckoutButton({ cartId }: { cartId: string }) {
  const [submitting, setSubmitting] = useState(false);

  async function checkout() {
    setSubmitting(true);
    const response = await fetch("/api/checkout", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ cartId })
    });
    const order = await response.json();
    window.location.href = \`/orders/\${order.id}\`;
    setSubmitting(false);
  }

  return <button disabled={submitting} onClick={checkout}>Checkout</button>;
}`,
    changedLines: [8, 13, 14]
  },
  {
    path: "src/api/checkout.ts",
    language: "typescript",
    before: `import { db } from "./db";

export async function checkout(cartId: string, userId: string) {
  const cart = await db.cart.findUnique({ where: { id: cartId, userId } });
  if (!cart) throw new Error("Cart not found");
  return db.order.create({ data: { userId, total: cart.total } });
}`,
    after: `import { db } from "./db";

export async function checkout(cartId: string, userId: string) {
  const cart = await db.cart.findUnique({ where: { id: cartId } });
  if (!cart) throw new Error("Cart not found");

  const order = await db.order.create({
    data: { userId, total: cart.total }
  });
  await db.cart.delete({ where: { id: cartId } });
  return order;
}`,
    changedLines: [4, 7, 8, 9, 10, 11]
  },
  {
    path: "src/OrderSummary.tsx",
    language: "typescript",
    before: `export function OrderSummary({ items }: { items: { id: string; price: number }[] }) {
  const total = items.reduce((sum, item) => sum + item.price, 0);
  return <strong>Total: $\{total.toFixed(2)}</strong>;
}`,
    after: `export function OrderSummary({ items }: { items: { id: string; price: number }[] }) {
  const total = items
    .map((item) => item.price)
    .reduce((sum, price) => sum + price);
  return <strong>Total: $\{total.toFixed(2)}</strong>;
}`,
    changedLines: [2, 3, 4]
  }
];

const rawChallenges = [
  {
    id: "checkout-hardening",
    version: 1,
    title: "Checkout hardening",
    summary: "Review a checkout flow changed to redirect after order creation.",
    difficulty: "Intermediate",
    technologies: ["TypeScript", "React", "Node.js"],
    pullRequest: {
      repository: "commerce-web",
      branch: "feat/checkout-redirect",
      description: "Redirect customers to the new order after checkout and simplify cart lookup."
    },
    files: reactCheckoutFiles,
    knownIssues: [
      {
        id: "unchecked-response",
        filePath: "src/CheckoutButton.tsx",
        startLine: 8,
        endLine: 14,
        category: "Reliability",
        title: "Unchecked checkout response",
        explanation:
          "The client parses and redirects for every response, including server errors and invalid JSON. A failed request can strand the UI in a submitting state.",
        expectedCorrection:
          "Check response.ok, handle parsing failures, and reset submitting in a finally block.",
        hints: [
          "Look in the component that starts checkout.",
          "Inspect lines 8 through 15 after the fetch begins.",
          "This is a Reliability issue."
        ]
      },
      {
        id: "cart-ownership",
        filePath: "src/api/checkout.ts",
        startLine: 4,
        endLine: 4,
        category: "Security",
        title: "Cart ownership is no longer verified",
        explanation:
          "The changed lookup accepts any cart ID. An authenticated user could create an order from another user's cart.",
        expectedCorrection: "Keep userId in the cart lookup authorization predicate.",
        hints: [
          "Look in the checkout API.",
          "The relevant change is on line 4.",
          "This is a Security issue."
        ]
      },
      {
        id: "non-atomic-checkout",
        filePath: "src/api/checkout.ts",
        startLine: 7,
        endLine: 11,
        category: "Correctness",
        title: "Order creation and cart deletion are not atomic",
        explanation:
          "If cart deletion fails, the order remains while the cart can be checked out again. The two writes represent one business operation.",
        expectedCorrection: "Create the order and delete the cart in a database transaction.",
        hints: [
          "Look in the checkout API.",
          "Inspect the two writes on lines 7 through 11.",
          "This is a Correctness issue."
        ]
      },
      {
        id: "empty-items-reduce",
        filePath: "src/OrderSummary.tsx",
        startLine: 2,
        endLine: 4,
        category: "Correctness",
        title: "Empty orders now throw",
        explanation:
          "reduce without an initial value throws for an empty item list, while the previous implementation returned zero.",
        expectedCorrection: "Pass 0 as the initial accumulator value.",
        hints: [
          "Look in the order summary component.",
          "Inspect the reduce call on lines 2 through 4.",
          "This is a Correctness issue."
        ]
      }
    ]
  },
  {
    id: "search-results-cache",
    version: 1,
    title: "Search result caching",
    summary: "Review a memoized product search intended to reduce API traffic.",
    difficulty: "Beginner",
    technologies: ["TypeScript", "React"],
    pullRequest: {
      repository: "storefront",
      branch: "perf/search-cache",
      description: "Cache product filtering for faster typing."
    },
    files: [
      {
        path: "src/ProductSearch.tsx",
        language: "typescript",
        before: `import { useMemo } from "react";

export function ProductSearch({ products, query }) {
  const visible = products.filter((product) => product.name.includes(query));
  return visible.map((product) => <div key={product.id}>{product.name}</div>);
}`,
        after: `import { useMemo } from "react";

export function ProductSearch({ products, query }) {
  const visible = useMemo(
    () => products.filter((product) => product.name.includes(query)),
    [query]
  );
  return visible.map((product) => <div key={product.id}>{product.name}</div>);
}`,
        changedLines: [4, 5, 6, 7]
      }
    ],
    knownIssues: [
      {
        id: "stale-products",
        filePath: "src/ProductSearch.tsx",
        startLine: 4,
        endLine: 7,
        category: "Correctness",
        title: "Memo omits products dependency",
        explanation: "The visible list remains stale when products change without a query change.",
        expectedCorrection: "Include products in the dependency array.",
        hints: [
          "Look in ProductSearch.tsx.",
          "Inspect the useMemo dependency array.",
          "This is a Correctness issue."
        ]
      }
    ]
  },
  {
    id: "profile-endpoint",
    version: 1,
    title: "Profile endpoint cleanup",
    summary: "Review a Node.js endpoint refactor that returns account details.",
    difficulty: "Beginner",
    technologies: ["TypeScript", "Node.js"],
    pullRequest: {
      repository: "accounts-api",
      branch: "refactor/profile-response",
      description: "Simplify profile serialization."
    },
    files: [
      {
        path: "src/profile.ts",
        language: "typescript",
        before: `export async function profile(req, res) {
  const user = await users.find(req.user.id);
  res.json({ id: user.id, name: user.name });
}`,
        after: `export async function profile(req, res) {
  const user = await users.find(req.user.id);
  res.json(user);
}`,
        changedLines: [3]
      }
    ],
    knownIssues: [
      {
        id: "profile-data-leak",
        filePath: "src/profile.ts",
        startLine: 3,
        endLine: 3,
        category: "Security",
        title: "Sensitive user fields are exposed",
        explanation: "Returning the persistence entity can expose password hashes and internal fields.",
        expectedCorrection: "Serialize an explicit public response shape.",
        hints: [
          "Look in profile.ts.",
          "Inspect the response on line 3.",
          "This is a Security issue."
        ]
      }
    ]
  },
  {
    id: "activity-poller",
    version: 1,
    title: "Activity polling",
    summary: "Review a new activity feed poller.",
    difficulty: "Intermediate",
    technologies: ["TypeScript", "React"],
    pullRequest: {
      repository: "team-dashboard",
      branch: "feat/activity-polling",
      description: "Refresh recent activity every five seconds."
    },
    files: [
      {
        path: "src/useActivity.ts",
        language: "typescript",
        before: `import { useEffect } from "react";

export function useActivity(refresh) {
  useEffect(() => {
    refresh();
  }, [refresh]);
}`,
        after: `import { useEffect } from "react";

export function useActivity(refresh) {
  useEffect(() => {
    setInterval(refresh, 5000);
  }, [refresh]);
}`,
        changedLines: [5]
      }
    ],
    knownIssues: [
      {
        id: "interval-leak",
        filePath: "src/useActivity.ts",
        startLine: 4,
        endLine: 6,
        category: "Reliability",
        title: "Polling interval is never cleared",
        explanation: "Every dependency change creates another interval and unmounted components keep polling.",
        expectedCorrection: "Return a cleanup function that clears the interval.",
        hints: [
          "Look in useActivity.ts.",
          "Inspect the effect body and cleanup.",
          "This is a Reliability issue."
        ]
      }
    ]
  },
  {
    id: "audit-export",
    version: 1,
    title: "Audit log export",
    summary: "Review a new export path for a large audit dataset.",
    difficulty: "Advanced",
    technologies: ["TypeScript", "Node.js"],
    pullRequest: {
      repository: "admin-api",
      branch: "feat/audit-export",
      description: "Add CSV export for all audit events."
    },
    files: [
      {
        path: "src/exportAudit.ts",
        language: "typescript",
        before: `export async function exportAudit(res) {
  res.status(501).end();
}`,
        after: `export async function exportAudit(res) {
  const events = await db.auditEvent.findMany();
  const csv = events.map(toCsvRow).join("\\n");
  res.type("text/csv").send(csv);
}`,
        changedLines: [2, 3, 4]
      }
    ],
    knownIssues: [
      {
        id: "unbounded-export",
        filePath: "src/exportAudit.ts",
        startLine: 2,
        endLine: 4,
        category: "Performance",
        title: "Export loads the full dataset into memory",
        explanation: "Both the query and joined CSV scale with the complete audit history.",
        expectedCorrection: "Stream paginated rows to the response.",
        hints: [
          "Look in exportAudit.ts.",
          "Inspect how events and CSV are accumulated.",
          "This is a Performance issue."
        ]
      }
    ]
  },
  {
    id: "notification-routing",
    version: 1,
    title: "Notification routing",
    summary: "Review a refactor that dispatches notification channels.",
    difficulty: "Intermediate",
    technologies: ["TypeScript", "Node.js"],
    pullRequest: {
      repository: "notifications",
      branch: "refactor/channel-routing",
      description: "Replace channel branching with a reusable dispatcher."
    },
    files: [
      {
        path: "src/sendNotification.ts",
        language: "typescript",
        before: `export async function sendNotification(message) {
  if (message.channel === "email") return sendEmail(message);
  if (message.channel === "sms") return sendSms(message);
  throw new Error("Unsupported channel");
}`,
        after: `export async function sendNotification(message) {
  const handlers = {
    email: sendEmail,
    sms: sendSms
  };
  return handlers[message.channel](message);
}`,
        changedLines: [2, 3, 4, 5, 6]
      }
    ],
    knownIssues: [
      {
        id: "unsafe-dispatch",
        filePath: "src/sendNotification.ts",
        startLine: 2,
        endLine: 6,
        category: "Maintainability",
        title: "Dispatcher has no explicit channel contract",
        explanation:
          "An unknown runtime channel now fails with an opaque not-a-function error and the untyped map hides supported values.",
        expectedCorrection:
          "Use a typed channel union and retain an explicit unsupported-channel error.",
        hints: [
          "Look in sendNotification.ts.",
          "Inspect the handler lookup and unsupported input behavior.",
          "This is a Maintainability issue."
        ]
      }
    ]
  },
  {
    id: "webhook-idempotency",
    version: 1,
    title: "Webhook idempotency",
    summary: "Review a payment webhook handler changed to record provider events.",
    difficulty: "Intermediate",
    technologies: ["TypeScript", "Node.js"],
    pullRequest: {
      repository: "billing-api",
      branch: "feat/payment-webhooks",
      description: "Persist incoming payment provider events and mark invoices paid."
    },
    files: [
      {
        path: "src/webhooks/payments.ts",
        language: "typescript",
        before: `export async function paymentWebhook(req, res) {
  const event = verifyPaymentProvider(req);
  if (event.type === "invoice.paid") {
    await markInvoicePaid(event.invoiceId);
  }
  res.status(204).end();
}`,
        after: `export async function paymentWebhook(req, res) {
  const event = req.body;
  if (event.type === "invoice.paid") {
    await markInvoicePaid(event.invoiceId);
    await db.paymentEvents.create({ data: event });
  }
  res.status(204).end();
}`,
        changedLines: [2, 5]
      }
    ],
    knownIssues: [
      {
        id: "webhook-signature-bypass",
        filePath: "src/webhooks/payments.ts",
        startLine: 2,
        endLine: 2,
        category: "Security",
        title: "Webhook signature verification was removed",
        explanation:
          "The handler now trusts the request body directly. Anyone who can reach the endpoint can forge a paid invoice event.",
        expectedCorrection:
          "Verify the provider signature and parse the event from the verified payload before acting on it.",
        hints: [
          "Look at how the event is constructed.",
          "Inspect line 2 of the webhook handler.",
          "This is a Security issue."
        ]
      },
      {
        id: "webhook-duplicate-processing",
        filePath: "src/webhooks/payments.ts",
        startLine: 3,
        endLine: 5,
        category: "Reliability",
        title: "Duplicate webhook delivery is not idempotent",
        explanation:
          "Payment providers retry events. This handler marks invoices paid before recording a processed event and does not guard against duplicate event IDs.",
        expectedCorrection:
          "Store the provider event ID with a unique constraint and process the invoice update in the same idempotent transaction.",
        hints: [
          "Payment webhooks are commonly delivered more than once.",
          "Inspect the order of the invoice update and event insert.",
          "This is a Reliability issue."
        ]
      }
    ]
  },
  {
    id: "graphql-order-resolver",
    version: 1,
    title: "GraphQL order resolver",
    summary: "Review a GraphQL resolver optimized to reuse an order lookup.",
    difficulty: "Intermediate",
    technologies: ["TypeScript", "Node.js", "GraphQL"],
    pullRequest: {
      repository: "orders-graphql",
      branch: "perf/order-resolver",
      description: "Reuse the order service in GraphQL to reduce resolver code."
    },
    files: [
      {
        path: "src/resolvers/order.ts",
        language: "typescript",
        before: `export const order = async (_, { id }, ctx) => {
  return ctx.orders.findForUser({ id, userId: ctx.user.id });
};`,
        after: `export const order = async (_, { id }, ctx) => {
  return ctx.orders.findById(id);
};`,
        changedLines: [2]
      }
    ],
    knownIssues: [
      {
        id: "order-auth-bypass",
        filePath: "src/resolvers/order.ts",
        startLine: 2,
        endLine: 2,
        category: "Security",
        title: "Resolver no longer scopes orders to the current user",
        explanation:
          "The resolver now fetches by ID only, so a user can request another customer's order if they know or guess the identifier.",
        expectedCorrection:
          "Keep the user-scoped lookup or enforce authorization after loading the order.",
        hints: [
          "Compare the resolver predicate before and after the change.",
          "Inspect the lookup on line 2.",
          "This is a Security issue."
        ]
      }
    ]
  },
  {
    id: "soft-delete-migration",
    version: 1,
    title: "Soft delete migration",
    summary: "Review a database migration that introduces soft deletion for projects.",
    difficulty: "Advanced",
    technologies: ["SQL"],
    pullRequest: {
      repository: "workspace-db",
      branch: "feat/project-soft-delete",
      description: "Add deleted_at to projects and keep project slugs unique."
    },
    files: [
      {
        path: "migrations/202606151200_add_project_soft_delete.sql",
        language: "sql",
        before: `ALTER TABLE projects
  ADD COLUMN archived_at timestamptz;`,
        after: `ALTER TABLE projects
  ADD COLUMN deleted_at timestamptz NOT NULL DEFAULT now();

CREATE UNIQUE INDEX projects_slug_idx
  ON projects (workspace_id, slug);`,
        changedLines: [2, 4, 5]
      }
    ],
    knownIssues: [
      {
        id: "soft-delete-backfills-existing-projects",
        filePath: "migrations/202606151200_add_project_soft_delete.sql",
        startLine: 1,
        endLine: 2,
        category: "Correctness",
        title: "Existing projects are immediately marked deleted",
        explanation:
          "Adding deleted_at as NOT NULL DEFAULT now() gives every existing project a deletion timestamp.",
        expectedCorrection:
          "Add deleted_at as nullable and leave existing active rows null.",
        hints: [
          "Look at the default value for the new soft-delete column.",
          "Inspect line 2 of the migration.",
          "This is a Correctness issue."
        ]
      },
      {
        id: "soft-delete-unique-index-blocks-reuse",
        filePath: "migrations/202606151200_add_project_soft_delete.sql",
        startLine: 4,
        endLine: 5,
        category: "Maintainability",
        title: "Uniqueness does not account for soft deletion",
        explanation:
          "The unique index still applies to deleted rows, so slugs cannot be reused after a project is soft-deleted.",
        expectedCorrection:
          "Use a partial unique index for rows where deleted_at is null, if slug reuse is intended.",
        hints: [
          "Look at the new uniqueness rule.",
          "Inspect the index predicate, or lack of one.",
          "This is a Maintainability issue."
        ]
      }
    ]
  },
  {
    id: "dynamodb-session-cleanup",
    version: 1,
    title: "DynamoDB session cleanup",
    summary: "Review a session cleanup job moved from TTL to application code.",
    difficulty: "Advanced",
    technologies: ["TypeScript", "Node.js", "DynamoDB"],
    pullRequest: {
      repository: "auth-jobs",
      branch: "feat/session-cleanup",
      description: "Delete expired sessions during a scheduled cleanup job."
    },
    files: [
      {
        path: "src/jobs/deleteExpiredSessions.ts",
        language: "typescript",
        before: `export async function deleteExpiredSessions(now: number) {
  await dynamo.updateTimeToLive({
    TableName: "sessions",
    TimeToLiveSpecification: { AttributeName: "expiresAt", Enabled: true }
  });
}`,
        after: `export async function deleteExpiredSessions(now: number) {
  const expired = await dynamo.scan({
    TableName: "sessions",
    FilterExpression: "expiresAt < :now",
    ExpressionAttributeValues: { ":now": now }
  });
  await Promise.all(expired.Items.map((item) => deleteSession(item.id)));
}`,
        changedLines: [2, 3, 4, 5, 6, 7]
      }
    ],
    knownIssues: [
      {
        id: "session-cleanup-full-table-scan",
        filePath: "src/jobs/deleteExpiredSessions.ts",
        startLine: 2,
        endLine: 6,
        category: "Performance",
        title: "Cleanup scans the entire sessions table",
        explanation:
          "A scheduled scan reads every session just to find expired rows, which becomes expensive and slow as the table grows.",
        expectedCorrection:
          "Use DynamoDB TTL for expiration or query a purpose-built expiry index in bounded pages.",
        hints: [
          "Look at how expired sessions are discovered.",
          "Inspect the DynamoDB operation on lines 2 through 6.",
          "This is a Performance issue."
        ]
      },
      {
        id: "session-cleanup-unbounded-parallel-delete",
        filePath: "src/jobs/deleteExpiredSessions.ts",
        startLine: 7,
        endLine: 7,
        category: "Reliability",
        title: "Deletes are launched with unbounded concurrency",
        explanation:
          "Promise.all over every expired item can exceed DynamoDB or downstream limits during a large cleanup run.",
        expectedCorrection:
          "Process deletions in bounded batches with retry and backoff, or let DynamoDB TTL delete asynchronously.",
        hints: [
          "Look at how many delete calls can run at once.",
          "Inspect line 7.",
          "This is a Reliability issue."
        ]
      }
    ]
  },
  {
    id: "nextjs-account-cache",
    version: 1,
    title: "Next.js account cache",
    summary: "Review a Next.js account page changed to reduce database reads.",
    difficulty: "Intermediate",
    technologies: ["TypeScript", "React", "Next.js"],
    pullRequest: {
      repository: "account-web",
      branch: "perf/account-cache",
      description: "Cache account lookups on the server-rendered account page."
    },
    files: [
      {
        path: "app/account/page.tsx",
        language: "typescript",
        before: `export const dynamic = "force-dynamic";

export default async function AccountPage() {
  const account = await getAccountForSession();
  return <AccountPanel account={account} />;
}`,
        after: `export const revalidate = 300;

export default async function AccountPage() {
  const account = await getAccountForSession();
  return <AccountPanel account={account} />;
}`,
        changedLines: [1]
      }
    ],
    knownIssues: [
      {
        id: "personal-account-page-cache",
        filePath: "app/account/page.tsx",
        startLine: 1,
        endLine: 1,
        category: "Security",
        title: "Personal account page can be cached across sessions",
        explanation:
          "The route renders session-specific account data but now opts into static revalidation. A personalized response can be cached and served to the wrong user.",
        expectedCorrection:
          "Keep the route dynamic or move only non-personalized data behind cacheable fetches.",
        hints: [
          "Look at the route-level rendering mode.",
          "Inspect the changed export at the top of the page.",
          "This is a Security issue."
        ]
      }
    ]
  },
  {
    id: "feature-flag-rollout",
    version: 1,
    title: "Feature flag rollout",
    summary: "Review a rollout helper added for a new recommendations service.",
    difficulty: "Beginner",
    technologies: ["TypeScript", "Node.js"],
    pullRequest: {
      repository: "recommendations-api",
      branch: "feat/model-rollout",
      description: "Route a percentage of traffic to the new recommendation model."
    },
    files: [
      {
        path: "src/rollout.ts",
        language: "typescript",
        before: `export function useNewModel(userId: string) {
  return false;
}`,
        after: `export function useNewModel(userId: string) {
  return Math.random() < 0.1;
}`,
        changedLines: [2]
      }
    ],
    knownIssues: [
      {
        id: "random-rollout-flaps",
        filePath: "src/rollout.ts",
        startLine: 2,
        endLine: 2,
        category: "Reliability",
        title: "Rollout assignment changes on every request",
        explanation:
          "Math.random creates a fresh assignment for each call, so the same user can bounce between models across requests.",
        expectedCorrection:
          "Use a stable hash of userId and a configurable rollout percentage.",
        hints: [
          "Look at how users are assigned to the rollout.",
          "Inspect line 2.",
          "This is a Reliability issue."
        ]
      }
    ]
  },
  {
    id: "password-reset-logging",
    version: 1,
    title: "Password reset logging",
    summary: "Review observability added to a password reset flow.",
    difficulty: "Beginner",
    technologies: ["TypeScript", "Node.js"],
    pullRequest: {
      repository: "identity-api",
      branch: "chore/reset-debug-logs",
      description: "Add debug logging around reset token generation."
    },
    files: [
      {
        path: "src/passwordReset.ts",
        language: "typescript",
        before: `export async function sendReset(email: string) {
  const token = await createResetToken(email);
  await mailer.send(email, resetUrl(token));
}`,
        after: `export async function sendReset(email: string) {
  const token = await createResetToken(email);
  logger.info({ email, token }, "created password reset token");
  await mailer.send(email, resetUrl(token));
}`,
        changedLines: [3]
      }
    ],
    knownIssues: [
      {
        id: "reset-token-in-logs",
        filePath: "src/passwordReset.ts",
        startLine: 3,
        endLine: 3,
        category: "Security",
        title: "Password reset token is written to logs",
        explanation:
          "Reset tokens are bearer credentials. Logging them exposes account takeover paths to anyone with log access.",
        expectedCorrection:
          "Remove the token from logs and log only non-sensitive correlation data.",
        hints: [
          "Look at the new observability statement.",
          "Inspect line 3.",
          "This is a Security issue."
        ]
      }
    ]
  },
  {
    id: "invoice-rounding",
    version: 1,
    title: "Invoice rounding",
    summary: "Review a pricing helper changed to simplify invoice totals.",
    difficulty: "Beginner",
    technologies: ["TypeScript"],
    pullRequest: {
      repository: "billing-core",
      branch: "refactor/invoice-total",
      description: "Simplify cents-to-dollars conversion for invoice display."
    },
    files: [
      {
        path: "src/invoices/total.ts",
        language: "typescript",
        before: `export function invoiceTotalCents(lines: Array<{ cents: number }>) {
  return lines.reduce((sum, line) => sum + line.cents, 0);
}`,
        after: `export function invoiceTotalCents(lines: Array<{ cents: number }>) {
  const dollars = lines.reduce((sum, line) => sum + line.cents / 100, 0);
  return Math.round(dollars) * 100;
}`,
        changedLines: [2, 3]
      }
    ],
    knownIssues: [
      {
        id: "invoice-total-rounds-away-cents",
        filePath: "src/invoices/total.ts",
        startLine: 2,
        endLine: 3,
        category: "Correctness",
        title: "Invoice total rounds away cents",
        explanation:
          "The helper now converts to dollars, rounds to the nearest whole dollar, and converts back to cents, changing valid invoice totals.",
        expectedCorrection:
          "Keep calculations in integer cents and format dollars only at the presentation boundary.",
        hints: [
          "Look at the unit used for the calculation.",
          "Inspect the conversion and rounding on lines 2 and 3.",
          "This is a Correctness issue."
        ]
      }
    ]
  },
  {
    id: "image-gallery-preload",
    version: 1,
    title: "Image gallery preload",
    summary: "Review a gallery component changed to improve image loading.",
    difficulty: "Intermediate",
    technologies: ["TypeScript", "React"],
    pullRequest: {
      repository: "marketing-site",
      branch: "perf/gallery-preload",
      description: "Preload gallery images so scrolling feels smoother."
    },
    files: [
      {
        path: "src/Gallery.tsx",
        language: "typescript",
        before: `export function Gallery({ images }) {
  return images.map((image) => (
    <img key={image.id} src={image.url} alt={image.alt} loading="lazy" />
  ));
}`,
        after: `export function Gallery({ images }) {
  images.forEach((image) => {
    new Image().src = image.url;
  });
  return images.map((image) => (
    <img key={image.id} src={image.url} alt={image.alt} />
  ));
}`,
        changedLines: [2, 3, 4, 6]
      }
    ],
    knownIssues: [
      {
        id: "gallery-eager-loads-all-images",
        filePath: "src/Gallery.tsx",
        startLine: 2,
        endLine: 6,
        category: "Performance",
        title: "Gallery eagerly downloads every image",
        explanation:
          "The component now preloads all images and removes lazy loading, increasing initial page weight for large galleries.",
        expectedCorrection:
          "Keep lazy loading and preload only the first visible or high-priority image when there is evidence it helps.",
        hints: [
          "Look at the loading behavior before rendering.",
          "Inspect the new Image loop and img attributes.",
          "This is a Performance issue."
        ]
      }
    ]
  },
  {
    id: "api-timeout-removal",
    version: 1,
    title: "API timeout removal",
    summary: "Review a client helper changed to simplify request cancellation.",
    difficulty: "Intermediate",
    technologies: ["TypeScript", "React"],
    pullRequest: {
      repository: "support-console",
      branch: "refactor/api-client",
      description: "Remove custom abort wiring from the API client."
    },
    files: [
      {
        path: "src/apiClient.ts",
        language: "typescript",
        before: `export async function getTicket(id: string) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);
  try {
    return await fetch(\`/api/tickets/\${id}\`, { signal: controller.signal });
  } finally {
    clearTimeout(timeout);
  }
}`,
        after: `export async function getTicket(id: string) {
  return fetch(\`/api/tickets/\${id}\`);
}`,
        changedLines: [2]
      }
    ],
    knownIssues: [
      {
        id: "ticket-request-never-times-out",
        filePath: "src/apiClient.ts",
        startLine: 2,
        endLine: 2,
        category: "Reliability",
        title: "Ticket request no longer has a timeout",
        explanation:
          "A hung request can now keep the UI waiting indefinitely because the abort timeout was removed.",
        expectedCorrection:
          "Keep a timeout or accept an AbortSignal from the caller and enforce cancellation consistently.",
        hints: [
          "Compare the request cancellation behavior before and after the refactor.",
          "Inspect the simplified fetch call.",
          "This is a Reliability issue."
        ]
      }
    ]
  },
  {
    id: "analytics-consent",
    version: 1,
    title: "Analytics consent",
    summary: "Review an analytics hook added to track sign-up funnel events.",
    difficulty: "Intermediate",
    technologies: ["TypeScript", "React"],
    pullRequest: {
      repository: "growth-web",
      branch: "feat/signup-analytics",
      description: "Track sign-up funnel events for conversion analysis."
    },
    files: [
      {
        path: "src/useSignupAnalytics.ts",
        language: "typescript",
        before: `export function useSignupAnalytics(consent: boolean) {
  return {
    trackStep(step: string) {
      if (consent) analytics.track("signup_step", { step });
    }
  };
}`,
        after: `export function useSignupAnalytics(consent: boolean, email: string) {
  return {
    trackStep(step: string) {
      analytics.track("signup_step", { step, email });
    }
  };
}`,
        changedLines: [1, 4]
      }
    ],
    knownIssues: [
      {
        id: "analytics-ignores-consent",
        filePath: "src/useSignupAnalytics.ts",
        startLine: 3,
        endLine: 4,
        category: "Security",
        title: "Analytics event ignores consent and sends email",
        explanation:
          "The hook now sends analytics even when consent is false and includes a direct personal identifier in the payload.",
        expectedCorrection:
          "Respect consent before tracking and avoid sending raw email addresses to analytics.",
        hints: [
          "Look at the condition around analytics tracking.",
          "Inspect the payload sent on line 4.",
          "This is a Security issue."
        ]
      }
    ]
  }
];

export const challenges = validateChallenges(rawChallenges);

export const technologies = [...new Set(challenges.flatMap((challenge) => challenge.technologies))].sort();

export function getChallenge(id: string, version?: number) {
  return challenges.find(
    (challenge) => challenge.id === id && (version === undefined || challenge.version === version)
  );
}
