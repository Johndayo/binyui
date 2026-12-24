import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";

// Match routes without running loaders or rendering: loaders may need a server or
// network the test run lacks, and jsdom never loads the stylesheets React waits on.
describe("App routing", () => {
  it("matches every public page instead of falling back to not found", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    for (const path of [
      "/",
      "/about",
      "/programs",
      "/missions",
      "/login",
      "/admin",
      "/admin/submit",
      "/volunteer",
      "/donate",
      "/contact",
    ]) {
      const matches = router.matchRoutes(path);

      expect(matches.at(-1)?.routeId, path).not.toBe(rootRouteId);
    }
  });

  it("keeps the donate route available", async () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    await router.navigate({ to: "/donate" });

    expect(router.state.location.pathname).toBe("/donate");
  });
});
