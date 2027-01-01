import { validProductId } from "../content/products.js";
function readSelectedInquiry() {
  let selectedInquiry = null;
  try {
    const candidate = JSON.parse(sessionStorage.getItem("atelier-inquiry") || "null");
    if (
      candidate &&
      validProductId(candidate.n) &&
      Date.now() - candidate.time < 30 * 60 * 1000
    )
      selectedInquiry = candidate;
  } catch (_) {}

  return selectedInquiry;
}
export { readSelectedInquiry };
