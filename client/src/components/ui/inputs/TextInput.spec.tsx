import { render, screen } from "@testing-library/react";
import { expect, test } from "bun:test";

import TextInput from "./TextInput";

test("shows validation errors when inputError is not empty", () => {
  render(<TextInput label="Email" inputError={["Enter a valid email"]} />);

  expect(screen.getByText("Enter a valid email")).toBeTruthy();
});
