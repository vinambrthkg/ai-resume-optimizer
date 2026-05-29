import { describe, it, expect } from "vitest";
import { calculateSimpleMatchScore } from "./analysisEngine";

describe("Analysis Engine", () => {
  describe("calculateSimpleMatchScore", () => {
    it("should return 100 for identical text", () => {
      const text = "JavaScript React Node.js TypeScript";
      const score = calculateSimpleMatchScore(text, text);
      expect(score).toBe(100);
    });

    it("should return 0 for completely different text", () => {
      const resume = "Python Django Flask";
      const job = "Java Spring Hibernate";
      const score = calculateSimpleMatchScore(resume, job);
      expect(score).toBe(0);
    });

    it("should return partial score for partial match", () => {
      const resume = "JavaScript React Node.js TypeScript";
      const job = "JavaScript React Vue.js Angular";
      const score = calculateSimpleMatchScore(resume, job);
      expect(score).toBeGreaterThan(0);
      expect(score).toBeLessThan(100);
    });

    it("should be case insensitive", () => {
      const resume = "JAVASCRIPT REACT";
      const job = "javascript react";
      const score = calculateSimpleMatchScore(resume, job);
      expect(score).toBe(100);
    });

    it("should ignore short words", () => {
      const resume = "I am a software engineer";
      const job = "We need a software engineer";
      const score = calculateSimpleMatchScore(resume, job);
      // Should match "software" and "engineer" but ignore "I", "am", "a", "We", "need"
      expect(score).toBeGreaterThan(0);
    });
  });
});
