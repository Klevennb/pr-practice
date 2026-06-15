import { validateGuideExamples } from "../domain/guide-schema";
import type { ChallengeDifficulty, GuideExample, IssueCategory } from "../domain/types";

type Seed = {
  id: string;
  title: string;
  category: IssueCategory;
  difficulty: ChallengeDifficulty;
  technologies: string[];
  symptoms: string[];
  intent: string;
  language: string;
  bad: string;
  diagnosis: string;
  impact: string;
  correction: string;
  alternatives?: string;
  tests?: string[];
  reading?: Array<{ title: string; url: string }>;
};

const seeds: Seed[] = [
  {
    id: "missing-hook-dependency",
    title: "Stale React memo dependencies",
    category: "Correctness",
    difficulty: "Beginner",
    technologies: ["TypeScript", "React"],
    symptoms: ["stale data", "hooks", "memoization"],
    intent: "Reduce repeated filtering while the user searches.",
    language: "tsx",
    bad: `const visible = useMemo(
  () => products.filter((product) => product.name.includes(query)),
  [query]
);`,
    diagnosis: "The memo depends on products but only tracks query.",
    impact: "New or updated products remain invisible until the query changes.",
    correction: `const visible = useMemo(
  () => products.filter((product) => product.name.includes(query)),
  [products, query]
);`,
    tests: ["Rerender with a new products array and the same query.", "Verify removed products disappear."]
  },
  {
    id: "non-atomic-checkout",
    title: "Non-atomic order creation",
    category: "Correctness",
    difficulty: "Intermediate",
    technologies: ["TypeScript", "Node.js", "SQL"],
    symptoms: ["partial write", "duplicate order", "transaction"],
    intent: "Create an order and clear the cart after checkout.",
    language: "ts",
    bad: `const order = await db.order.create({ data });
await db.cart.delete({ where: { id: cartId } });
return order;`,
    diagnosis: "Two writes that represent one business operation are committed independently.",
    impact: "A cart-delete failure leaves a valid order and a reusable cart, enabling duplicate checkout.",
    correction: `return db.$transaction(async (tx) => {
  const order = await tx.order.create({ data });
  await tx.cart.delete({ where: { id: cartId } });
  return order;
});`,
    tests: ["Force cart deletion to fail and assert no order persists.", "Run concurrent checkout attempts."]
  },
  {
    id: "empty-reduce",
    title: "Reduce without an initial value",
    category: "Correctness",
    difficulty: "Beginner",
    technologies: ["TypeScript", "React"],
    symptoms: ["empty collection", "runtime exception"],
    intent: "Simplify total calculation.",
    language: "ts",
    bad: `const total = prices.reduce((sum, price) => sum + price);`,
    diagnosis: "reduce throws when prices is empty because no initial accumulator exists.",
    impact: "Empty carts or filtered result sets crash rendering.",
    correction: `const total = prices.reduce((sum, price) => sum + price, 0);`,
    tests: ["Calculate an empty list.", "Calculate one and multiple values."]
  },
  {
    id: "graphql-null-contract",
    title: "GraphQL nullability mismatch",
    category: "Correctness",
    difficulty: "Intermediate",
    technologies: ["GraphQL", "TypeScript", "Node.js"],
    symptoms: ["null bubbling", "schema mismatch", "missing field"],
    intent: "Expose the current user's organization.",
    language: "graphql",
    bad: `type User {
  organization: Organization!
}`,
    diagnosis: "The schema promises a non-null organization although guest and deleted-organization users can return null.",
    impact: "GraphQL null bubbling can null the parent user and turn a partial response into an error.",
    correction: `type User {
  organization: Organization
}`,
    alternatives: "If organization is truly required, reject invalid users earlier and repair existing data.",
    tests: ["Query a guest user.", "Query a user whose organization was deleted."]
  },
  {
    id: "dynamodb-pagination-loss",
    title: "Ignoring DynamoDB pagination",
    category: "Correctness",
    difficulty: "Intermediate",
    technologies: ["TypeScript", "Node.js", "DynamoDB"],
    symptoms: ["missing records", "pagination", "one megabyte limit"],
    intent: "Return every active subscription.",
    language: "ts",
    bad: `const response = await client.send(new ScanCommand(params));
return response.Items ?? [];`,
    diagnosis: "A Scan returns at most one page and may include LastEvaluatedKey.",
    impact: "Production datasets silently lose subscriptions after the first page.",
    correction: `const items = [];
let key;
do {
  const page = await client.send(new ScanCommand({ ...params, ExclusiveStartKey: key }));
  items.push(...(page.Items ?? []));
  key = page.LastEvaluatedKey;
} while (key);
return items;`,
    alternatives: "Prefer a Query and a purpose-built access pattern when possible.",
    tests: ["Stub two pages with LastEvaluatedKey.", "Verify an empty final page terminates."]
  },
  {
    id: "breaking-response-shape",
    title: "Breaking an established API response",
    category: "Correctness",
    difficulty: "Advanced",
    technologies: ["TypeScript", "Node.js"],
    symptoms: ["breaking change", "client compatibility", "contract"],
    intent: "Standardize the users endpoint response.",
    language: "diff",
    bad: `- res.json(users);
+ res.json({ data: users });`,
    diagnosis: "The response shape changes without versioning or coordinated client migration.",
    impact: "Existing clients that iterate the top-level array fail immediately after deployment.",
    correction: `// Keep v1 stable and introduce the envelope in a versioned endpoint.
app.get("/v2/users", (_req, res) => res.json({ data: users }));`,
    alternatives: "A compatibility period or content-negotiated version can also work.",
    tests: ["Run contract tests for existing v1 clients.", "Verify v2 schema independently."]
  },
  {
    id: "sql-injection",
    title: "SQL built from user input",
    category: "Security",
    difficulty: "Beginner",
    technologies: ["SQL", "Node.js", "TypeScript"],
    symptoms: ["injection", "untrusted input", "query"],
    intent: "Look up a user by email.",
    language: "ts",
    bad: "await db.query(`SELECT * FROM users WHERE email = '${email}'`);",
    diagnosis: "String interpolation lets input alter SQL syntax.",
    impact: "An attacker can bypass predicates, read data, or mutate the database depending on permissions.",
    correction: `await db.query("SELECT * FROM users WHERE email = $1", [email]);`,
    tests: ["Use an email containing quotes and SQL operators.", "Verify the database account has least privilege."],
    reading: [{ title: "OWASP SQL Injection Prevention", url: "https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html" }]
  },
  {
    id: "missing-object-authorization",
    title: "Missing object-level authorization",
    category: "Security",
    difficulty: "Intermediate",
    technologies: ["TypeScript", "Node.js"],
    symptoms: ["IDOR", "ownership", "authorization"],
    intent: "Fetch a cart by its identifier.",
    language: "ts",
    bad: `const cart = await db.cart.findUnique({ where: { id: req.params.id } });`,
    diagnosis: "Authentication identifies the caller, but the lookup does not prove the caller owns the cart.",
    impact: "Users can access or operate on another user's resource by changing an ID.",
    correction: `const cart = await db.cart.findFirst({
  where: { id: req.params.id, userId: req.user.id }
});`,
    tests: ["Request another user's cart.", "Verify administrators use an explicit separate policy."]
  },
  {
    id: "mass-assignment",
    title: "Mass assignment from request bodies",
    category: "Security",
    difficulty: "Intermediate",
    technologies: ["TypeScript", "Node.js"],
    symptoms: ["privilege escalation", "request body", "unsafe update"],
    intent: "Allow users to edit their profile.",
    language: "ts",
    bad: `await db.user.update({ where: { id: req.user.id }, data: req.body });`,
    diagnosis: "Every supplied property, including privileged fields, is passed to persistence.",
    impact: "A caller may set role, billing status, or internal flags.",
    correction: `const input = profileSchema.parse(req.body);
await db.user.update({
  where: { id: req.user.id },
  data: { displayName: input.displayName, bio: input.bio }
});`,
    tests: ["Submit role=admin and verify it is ignored or rejected.", "Fuzz unknown fields."]
  },
  {
    id: "graphql-depth-abuse",
    title: "Unbounded GraphQL query depth",
    category: "Security",
    difficulty: "Advanced",
    technologies: ["GraphQL", "Node.js"],
    symptoms: ["denial of service", "query complexity", "nested request"],
    intent: "Expose nested team relationships.",
    language: "graphql",
    bad: `query {
  user { teams { members { teams { members { id } } } } }
}`,
    diagnosis: "The server accepts recursively expensive selections without depth or cost limits.",
    impact: "A small request can trigger extreme resolver and database work.",
    correction: `const server = new ApolloServer({
  validationRules: [depthLimit(8), createComplexityLimitRule(1000)]
});`,
    alternatives: "Persisted queries are stronger for tightly controlled clients.",
    tests: ["Reject a query beyond depth limits.", "Measure accepted worst-case complexity."]
  },
  {
    id: "dynamodb-tenant-key",
    title: "Tenant omitted from a DynamoDB key",
    category: "Security",
    difficulty: "Advanced",
    technologies: ["DynamoDB", "TypeScript", "Node.js"],
    symptoms: ["cross-tenant access", "partition key", "multi-tenancy"],
    intent: "Fetch a document quickly by document ID.",
    language: "ts",
    bad: `Key: { pk: \`DOCUMENT#\${documentId}\`, sk: "METADATA" }`,
    diagnosis: "The key does not include tenant identity, so authorization depends on a later application check.",
    impact: "A guessed document ID can cross tenant boundaries if any code path forgets the secondary check.",
    correction: `Key: {
  pk: \`TENANT#\${tenantId}\`,
  sk: \`DOCUMENT#\${documentId}\`
}`,
    alternatives: "A signed opaque lookup key can work, but tenant-scoped keys provide stronger structural isolation.",
    tests: ["Attempt a cross-tenant lookup.", "Review every secondary index for the same boundary."]
  },
  {
    id: "secret-in-client-bundle",
    title: "Server secret exposed to the browser",
    category: "Security",
    difficulty: "Beginner",
    technologies: ["TypeScript", "React"],
    symptoms: ["secret exposure", "client bundle", "environment variable"],
    intent: "Call a third-party analytics API from a component.",
    language: "tsx",
    bad: `fetch("https://api.vendor.test/events", {
  headers: { Authorization: \`Bearer \${import.meta.env.VITE_VENDOR_SECRET}\` }
});`,
    diagnosis: "VITE-prefixed variables are embedded in browser JavaScript and are not secrets.",
    impact: "Anyone can extract and reuse the vendor credential.",
    correction: `await fetch("/api/analytics/events", {
  method: "POST",
  body: JSON.stringify(event)
});`,
    alternatives: "Use a vendor-issued public client key only if it is explicitly designed for exposure.",
    tests: ["Search built assets for secret values.", "Verify the server proxy enforces authorization and rate limits."]
  },
  {
    id: "react-list-recalculation",
    title: "Expensive work repeated during render",
    category: "Performance",
    difficulty: "Beginner",
    technologies: ["TypeScript", "React"],
    symptoms: ["slow render", "sorting", "large list"],
    intent: "Display products sorted by a selected field.",
    language: "tsx",
    bad: `const sorted = [...products].sort(compareBy(sortKey));
return <ProductTable products={sorted} />;`,
    diagnosis: "A full copy and sort runs on every render, including unrelated state changes.",
    impact: "Large lists make typing and UI updates visibly sluggish.",
    correction: `const sorted = useMemo(
  () => [...products].sort(compareBy(sortKey)),
  [products, sortKey]
);`,
    alternatives: "Server-side sorting or virtualization may be more important at larger scales.",
    tests: ["Profile unrelated rerenders.", "Benchmark realistic product counts."]
  },
  {
    id: "n-plus-one-graphql",
    title: "GraphQL N+1 resolver queries",
    category: "Performance",
    difficulty: "Intermediate",
    technologies: ["GraphQL", "Node.js", "SQL"],
    symptoms: ["N+1", "excessive queries", "resolver"],
    intent: "Resolve each order's customer.",
    language: "ts",
    bad: `Order: {
  customer: (order) => db.customer.findUnique({ where: { id: order.customerId } })
}`,
    diagnosis: "The resolver runs one database query per order.",
    impact: "A page of 100 orders produces 101 queries and high latency.",
    correction: `Order: {
  customer: (order, _args, context) => context.customerLoader.load(order.customerId)
}`,
    alternatives: "A joined query or projection can be simpler for fixed read models.",
    tests: ["Assert query count stays constant as order count grows.", "Verify batching preserves result order."]
  },
  {
    id: "unbounded-sql-query",
    title: "Unbounded table read",
    category: "Performance",
    difficulty: "Beginner",
    technologies: ["SQL", "Node.js"],
    symptoms: ["unbounded query", "memory pressure", "pagination"],
    intent: "Return all audit events for an export.",
    language: "sql",
    bad: `SELECT * FROM audit_events ORDER BY created_at DESC;`,
    diagnosis: "The query and application response scale with the entire table.",
    impact: "Memory, response time, and database load grow until the endpoint fails.",
    correction: `SELECT id, actor_id, action, created_at
FROM audit_events
WHERE created_at < $1
ORDER BY created_at DESC
LIMIT 1000;`,
    alternatives: "Stream a cursor for exports instead of returning a paginated JSON response.",
    tests: ["Load-test with production-scale rows.", "Verify stable cursor pagination under inserts."]
  },
  {
    id: "dynamodb-scan-filter",
    title: "DynamoDB Scan used as an access pattern",
    category: "Performance",
    difficulty: "Intermediate",
    technologies: ["DynamoDB", "TypeScript", "Node.js"],
    symptoms: ["scan", "read capacity", "filter expression"],
    intent: "Find open orders for one customer.",
    language: "ts",
    bad: `new ScanCommand({
  TableName,
  FilterExpression: "customerId = :id AND #status = :open"
})`,
    diagnosis: "FilterExpression is applied after reading every scanned item.",
    impact: "Latency and read cost grow with the table, not the customer's orders.",
    correction: `new QueryCommand({
  TableName,
  IndexName: "byCustomerAndStatus",
  KeyConditionExpression: "customerId = :id AND begins_with(sk, :open)"
})`,
    alternatives: "A materialized open-orders item collection may better fit high-write systems.",
    tests: ["Compare consumed capacity at realistic scale.", "Verify the index supports pagination."]
  },
  {
    id: "missing-database-index",
    title: "New filter without a supporting index",
    category: "Performance",
    difficulty: "Intermediate",
    technologies: ["SQL"],
    symptoms: ["full table scan", "migration", "slow query"],
    intent: "Add filtering by organization and creation date.",
    language: "sql",
    bad: `SELECT id, name
FROM projects
WHERE organization_id = $1
ORDER BY created_at DESC
LIMIT 50;`,
    diagnosis: "The PR adds a high-frequency access path but no composite index.",
    impact: "The query degrades into large scans and sorts as projects grow.",
    correction: `CREATE INDEX CONCURRENTLY projects_org_created_idx
ON projects (organization_id, created_at DESC);`,
    alternatives: "Confirm selectivity and existing indexes with EXPLAIN before adding write overhead.",
    tests: ["Capture EXPLAIN ANALYZE before and after.", "Measure index-build impact on production-sized data."]
  },
  {
    id: "oversized-react-context",
    title: "High-frequency state in a broad context",
    category: "Performance",
    difficulty: "Advanced",
    technologies: ["TypeScript", "React"],
    symptoms: ["rerender storm", "context", "input lag"],
    intent: "Make live cursor position available to the application.",
    language: "tsx",
    bad: `<AppContext.Provider value={{ user, theme, cursorPosition }}>
  {children}
</AppContext.Provider>`,
    diagnosis: "Every cursor update changes the provider value and rerenders all consumers.",
    impact: "Unrelated pages and components rerender dozens of times per second.",
    correction: `<UserContext.Provider value={user}>
  <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>
</UserContext.Provider>`,
    alternatives: "Keep cursor state local, use an external store with selectors, or isolate it in a narrow provider.",
    tests: ["Profile render counts while moving the cursor.", "Assert unrelated consumers do not rerender."]
  },
  {
    id: "uncleared-interval",
    title: "Polling interval survives unmount",
    category: "Reliability",
    difficulty: "Beginner",
    technologies: ["TypeScript", "React"],
    symptoms: ["memory leak", "duplicate polling", "cleanup"],
    intent: "Refresh activity every five seconds.",
    language: "tsx",
    bad: `useEffect(() => {
  setInterval(refresh, 5000);
}, [refresh]);`,
    diagnosis: "The effect creates intervals without clearing them.",
    impact: "Remounts and dependency changes multiply requests; unmounted screens continue work.",
    correction: `useEffect(() => {
  const id = setInterval(refresh, 5000);
  return () => clearInterval(id);
}, [refresh]);`,
    tests: ["Use fake timers to verify cleanup.", "Change refresh and assert only one interval remains."]
  },
  {
    id: "unchecked-fetch",
    title: "HTTP response parsed before validation",
    category: "Reliability",
    difficulty: "Beginner",
    technologies: ["TypeScript", "React"],
    symptoms: ["unchecked response", "stuck loading", "invalid JSON"],
    intent: "Redirect after checkout.",
    language: "ts",
    bad: `const response = await fetch("/api/checkout", options);
const order = await response.json();
navigate(\`/orders/\${order.id}\`);`,
    diagnosis: "The code assumes every status has valid order JSON and does not guarantee loading cleanup.",
    impact: "Server errors cause misleading parse failures or invalid redirects.",
    correction: `try {
  const response = await fetch("/api/checkout", options);
  if (!response.ok) throw new Error(\`Checkout failed: \${response.status}\`);
  const order = await response.json();
  navigate(\`/orders/\${order.id}\`);
} finally {
  setSubmitting(false);
}`,
    tests: ["Return 500 HTML.", "Return malformed JSON.", "Simulate a network rejection."]
  },
  {
    id: "missing-request-timeout",
    title: "Outbound request without a timeout",
    category: "Reliability",
    difficulty: "Intermediate",
    technologies: ["TypeScript", "Node.js"],
    symptoms: ["hung request", "resource exhaustion", "dependency"],
    intent: "Fetch fraud scoring before accepting payment.",
    language: "ts",
    bad: `const response = await fetch(fraudUrl, { method: "POST", body });`,
    diagnosis: "The request can wait indefinitely for a slow or partitioned dependency.",
    impact: "Server connections and workers accumulate until the service becomes unavailable.",
    correction: `const response = await fetch(fraudUrl, {
  method: "POST",
  body,
  signal: AbortSignal.timeout(2000)
});`,
    alternatives: "Combine timeouts with bounded retries, circuit breaking, and a deliberate fallback policy.",
    tests: ["Hold the dependency open beyond the deadline.", "Verify timeout errors map to the intended fallback."]
  },
  {
    id: "retry-without-idempotency",
    title: "Retrying a non-idempotent payment",
    category: "Reliability",
    difficulty: "Advanced",
    technologies: ["TypeScript", "Node.js"],
    symptoms: ["duplicate charge", "retry", "idempotency"],
    intent: "Retry transient payment-provider failures.",
    language: "ts",
    bad: `return retry(() => payments.charge({ customerId, amount }), { attempts: 3 });`,
    diagnosis: "A timeout may occur after the provider charged the card, so retrying can charge again.",
    impact: "Customers receive duplicate charges during ambiguous failures.",
    correction: `return retry(
  () => payments.charge({ customerId, amount, idempotencyKey: orderId }),
  { attempts: 3 }
);`,
    alternatives: "Persist an operation record and reconcile uncertain outcomes before retrying.",
    tests: ["Simulate a charge followed by a timeout.", "Repeat with the same idempotency key."]
  },
  {
    id: "unsafe-schema-migration",
    title: "Blocking table migration",
    category: "Reliability",
    difficulty: "Advanced",
    technologies: ["SQL"],
    symptoms: ["migration lock", "deployment risk", "downtime"],
    intent: "Require a value for a new column.",
    language: "sql",
    bad: `ALTER TABLE orders
ADD COLUMN region text NOT NULL DEFAULT 'us-east-1';`,
    diagnosis: "On some database versions and table sizes, adding a defaulted non-null column can rewrite or lock the table.",
    impact: "A routine deploy can block reads and writes for a critical table.",
    correction: `ALTER TABLE orders ADD COLUMN region text;
-- Backfill in batches.
ALTER TABLE orders ADD CONSTRAINT orders_region_nn
CHECK (region IS NOT NULL) NOT VALID;
ALTER TABLE orders VALIDATE CONSTRAINT orders_region_nn;`,
    alternatives: "Exact safe sequencing depends on the database engine and version.",
    tests: ["Rehearse on a production-sized copy.", "Measure lock duration and rollback behavior."]
  },
  {
    id: "missing-observability",
    title: "Background failure without observability",
    category: "Reliability",
    difficulty: "Intermediate",
    technologies: ["TypeScript", "Node.js"],
    symptoms: ["silent failure", "background job", "monitoring"],
    intent: "Process webhook events asynchronously.",
    language: "ts",
    bad: `queue.process(async (job) => {
  await handleWebhook(job.data);
});`,
    diagnosis: "The change adds no structured failure logging, metrics, dead-letter handling, or alerting.",
    impact: "Webhook processing can fail for hours while the API still appears healthy.",
    correction: `queue.process(async (job) => {
  try {
    await handleWebhook(job.data);
    metrics.increment("webhook.success");
  } catch (error) {
    logger.error({ error, jobId: job.id }, "Webhook processing failed");
    metrics.increment("webhook.failure");
    throw error;
  }
});`,
    alternatives: "Queue-native dead-lettering and alert policies should complement application signals.",
    tests: ["Force handler failure and assert metric, log, and retry behavior.", "Verify poison messages reach a dead-letter queue."]
  },
  {
    id: "untyped-dispatch-map",
    title: "Untyped runtime dispatch",
    category: "Maintainability",
    difficulty: "Beginner",
    technologies: ["TypeScript", "Node.js"],
    symptoms: ["opaque error", "unsafe lookup", "type contract"],
    intent: "Replace repeated notification branching.",
    language: "ts",
    bad: `const handlers = { email: sendEmail, sms: sendSms };
return handlers[message.channel](message);`,
    diagnosis: "The supported channel set and unsupported-input behavior are implicit.",
    impact: "Unexpected input produces a not-a-function error far from the domain boundary.",
    correction: `type Channel = "email" | "sms";
const handlers: Record<Channel, Handler> = { email: sendEmail, sms: sendSms };
if (!(message.channel in handlers)) throw new UnsupportedChannel(message.channel);
return handlers[message.channel as Channel](message);`,
    tests: ["Compile-time exhaustiveness for new channels.", "Runtime rejection of unknown channels."]
  },
  {
    id: "duplicated-validation",
    title: "Validation rules copied across layers",
    category: "Maintainability",
    difficulty: "Intermediate",
    technologies: ["TypeScript", "React", "Node.js"],
    symptoms: ["duplication", "drift", "validation"],
    intent: "Validate account names in both UI and API.",
    language: "ts",
    bad: `// client
if (name.length < 3 || name.length > 40) ...
// server
if (name.length <= 2 || name.length > 50) ...`,
    diagnosis: "Two independently maintained definitions already disagree.",
    impact: "The UI accepts values the API rejects and future rule changes drift further.",
    correction: `export const accountNameSchema = z.string().trim().min(3).max(40);
// Import in both client form validation and server input parsing.`,
    alternatives: "For separately deployed clients, share a generated contract instead of a runtime package.",
    tests: ["Run the same boundary-value table against client and server validation."]
  },
  {
    id: "boolean-parameter",
    title: "Boolean parameter hides behavior",
    category: "Maintainability",
    difficulty: "Beginner",
    technologies: ["TypeScript"],
    symptoms: ["boolean blindness", "unclear call site", "API design"],
    intent: "Allow report generation with or without archived rows.",
    language: "ts",
    bad: `generateReport(accountId, true, false);`,
    diagnosis: "The call site does not communicate what either boolean controls.",
    impact: "Callers invert flags, and adding another option makes the API harder to understand.",
    correction: `generateReport(accountId, {
  includeArchived: true,
  includeSensitiveFields: false
});`,
    tests: ["Cover each named option and the default configuration."]
  },
  {
    id: "resolver-business-logic",
    title: "Business rules embedded in GraphQL resolvers",
    category: "Maintainability",
    difficulty: "Intermediate",
    technologies: ["GraphQL", "TypeScript", "Node.js"],
    symptoms: ["fat resolver", "duplicated rules", "transport coupling"],
    intent: "Add order cancellation to GraphQL.",
    language: "ts",
    bad: `cancelOrder: async (_, { id }, ctx) => {
  const order = await ctx.db.order.findUnique({ where: { id } });
  if (order.status === "shipped") throw new Error("Too late");
  return ctx.db.order.update({ where: { id }, data: { status: "cancelled" } });
}`,
    diagnosis: "The resolver owns domain policy and persistence orchestration.",
    impact: "REST, jobs, and future transports must duplicate cancellation rules.",
    correction: `cancelOrder: (_root, { id }, ctx) =>
  ctx.orderService.cancel({ orderId: id, actorId: ctx.user.id })`,
    alternatives: "A use-case function is enough; a large class hierarchy is not required.",
    tests: ["Test cancellation policy without GraphQL.", "Keep a thin resolver integration test."]
  },
  {
    id: "missing-change-tests",
    title: "Behavior change without regression tests",
    category: "Maintainability",
    difficulty: "Intermediate",
    technologies: ["TypeScript", "React"],
    symptoms: ["missing tests", "regression risk", "edge case"],
    intent: "Change a date formatter to support user time zones.",
    language: "diff",
    bad: `- formatDate(timestamp)
+ formatDate(timestamp, user.timeZone)
// No tests changed.`,
    diagnosis: "A behaviorally significant change has no examples for daylight-saving or invalid-zone boundaries.",
    impact: "Future refactors can silently reintroduce UTC assumptions.",
    correction: `it.each([
  ["America/Chicago", "2026-03-08T07:30:00Z", "1:30 AM"],
  ["UTC", "2026-03-08T07:30:00Z", "7:30 AM"]
])("formats %s", (zone, timestamp, expected) => { ... });`,
    alternatives: "Contract or visual tests may supplement unit cases, but the behavior needs executable protection.",
    tests: ["DST transition times.", "Invalid time zone fallback.", "Locale-independent assertions."]
  },
  {
    id: "mixed-concerns-component",
    title: "UI component owns transport and domain policy",
    category: "Maintainability",
    difficulty: "Advanced",
    technologies: ["TypeScript", "React"],
    symptoms: ["large component", "mixed concerns", "hard to test"],
    intent: "Add invoice approval to an existing screen.",
    language: "tsx",
    bad: `function InvoicePanel() {
  // 400 lines: fetch, permissions, totals, mutation, notifications, rendering
}`,
    diagnosis: "Transport, authorization interpretation, calculations, mutations, and rendering change for different reasons but live together.",
    impact: "Small UI edits risk business behavior and focused tests require extensive mocking.",
    correction: `function InvoicePanel() {
  const model = useInvoicePanelModel();
  return <InvoiceView {...model} />;
}`,
    alternatives: "Extract around stable responsibilities, not arbitrary line counts.",
    tests: ["Unit-test calculations and permission policy.", "Component-test rendering against a simple view model."]
  }
];

