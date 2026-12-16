import { mock } from "bun:test";

import { GlobalRegistrator } from "@happy-dom/global-registrator";

GlobalRegistrator.register({ url: "http://localhost:3000/" });

export const redirectMock = mock((url: string): never => {
  throw new Error(`NEXT_REDIRECT:${url}`);
});
export const refreshMock = mock(() => {});

mock.module("next/navigation", () => ({
  redirect: redirectMock,
  useRouter: () => ({ refresh: refreshMock }),
}));
