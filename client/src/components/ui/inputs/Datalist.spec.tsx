import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test } from "bun:test";
import { useState } from "react";

import Datalist from "./Datalist";

afterEach(cleanup);

test("filters suggestions and selects with the keyboard while allowing free text", () => {
  render(<Datalist label="Team" suggestions={["Lakers", "Celtics"]} />);
  const input = screen.getByRole("combobox") as HTMLInputElement;
  fireEvent.focus(input);
  fireEvent.change(input, { target: { value: "lak" } });
  expect(screen.getByRole("option").textContent).toBe("Lakers");
  fireEvent.keyDown(input, { key: "ArrowDown" });
  fireEvent.keyDown(input, { key: "Enter" });
  expect(input.value).toBe("Lakers");
  fireEvent.change(input, { target: { value: "Other" } });
  expect(input.value).toBe("Other");
});

test("supports controlled values, mouse selection, and errors", () => {
  function Example() {
    const [value, setValue] = useState("");
    return <Datalist label="Team" suggestions={["Lakers"]} value={value} onValueChange={setValue} inputError={["Choose a team"]} />;
  }
  render(<Example />);
  const input = screen.getByRole("combobox") as HTMLInputElement;
  fireEvent.focus(input);
  fireEvent.mouseDown(screen.getByRole("option"));
  fireEvent.click(screen.getByRole("option"));
  expect(input.value).toBe("Lakers");
  expect(screen.getByText("Choose a team")).toBeTruthy();
});
