import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, expect, test } from "bun:test";

import Hero from "./Hero";

afterEach(cleanup);

test("renders the hero heading", async () => {
  const { container } = render(<Hero />);

  const heading = screen.getByRole("heading", {
    level: 1,
    name: /Track your bets without annoying Excel sheets/i,
  });

  expect(heading).toBeTruthy();
  await waitFor(() => {
    expect(container.querySelectorAll('[data-loaded="true"]')).toHaveLength(2);
  });
});

test("prioritizes crumbled paper images and reveals pile on load", async () => {
  const { container } = render(<Hero />);
  const images = container.querySelectorAll('img[alt="crumpled excel"]');

  expect(images.length).toBeGreaterThan(0);

  const firstImg = images[0] as HTMLImageElement;
  expect(firstImg.getAttribute("fetchpriority")).toBe("high");
  expect(firstImg.getAttribute("decoding")).toBe("sync");
  expect(firstImg.getAttribute("loading")).toBe("eager");

  const pile = firstImg.parentElement;
  fireEvent.load(firstImg);

  await waitFor(() => {
    expect(pile?.getAttribute("data-loaded")).toBe("true");
    expect(container.querySelectorAll('[data-loaded="true"]')).toHaveLength(2);
  });
});
