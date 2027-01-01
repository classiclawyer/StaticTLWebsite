// One catalog source, loaded by the browser or the static builder.
const catalogUrl = new URL("./collection.json", import.meta.url);
let products;
if (catalogUrl.protocol === "file:") {
  const { readFile } = await import("node:fs/promises");
  products = JSON.parse(await readFile(catalogUrl, "utf8"));
} else {
  const response = await fetch(catalogUrl);
  if (!response.ok) throw new Error("Could not load the product catalog.");
  products = await response.json();
}
const productIds = new Set(products.map(product => product.id));
const productRoutes = products.map(product => `piece-${product.id}`);
const validProductId = id => Number.isInteger(id) && productIds.has(id);
function availableOrigins(n, language = "en") {
  const product = products.find(p => p.id === n);
  if (!product) return [];
  const currency = language === "ko" ? "krw" : "eur";
  return [["lab-grown", "Lab"], ["natural", "Nat"]]
    .filter(([, key]) => typeof product[`${key}-${currency}`] === "number")
    .map(([origin]) => origin);
}
function defaultOrigin(n, language = "en") { return availableOrigins(n, language)[0] || "confirm"; }
export { products, productIds, productRoutes, validProductId, availableOrigins, defaultOrigin };
