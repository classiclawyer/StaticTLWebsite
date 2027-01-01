import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { products, productIds, productRoutes, validProductId, availableOrigins, defaultOrigin } from "../assets/js/content/products.js";
import { routePath, validRoute, locationRoute } from "../assets/js/core/urls.js";
import { productRecord, productPrice, productDetailPrice } from "../assets/js/components/products.js";
import { renderPage } from "../assets/js/core/render-page.js";
import { setLanguage } from "../assets/js/core/language.js";
import { writeLocal } from "../assets/js/core/storage.js";
import { readWishlist } from "../assets/js/features/wishlist.js";
import { readCart } from "../assets/js/features/cart.js";
import { shareUrl, encodeShare } from "../assets/js/features/sharing.js";
import { importSharedSelections } from "../assets/js/features/shared-selections.js";
import { readSelectedInquiry } from "../assets/js/features/selected-inquiry.js";
import { bindProductEvents } from "../assets/js/features/product-events.js";
import { picturedGold } from "../assets/js/content/catalog.js";

assert.equal(productIds.size, products.length, "Unique product IDs");
for (const product of products) {
  assert.ok(validProductId(product.id));
  assert.ok(productRoutes.includes(`piece-${product.id}`));
  assert.ok(!("lab cost in USD" in product) && !("natural cost" in product));
  for (const language of ["en", "ko"]) {
    const n = product.id, route = `piece-${n}`;
    setLanguage(language);
    assert.ok(validRoute(route));
    assert.equal(locationRoute({pathname:routePath(route, language),hash:"",search:""}).route,route);
    const html = await readFile(new URL(`../dist${routePath(route,language)}index.html`,import.meta.url),"utf8");
    const record = productRecord(n,language);
    const origins = availableOrigins(n,language);
    assert.ok(origins.length > 0);
    assert.ok(html.includes(record.name));
    assert.ok(html.includes(`src="/${product.image}"`));
    assert.ok(html.includes(productPrice(record.spec,defaultOrigin(n,language),language)));
    const note = [1,2,4,7,8,9].includes(n) ? (language === "ko" ? " (14K 골드 기준)" : " (in 14K gold)") : "";
    assert.ok(html.includes(`aria-live="polite">${productDetailPrice(record,undefined,language)}</p>`));
    for (const origin of origins) {
      assert.equal(productDetailPrice(record,origin,language),productPrice(record.spec,origin,language)+note);
    }
    if (!note) assert.ok(!html.includes(language === "ko" ? "(14K 골드 기준)" : "(in 14K gold)"));
    assert.ok(!html.includes("https://drive.google.com/"));
    for (const origin of ["lab-grown","natural"]) {
      assert.equal(html.includes(`value="${origin}"`),origins.includes(origin));
    }
    if (product["gold-purity"] === "Pt900") assert.ok(html.includes(language==="ko" ? "금속" : "Metal"));
    if (product["center-kind"] && record.spec.center) assert.ok(html.includes(language==="ko" ? "중심 보석" : "Center stone"));
    const cart = [{n,origin:defaultOrigin(n,language),color:product["diamond-color"]||"other",gold:picturedGold[n],size:"consult",qty:1}];
    writeLocal("atelier-cart",JSON.stringify(cart));
    assert.equal(readCart().length,1,"Product survives bag reload");
    assert.ok(renderPage("cart",{language,cart}).includes(record.name));
    writeLocal("atelier-wishlist",JSON.stringify([n,9999,0]));
    assert.deepEqual(readWishlist(),[n]);
    const displayedPrice = { textContent: "" };
    let selectedOrigin = defaultOrigin(n,language), changeOrigin;
    globalThis.document = {
      getElementById: id => id === `product-price-detail-${n}` ? displayedPrice : null,
      querySelector: selector => selector === `input[name="diamond-origin-detail-${n}"]:checked` ? {value:selectedOrigin} : null,
      querySelectorAll: selector => selector.startsWith(".product-detail") ? [{addEventListener: (_, listener) => { changeOrigin = listener; }}] : []
    };
    bindProductEvents({pieceNumber:[null,String(n)],sharedParams:new URLSearchParams(),render(){}});
    assert.equal(displayedPrice.textContent,productDetailPrice(record,selectedOrigin,language));
    for (const origin of origins) {
      selectedOrigin = origin;
      changeOrigin();
      assert.equal(displayedPrice.textContent,productDetailPrice(record,origin,language));
    }
    globalThis.document = {querySelector:()=>null,getElementById:()=>null};
    assert.equal(new URL(shareUrl("piece",n)).pathname,routePath(route,language));
    assert.equal(new URL(shareUrl("piece",n)).searchParams.get("o"),defaultOrigin(n,language));
    globalThis.location = {href:`https://tamaradelaunay.com/${language}/wishlist/?items=${n}`};
    globalThis.window = {};
    writeLocal("atelier-wishlist","[]");
    importSharedSelections("wishlist",`items=${n},9999`);
    assert.deepEqual(readWishlist(),[n],"Shared wishlist accepts catalog IDs only");
    window.__importedShareLink = "";
    location.href = `https://tamaradelaunay.com/${language}/cart/`;
    writeLocal("atelier-cart","[]");
    importSharedSelections("cart",`items=${encodeShare([[n,defaultOrigin(n,language),cart[0].color,cart[0].gold,"consult",1]])}`);
    assert.equal(readCart()[0].n,n,"Shared bag retains new products");
    globalThis.sessionStorage = {getItem:()=>JSON.stringify({n,time:Date.now()})};
    assert.equal(readSelectedInquiry().n,n);
  }
}
for(const id of [0,-1,9999,1.5,"10",null]) assert.ok(!validProductId(id));
for(const route of ["piece-0","piece-01","piece-9999","piece-1x"]) assert.ok(!validRoute(route));
console.log(`PASS ${products.length} catalog records: localized details/prices, available origins, materials, bag, wishlist, sharing, and inquiry selection`);
