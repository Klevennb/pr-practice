import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it } from "vitest";
import { db } from "../../persistence/db";
import { GuideCatalogPage } from "./GuideCatalogPage";

beforeEach(async () => {
  await db.delete();
  await db.open();
});

function renderCatalog() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter>
        <GuideCatalogPage />
      </MemoryRouter>
    </QueryClientProvider>
  );
}

describe("GuideCatalogPage", () => {
  it("filters examples by full-text search", async () => {
    renderCatalog();
    expect(await screen.findByText("30 examples")).toBeInTheDocument();
    await userEvent.type(
      screen.getByPlaceholderText("Search issues, symptoms, and technologies"),
      "SQL built"
    );
    expect(screen.getByText("1 examples")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "SQL built from user input" })).toBeInTheDocument();
  });
});
