export type ModuleStatus = "live" | "scaffold";

export type VendorModule = {
  id: string;
  title: string;
  description: string;
  status: ModuleStatus;
  /** Set this once the route exists and status is "live". */
  href?: string;
};

export type VendorSection = {
  title: string;
  modules: VendorModule[];
};

// To add a feature, add an entry here. The page needs no changes.
export const vendorSections: VendorSection[] = [
  {
    title: "Selling",
    modules: [
      { id: "products", title: "Products", description: "Create listings and manage stock", status: "live", href: "/vendor/products" },
      { id: "orders", title: "Orders", description: "Review and fulfil vendor orders", status: "scaffold" },
    ],
  },
  {
    title: "Money",
    modules: [
      { id: "earnings", title: "Earnings", description: "View commissions and payable balance", status: "scaffold" },
      { id: "settlements", title: "Settlements", description: "Track payout status", status: "scaffold" },
    ],
  },
  {
    title: "Account",
    modules: [
      { id: "kyc", title: "KYC profile", description: "Submit business verification", status: "scaffold" },
    ],
  },
];