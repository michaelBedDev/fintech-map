import { expect, it } from "vitest";
import { initialsOf } from "./initials";

it("usa la primera letra en mayúscula y un color estable", () => {
  expect(initialsOf("ana").initial).toBe("A");
  expect(initialsOf("ana")).toEqual(initialsOf("ana"));
});

it("no parte los emojis ni falla sin nombre", () => {
  expect(initialsOf("🚀 Ana").initial).toBe("🚀");
  expect(initialsOf("").initial).toBe("?");
  expect(initialsOf("").color).toMatch(/^#/);
});
