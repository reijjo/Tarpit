import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, test } from "bun:test";

import Select from "./Select";

const options = [
  { value: "option1", label: "Option 1" },
  { value: "option2", label: "Option 2" },
];

describe("SELECT", () => {
  afterEach(cleanup);

  test("shows its label and options", () => {
    render(
      <Select
        label="Test Select"
        options={options}
        value="option1"
        onChange={() => {}}
      />,
    );

    expect(screen.getByLabelText("Test Select")).toBeTruthy();
    expect(screen.getByRole("option", { name: "Option 1" })).toBeTruthy();
    expect(screen.getByRole("option", { name: "Option 2" })).toBeTruthy();
  });

  test("renders the info button when info prop is true", () => {
    render(
      <Select
        label="Test Select"
        options={options}
        value="option1"
        onChange={() => {}}
        info
      />,
    );

    expect(screen.getByRole("button")).toBeTruthy();
  });

  test("calls onChange when a different option is selected", async () => {
    const handleChange = (value: string) => {
      expect(value).toBe("option2");
    };
    const user = userEvent.setup();

    render(
      <Select
        label="Test Select"
        options={options}
        value="option1"
        onChange={handleChange}
      />,
    );

    await user.selectOptions(
      screen.getByRole("combobox", { name: "Test Select" }),
      "option2",
    );
  });
});
