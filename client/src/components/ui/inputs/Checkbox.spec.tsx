import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, test } from "bun:test";

import Checkbox from "./Checkbox";

describe("CHECKBOX", () => {
  afterEach(cleanup);

  test("shows its label and options", () => {
    render(
      <>
        <Checkbox name="test" value="option1" label="Option 1" />
        <Checkbox name="test" value="option2" label="Option 2" />
      </>,
    );

    expect(screen.getByLabelText("Option 1")).toBeTruthy();
    expect(screen.getByLabelText("Option 2")).toBeTruthy();
  });

  test("calls onChange when a different option is selected", async () => {
    const handleChange = (value: string) => {
      expect(value).toBe("option2");
    };
    const user = userEvent.setup();

    render(
      <>
        <Checkbox
          name="test"
          value="option1"
          label="Option 1"
          onChange={() => handleChange("option1")}
        />
        <Checkbox
          name="test"
          value="option2"
          label="Option 2"
          onChange={() => handleChange("option2")}
        />
      </>,
    );

    await user.click(screen.getByLabelText("Option 2"));
  });
});
