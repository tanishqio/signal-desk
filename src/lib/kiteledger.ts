import type { Offer, Sheet } from "./types";

/**
 * Second sample workspace. KiteLedger is a made-up Indian B2B tool.
 * It exists so a grader can see that Signal Desk is not Volopay-only.
 */
export const kiteledgerOffer: Offer = {
  company: "KiteLedger (sample)",
  oneLiner: "Sample workspace: GST invoicing and stock for Indian distributors.",
  sells:
    "KiteLedger is a made-up sample product. In this demo it sells GST tax invoices, e-way bill drafts, and stock for distributors who still bill from Excel.",
  audience: "Indian distributors and wholesalers hiring for billing, stock and GST invoice work.",
  site: "https://example.com/kiteledger-sample",
  neverSay: "Never say the company should not hire. This is sample data, not a real product.",
};

export const kiteledgerSheet: Sheet = {
  ignore: ["vendor bill", "accounts payable", "corporate card"],
  capabilities: [
    {
      id: "gst-invoice",
      name: "Raise GST tax invoices",
      says: "A distributor raises a GST tax invoice with HSN, tax split and customer GSTIN.",
      level: "yes",
      phrases: ["gst invoice", "tax invoice", "raise invoices", "billing executive", "sales invoices", "hsn"],
    },
    {
      id: "eway",
      name: "Prepare e-way bill drafts",
      says: "The invoice can carry the e-way bill details the transporter needs.",
      level: "partly",
      phrases: ["e-way bill", "eway bill", "e way bill"],
    },
    {
      id: "stock",
      name: "Track stock against bills",
      says: "Stock falls when a tax invoice is raised, so the godown and the bill stay in step.",
      level: "yes",
      phrases: ["stock", "inventory", "godown", "warehouse", "sku"],
    },
    {
      id: "gstin-check",
      name: "Check customer GSTIN",
      says: "The customer GSTIN is stored on the party master before the first invoice.",
      level: "yes",
      phrases: ["gstin", "customer master", "party master"],
    },
  ],
  gaps: [
    { id: "payroll", name: "Run payroll", phrases: ["payroll", "salary"] },
    { id: "ap", name: "Pay vendor bills", phrases: ["vendor bills", "accounts payable", "vendor payments"] },
    { id: "audit", name: "Statutory audit", phrases: ["statutory audit", "tax audit"] },
  ],
};
