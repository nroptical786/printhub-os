export interface ShopPricingSpec {
  bwSingle?: number;
  bwDouble?: number;
  colorSingle?: number;
  colorDouble?: number;
  binding?: number;
  lamination?: number;
  coverPage?: number;
}

export interface PriceInput {
  totalSourcePages: number;
  copies: number;
  colorMode: "bw" | "color";
  paperSize: string;
  sides: "single" | "double";
  pagesPerSheet: number;
  coverPage: boolean;
  pricing: ShopPricingSpec;
  gstRate: number;
  gstEnabled: boolean;
}

export function calculateAuthoritativePrice(input: PriceInput) {
  const nUp = Math.max(1, input.pagesPerSheet || 1);
  const logicalPages = Math.max(1, Math.ceil(input.totalSourcePages / nUp)) * Math.max(1, input.copies);
  const sheets = input.sides === "double" ? Math.ceil(logicalPages / 2) : logicalPages;

  const bwSingle = Number(input.pricing.bwSingle ?? 2);
  const bwDouble = Number(input.pricing.bwDouble ?? 3);
  const colorSingle = Number(input.pricing.colorSingle ?? 10);
  const colorDouble = Number(input.pricing.colorDouble ?? 16);
  const coverRate = Number(input.pricing.coverPage ?? 5);

  let perPageRate = bwSingle;
  if (input.colorMode === "bw") {
    perPageRate = input.sides === "double" ? bwDouble / 2 : bwSingle;
  } else {
    perPageRate = input.sides === "double" ? colorDouble / 2 : colorSingle;
  }

  const sizeMultiplier = input.paperSize === "A3" ? 2 : 1;
  const printingCost = Number((logicalPages * perPageRate * sizeMultiplier).toFixed(2));
  const extras = input.coverPage ? Number((coverRate * Math.max(1, input.copies)).toFixed(2)) : 0;
  const subtotal = Number((printingCost + extras).toFixed(2));
  const gstAmount = input.gstEnabled ? Number((subtotal * input.gstRate).toFixed(2)) : 0;
  const total = Number((subtotal + gstAmount).toFixed(2));

  return {
    totalPages: logicalPages,
    sheets,
    printingCost,
    extras,
    subtotal,
    gstAmount,
    total,
  };
}
