import { describe, expect, it } from "vitest";
import {
  MIN_REFLECTION_WORDS,
  countReflectionWords,
} from "@/lib/reflectionWords";

describe("reflection words", () => {
  it("requires at least 50 reflection words to complete a lesson", () => {
    expect(MIN_REFLECTION_WORDS).toBe(50);
    expect(countReflectionWords("")).toBe(0);
    expect(countReflectionWords("one two three")).toBe(3);
    expect(countReflectionWords(Array(49).fill("word").join(" "))).toBe(49);
    expect(countReflectionWords(Array(50).fill("word").join(" "))).toBe(50);
    expect(countReflectionWords(Array(51).fill("word").join(" "))).toBe(51);
  });

  it("counts words in reflection editor HTML", () => {
    expect(countReflectionWords("<p>Hello <b>brave</b> new world</p>")).toBe(4);
    expect(countReflectionWords("<br>")).toBe(0);
    expect(countReflectionWords("  spaced   out\nwords  ")).toBe(3);
  });
});
