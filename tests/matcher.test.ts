import { describe, expect, it } from "vitest";
import { matchDuty, scorePost } from "@/lib/matcher";
import { kiteledgerSheet } from "@/lib/kiteledger";
import { engineerPost, gstFilingPost, lotusPost, payrollPost, saffronPost } from "@/lib/posts";
import { volopaySheet } from "@/lib/volopay";
import { containsQuote } from "@/lib/text";
import { assertEvidenceInPost, assertYesDutiesInPost } from "@/lib/validate";

const verdict = (text: string) => matchDuty(text, volopaySheet).verdict;

describe("Volopay duty matching", () => {
  it.each([
    "Process vendor invoices in Tally and match them to purchase orders",
    "Pay vendors by NEFT after approval",
    "Check employee reimbursement claims against policy",
    "Issue corporate cards and track card limits",
    "Check for duplicate invoices before payment",
  ])("says yes: %s", (text) => expect(verdict(text)).toBe("yes"));

  it.each(["Capture GST details on each vendor bill", "File GST returns and process vendor invoices"])(
    "says partly when a gap or partial skill is present: %s",
    (text) => expect(verdict(text)).toBe("partly"),
  );

  it.each(["Process monthly payroll and payslips", "File GST returns GSTR-1 and GSTR-3B", "Build APIs for the billing product"])(
    "says no: %s",
    (text) => expect(verdict(text)).toBe("no"),
  );
});

describe("scoring a full post", () => {
  it("keeps an accounts payable post", () => {
    const result = scorePost(saffronPost, volopaySheet);
    expect(result.keep).toBe(true);
    expect(result.score).toBeGreaterThanOrEqual(40);
    expect(result.counts.yes).toBeGreaterThan(0);
  });

  it("keeps an expense claims post", () => {
    expect(scorePost(lotusPost, volopaySheet).keep).toBe(true);
  });

  it("drops payroll, GST filing and engineering posts", () => {
    expect(scorePost(payrollPost, volopaySheet).keep).toBe(false);
    expect(scorePost(gstFilingPost, volopaySheet).keep).toBe(false);
    expect(scorePost(engineerPost, volopaySheet).keep).toBe(false);
  });

  it("scores the sample workspace on billing work, not vendor bills", () => {
    const billing = scorePost(
      `Billing Executive
Responsibilities
- Raise GST tax invoices with HSN codes
- Maintain customer GSTIN on the party master
- Update stock after each invoice`,
      kiteledgerSheet,
    );
    expect(billing.keep).toBe(true);
    expect(scorePost(saffronPost, kiteledgerSheet).keep).toBe(false);
  });
});

describe("quote checks", () => {
  it("accepts a quote that is in the post", () => {
    expect(containsQuote(saffronPost, "Process vendor invoices in Tally")).toBe(true);
    expect(() => assertEvidenceInPost(saffronPost, "Process vendor invoices in Tally and match them to purchase orders")).not.toThrow();
  });

  it("rejects a quote that is not in the post", () => {
    expect(() => assertEvidenceInPost(saffronPost, "This sentence is not in the post at all")).toThrow(/evidence quote/);
  });

  it("rejects a Yes match whose duty is missing from the post", () => {
    expect(() =>
      assertYesDutiesInPost(saffronPost, [
        { text: "Invented duty that is not in the post", verdict: "yes", capabilities: [], gaps: [] },
      ]),
    ).toThrow(/Yes match/);
  });
});
