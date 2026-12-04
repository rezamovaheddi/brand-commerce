import {
  FREE_GIFT_THRESHOLD_MINOR,
  FREE_SHIPPING_THRESHOLD_MINOR,
  STANDARD_SHIPPING_MINOR,
  shippingMinorFor,
} from "./commerce-rules";

describe("Commerce rules — shipping and gift thresholds (single source)", () => {
  it("charges the standard fee below the free-shipping threshold", () => {
    expect(shippingMinorFor(0)).toBe(STANDARD_SHIPPING_MINOR);
    expect(shippingMinorFor(FREE_SHIPPING_THRESHOLD_MINOR - 1)).toBe(STANDARD_SHIPPING_MINOR);
  });

  it("ships for free from the threshold upwards", () => {
    expect(shippingMinorFor(FREE_SHIPPING_THRESHOLD_MINOR)).toBe(0);
    expect(shippingMinorFor(FREE_GIFT_THRESHOLD_MINOR)).toBe(0);
  });

  it("never places the gift milestone below the free-shipping one", () => {
    expect(FREE_GIFT_THRESHOLD_MINOR).toBeGreaterThanOrEqual(FREE_SHIPPING_THRESHOLD_MINOR);
  });

  it("expresses the published toman thresholds in rial minor units", () => {
    expect(FREE_SHIPPING_THRESHOLD_MINOR / 10).toBe(2_500_000);
    expect(FREE_GIFT_THRESHOLD_MINOR / 10).toBe(4_500_000);
    expect(STANDARD_SHIPPING_MINOR / 10).toBe(55_000);
  });
});