const entries: GuideExample[] = seeds.map((seed, index) => {
  const next = seeds[(index + 1) % seeds.length]!;
  return {
    id: seed.id,
    version: 1,
    slug: seed.id,
    title: seed.title,
    difficulty: seed.difficulty,
    category: seed.category,
    technologies: seed.technologies,
    symptoms: seed.symptoms,
    scenario: `A pull request in a ${seed.technologies.join(", ")} system changes production behavior.`,
    pullRequestIntent: seed.intent,
    language: seed.language,
    problematicCode: seed.bad,
    selfCheck: "What could fail here, and which Issue Category best describes the review concern?",
    diagnosis: seed.diagnosis,
    impact: seed.impact,
    reasoning: `Trace inputs, state, side effects, failure paths, and scale assumptions. ${seed.diagnosis} A strong review comment connects that mechanism to a concrete outcome instead of merely naming a pattern.`,
    warningSigns: seed.symptoms.map((symptom) => `Watch for ${symptom}.`),
    findingNote: `${seed.title}: ${seed.diagnosis} ${seed.impact} Please address this before merge and add regression coverage.`,
    correctionCode: seed.correction,
    alternatives:
      seed.alternatives ??
      "The exact correction depends on surrounding constraints. Preserve the safety property while choosing the smallest coherent design.",
    suggestedTests:
      seed.tests ?? [
        "Add a regression test that fails with the problematic change.",
        "Exercise the relevant failure or boundary condition."
      ],
    relatedIds: [next.id],
    furtherReading: seed.reading ?? []
  };
});

export const guideExamples = validateGuideExamples(entries);
export const guideTechnologies = [
  ...new Set(guideExamples.flatMap((example) => example.technologies))
].sort();
export const guideSymptoms = [
  ...new Set(guideExamples.flatMap((example) => example.symptoms))
].sort();

export function getGuideExample(category: string, slug: string) {
  return guideExamples.find(
    (example) => example.category.toLowerCase() === category.toLowerCase() && example.slug === slug
  );
}

export function guidePath(example: GuideExample) {
  return `/guide/${example.category.toLowerCase()}/${example.slug}`;
}
