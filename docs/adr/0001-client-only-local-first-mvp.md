# Use a client-only local-first architecture for the MVP

The MVP will be a React and TypeScript single-page application built with Vite, with active reviews, history, and personal progress persisted in IndexedDB. This deliberately avoids a backend and authentication so the first release can validate the individual review-practice workflow; domain logic and persistence access must remain separable so cloud accounts and sync can be added later.
