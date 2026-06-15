import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it } from "vitest";
import { db, repository } from "../../persistence/db";
import { GuideDetailPage } from "./GuideDetailPage";

beforeEach(async () => {
  await db.delete();
  await db.open();
});

describe("GuideDetailPage", () => {
  it("reveals the self-check and persists a bookmark", async () => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
      <QueryClientProvider client={client}>
        <MemoryRouter initialEntries={["/guide/security/sql-injection"]}>
          <Routes>
            <Route path="/guide/:category/:slug" element={<GuideDetailPage />} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>
    );

    expect(await screen.findByRole("heading", { name: "SQL built from user input" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Reveal diagnosis" }));
    expect(screen.getByRole("heading", { name: "Diagnosis and impact" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Bookmark" }));
    await waitFor(async () =>
      expect((await repository.getGuideReadingState()).bookmarkedIds).toContain("sql-injection")
    );
  });
});
