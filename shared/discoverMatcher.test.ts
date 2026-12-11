import { describe, expect, it } from "vitest";
import { matchDiscover } from "./discoverMatcher";

describe("matchDiscover (KEMI discover replication)", () => {
  it("matches the singing chip to Music & Dance at 95%", () => {
    const match = matchDiscover("I love singing");
    expect(match?.tags).toEqual(["Singing"]);
    expect(match?.best.pathway).toBe("Arts and Sports Science");
    expect(match?.best.track).toBe("Arts");
    expect(match?.best.percent).toBe(95);
    expect(match?.best.subjects).toEqual(["Music & Dance"]);
    expect(match?.best.careersOther).toHaveLength(15);
    expect(match?.others).toEqual([]);
  });

  it("matches fixing cars to Power Mechanics at 93%", () => {
    const match = matchDiscover("fixing cars");
    expect(match?.tags).toEqual(["Repairing machinery", "Cars and engines"]);
    expect(match?.best.track).toBe("Technical Studies");
    expect(match?.best.percent).toBe(93);
    expect(match?.best.subjects).toEqual(["Power Mechanics"]);
  });

  it("matches helping sick people to the Pure Sciences triple plus a Languages secondary", () => {
    const match = matchDiscover("helping sick people");
    expect(match?.tags).toEqual([
      "Caring for the sick",
      "Speaking to people",
      "Police and keeping people safe",
    ]);
    expect(match?.best.track).toBe("Pure Sciences");
    expect(match?.best.percent).toBe(90);
    expect(match?.best.subjects).toEqual([
      "Biology",
      "Literature in English",
      "History & Citizenship",
    ]);
    expect(match?.others).toHaveLength(1);
    expect(match?.others[0].track).toBe("Languages & Literature");
    expect(match?.others[0].percent).toBe(83);
  });

  it("matches business and coding chips", () => {
    expect(matchDiscover("business and selling")?.best.subjects).toEqual(["Business Studies"]);
    expect(matchDiscover("business and selling")?.best.percent).toBe(93);
    expect(matchDiscover("coding and computers")?.tags).toEqual([
      "Coding and computers",
      "Computers",
    ]);
    expect(matchDiscover("coding and computers")?.best.subjects).toEqual(["Computer Studies"]);
    expect(matchDiscover("coding and computers")?.best.percent).toBe(95);
  });

  it("matches drawing/painting and doctor phrasing", () => {
    expect(matchDiscover("I love drawing and painting")?.best.subjects).toEqual(["Fine Arts"]);
    expect(matchDiscover("I love drawing and painting")?.best.percent).toBe(90);
    const doctor = matchDiscover("I want to be a doctor helping patients");
    expect(doctor?.tags).toEqual(["Doctors and hospitals"]);
    expect(doctor?.best.subjects).toEqual(["Biology"]);
    expect(doctor?.best.percent).toBe(92);
  });

  it("returns null for gibberish and empty input", () => {
    expect(matchDiscover("zzqq gibberish nothing")).toBeNull();
    expect(matchDiscover("   ")).toBeNull();
  });
});
