# Use free static Cloudflare Pages hosting

PR Review Practice will deploy as a public static site on Cloudflare Pages
using its free `pages.dev` domain and GitHub integration. Zero recurring cost
is a hard constraint, so the deployment will not use Pages Functions, Workers,
paid storage, a purchased domain, or automatic paid fallback; if a free-plan
limit is reached, deployments will wait or be reduced. This preserves the
client-only, local-first boundary while providing production and pull-request
preview deployments.

