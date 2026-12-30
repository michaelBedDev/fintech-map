import { expect, it } from "vitest";
import { formatCount } from "./format";

it.each([
  [0, "0"],
  [7, "7"],
  [10, "10+"],
  [27, "20+"],
  [99, "90+"],
  [450, "400+"],
  [999, "900+"],
  [1000, "1k+"],
  [1234, "1.2k+"],
  [9999, "9.9k+"],
  [12345, "12k+"],
])("formatCount(%i) = %s", (n, expected) => {
  expect(formatCount(n)).toBe(expected);
});
