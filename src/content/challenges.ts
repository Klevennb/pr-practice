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
  }
];

export const challenges = validateChallenges(rawChallenges);

export const technologies = [...new Set(challenges.flatMap((challenge) => challenge.technologies))].sort();

export function getChallenge(id: string, version?: number) {
  return challenges.find(
    (challenge) => challenge.id === id && (version === undefined || challenge.version === version)
  );
}
