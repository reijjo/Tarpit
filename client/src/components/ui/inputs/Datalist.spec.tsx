import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test } from "bun:test";
import { useState } from "react";

import Datalist from "./Datalist";

afterEach(cleanup);

test("filters suggestions and selects with the keyboard while allowing free text", () => {
  render(<Datalist label="Sport/League" suggestions={["nhl", "nba"]} />);
  const input = screen.getByRole("combobox") as HTMLInputElement;
  fireEvent.focus(input);
  fireEvent.change(input, { target: { value: "Nh" } });
  expect(screen.getByRole("option").textContent).toBe("NHL");
  fireEvent.keyDown(input, { key: "ArrowDown" });
  fireEvent.keyDown(input, { key: "Enter" });
  expect(input.value).toBe("NHL");
  fireEvent.change(input, { target: { value: "new league" } });
  expect(input.value).toBe("new league");
});

test("supports controlled values, mouse selection, and errors", () => {
  function Example() {
    const [value, setValue] = useState("");
    return (
      <Datalist
        label="Sport/League"
        suggestions={["premier league"]}
        value={value}
        onValueChange={setValue}
        inputError={["Choose a league"]}
      />
    );
  }
  render(<Example />);
  const input = screen.getByRole("combobox") as HTMLInputElement;
  fireEvent.focus(input);
  const option = screen.getByRole("option", { name: "Premier League" });
  fireEvent.mouseDown(option);
  fireEvent.click(option);
  expect(input.value).toBe("Premier League");
  expect(screen.getByText("Choose a league")).toBeTruthy();
});
