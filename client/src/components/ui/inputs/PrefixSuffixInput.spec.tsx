import { render, screen } from "@testing-library/react";
import { expect, test } from "bun:test";

import PrefixSuffixInput from "./PrefixSuffixInput";

test("renders text and element prefix/suffix alongside the input", () => {
  render(
    <PrefixSuffixInput
      label="Stake"
      prefix="€"
      suffix={<span data-testid="suffix-icon">EUR</span>}
      placeholder="0.00"
    />,
  );

  expect(screen.getByLabelText("Stake")).toBeTruthy();
  expect(screen.getByText("€")).toBeTruthy();
  expect(screen.getByTestId("suffix-icon")).toBeTruthy();
});

test("shows validation errors when inputError is not empty", () => {
  render(
    <PrefixSuffixInput
      label="Stake"
      prefix="€"
      inputError={["Enter a valid stake"]}
    />,
  );

  expect(screen.getByText("Enter a valid stake")).toBeTruthy();
});
