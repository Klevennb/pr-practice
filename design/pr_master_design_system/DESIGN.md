---
name: PR Master Design System
colors:
  surface: '#0b1326'
  surface-dim: '#0b1326'
  surface-bright: '#31394d'
  surface-container-lowest: '#060e20'
  surface-container-low: '#131b2e'
  surface-container: '#171f33'
  surface-container-high: '#222a3d'
  surface-container-highest: '#2d3449'
  on-surface: '#dae2fd'
  on-surface-variant: '#c2c6d6'
  inverse-surface: '#dae2fd'
  inverse-on-surface: '#283044'
  outline: '#8c909f'
  outline-variant: '#424754'
  surface-tint: '#adc6ff'
  primary: '#adc6ff'
  on-primary: '#002e6a'
  primary-container: '#4d8eff'
  on-primary-container: '#00285d'
  inverse-primary: '#005ac2'
  secondary: '#4edea3'
  on-secondary: '#003824'
  secondary-container: '#00a572'
  on-secondary-container: '#00311f'
  tertiary: '#ffb95f'
  on-tertiary: '#472a00'
  tertiary-container: '#ca8100'
  on-tertiary-container: '#3e2400'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#d8e2ff'
  primary-fixed-dim: '#adc6ff'
  on-primary-fixed: '#001a42'
  on-primary-fixed-variant: '#004395'
  secondary-fixed: '#6ffbbe'
  secondary-fixed-dim: '#4edea3'
  on-secondary-fixed: '#002113'
  on-secondary-fixed-variant: '#005236'
  tertiary-fixed: '#ffddb8'
  tertiary-fixed-dim: '#ffb95f'
  on-tertiary-fixed: '#2a1700'
  on-tertiary-fixed-variant: '#653e00'
  background: '#0b1326'
  on-background: '#dae2fd'
  surface-variant: '#2d3449'
typography:
  display-lg:
    fontFamily: Inter
    fontSize: 48px
    fontWeight: '700'
    lineHeight: 56px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '600'
    lineHeight: 40px
    letterSpacing: -0.01em
  headline-lg-mobile:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  headline-md:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-sm:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  code-block:
    fontFamily: JetBrains Mono
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 22px
  label-caps:
    fontFamily: JetBrains Mono
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.05em
  status-badge:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 12px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  unit: 4px
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
  gutter: 20px
  container-max: 1440px
---

## Brand & Style

This design system is built on the philosophy of **Modern Engineering**: a marriage of technical precision and premium aesthetics. It targets professional developers and engineering leads who require a high-productivity environment that minimizes cognitive load while maximizing information density.

The style is **Modern Corporate** with a technical edge. It leverages a dark-themed foundation to reduce eye strain during long sessions, utilizing subtle borders and layered surfaces rather than heavy shadows to define hierarchy. The emotional response is one of "calm control"—it should feel like a high-performance IDE where every pixel serves a functional purpose.

Key stylistic markers include:
- **Precision:** Strict adherence to grid lines and mathematical spacing.
- **Clarity:** Distinct color coding for system statuses (git-inspired).
- **Subtlety:** Low-contrast borders (1px) used to compartmentalize complex data.

## Colors

The palette is optimized for a dark-mode-first developer experience. 

- **Foundations:** The core interface is built on "Deep Slate" and "Navy" tones. The background uses a near-black slate to provide maximum contrast for text, while surfaces use slightly lighter navy-slates to create perceived depth.
- **Interactive:** "Electric Blue" (#3B82F6) is reserved exclusively for primary actions, links, and active states.
- **Status Accents:** We employ a "Code-Editor" logic for semantic feedback:
    - **Emerald:** PR approvals, successful builds, and merged states.
    - **Amber:** Review requested, CI/CD warnings, or "In Progress."
    - **Ruby:** Merge conflicts, failed tests, and blocked PRs.
- **Borders:** Use a muted slate-gray to define component boundaries without creating visual noise.

## Typography

This system uses a dual-font strategy to distinguish between UI orchestration and technical content.

- **UI Sans (Inter):** Used for all navigation, headings, and interface labels. It provides a clean, neutral canvas that remains legible even at small sizes in dense dashboards.
- **Technical Mono (JetBrains Mono):** Used for code snippets, commit hashes, file paths, and terminal output. It signals "technical data" to the user immediately.
- **Hierarchy:** We use a tight scale. Most UI labels should reside in the `body-sm` (14px) range to allow for high information density. `label-caps` in Monospace should be used for section headers in sidebars or metadata descriptors.

## Layout & Spacing

The layout utilizes a **fluid grid system** built on a 4px baseline shift.

- **Grid Model:** A 12-column grid for desktop with 20px gutters. For the dashboard view, a fixed-width left navigation (240px) is preferred, with a fluid main content area.
- **Density:** High density is favored. Use `md` (16px) padding for standard cards and `sm` (8px) for list items. 
- **Responsive Behavior:** 
    - **Desktop:** 12 columns, 24px margins.
    - **Tablet:** 8 columns, 16px margins.
    - **Mobile:** 4 columns, 12px margins. Large headlines (display-lg) should scale down to `headline-lg-mobile`.
- **Sidebars:** Right-hand sidebars for PR metadata (Reviewers, Labels, Projects) should be sticky and use `body-sm` typography to maximize vertical space.

## Elevation & Depth

Hierarchy is established through **Tonal Layering** and **Subtle Outlines** rather than dramatic shadows.

- **Level 0 (Background):** `#020617` — The primary canvas.
- **Level 1 (Surface):** `#0F172A` — Primary cards and containers. Use a 1px border of `#334155` for definition.
- **Level 2 (Elevated):** `#1E293B` — Hover states, dropdown menus, and modals.
- **Shadows:** Only used on Level 2 elements. Use a tight, low-opacity shadow: `0 4px 12px rgba(0, 0, 0, 0.5)`.
- **Active State:** For active inputs or focused cards, transition the border color to the primary `Electric Blue` (#3B82F6).

## Shapes

The design system uses a **Rounded** shape language to soften the "coldness" of the dark technical theme.

- **Standard Elements:** Buttons, input fields, and cards use a `0.5rem` (8px) corner radius.
- **Large Components:** Modals and main dashboard containers use `1rem` (16px) for `rounded-lg`.
- **Small Elements:** Status badges and tags use `0.25rem` (4px) to maintain a crisp, structured look.
- **Toggle Switches:** Always use the pill-shape (`rounded-full`) for the track and thumb to clearly distinguish them from buttons.

## Components

- **Buttons:** 
    - **Primary:** Solid Electric Blue with white text. 8px radius.
    - **Secondary:** Transparent with a 1px Slate border.
    - **Danger:** Ghost style with Ruby text, turning solid Ruby on hover.
- **Status Badges:** Use a "Dimmed Fill" style—a low-opacity version of the status color for the background (15% opacity) with a high-contrast version for the text. 4px radius.
- **Input Fields:** Deep Slate background with a 1px Slate border. On focus, the border turns Electric Blue with a subtle 2px blue outer glow.
- **Chips/Tags:** Monospace font (`label-caps`), light slate background, used for branch names and git tags.
- **Lists:** Clean rows with 1px bottom borders. Hover state changes the row background to a slightly lighter Navy Slate.
- **Diff View:** For code blocks, use JetBrains Mono. Additive lines (green background, + prefix) and Subtractive lines (red background, - prefix) should use low-saturation background tints to ensure text remains the primary focus.
- **Progress Bars:** Use a thin (4px) height for CI/CD progress, utilizing the Emerald/Amber/Ruby palette.