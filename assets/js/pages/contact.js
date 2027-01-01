import { uiText } from "../content/ui.js";
import { copy } from "../content/site.js";
import { productRecord, originLabel } from "../components/products.js";
import { jewelryOptions, ringIds, ringCopy } from "../content/catalog.js";
import { cartText } from "../content/cart.js";

function contactPage(selectedInquiry, lang) {
  const t = copy[lang],
    piece = selectedInquiry ? productRecord(selectedInquiry.n, lang) : null;
  return `<section class="container form-wrap">
      <h1 class="visually-hidden">${uiText[lang].contactTitle}</h1>
      <p>${t.formText}</p>
      <form id="request" action="https://formspree.io/f/mdekydbn" method="POST" autocomplete="on">
        <input type="hidden" name="inquiry_type" value="General inquiry" />
        <div class="form-honeypot" aria-hidden="true">
          <label for="request-gotcha">Leave this blank</label
          ><input id="request-gotcha" name="_gotcha" tabindex="-1" autocomplete="off" />
        </div>
        ${
          selectedInquiry
            ? `<div class="selection-summary"><div class="selection-summary-copy"><strong>${uiText[lang].selectedPiece}</strong><span>${piece.name}</span></div><img class="selection-summary-image" src="${piece.image}" alt="${piece.name}"><input type="hidden" name="selected_piece" value="${piece.name}">${[
                "diamond-origin",
                "diamond-color",
                "gold-color",
              ]
                .map((key) => {
                  const val = selectedInquiry[key],
                    field =
                      key === "diamond-origin"
                        ? "selected_diamond_origin"
                        : key === "diamond-color"
                          ? "selected_diamond_color"
                          : "selected_gold_color";
                  const opt = jewelryOptions[lang];
                  const labels =
                    key === "diamond-origin"
                      ? [
                          ["confirm", cartText[lang].confirm],
                          ["lab-grown", originLabel(selectedInquiry.n, "lab-grown", lang)],
                          ["natural", originLabel(selectedInquiry.n, "natural", lang)],
                        ]
                      : key === "diamond-color"
                        ? opt.diamond
                        : opt.gold;
                  const label = labels.find(([code]) => code === val)?.[1];
                  return label ? `<input type="hidden" name="${field}" value="${label}">` : ``;
                })
                .join(
                  "",
                )}${ringIds.has(selectedInquiry.n) ? `<input type="hidden" name="selected_ring_size" value="${selectedInquiry["ring-size"] === "consult" ? ringCopy[lang].unsure : selectedInquiry["ring-size"] + " mm"}">` : ""}</div>`
            : ``
        }
        <div class="form-grid">
          <div class="field">
            <label for="name">${t.name}</label
            ><input id="name" name="name" autocomplete="name" required />
          </div>
          <div class="field">
            <label for="email">${t.email}</label
            ><input id="email" name="email" type="email" autocomplete="email" required />
          </div>
        </div>
        <div class="field">
          <label for="location">${t.location}</label
          ><input
            id="location"
            name="location"
            autocomplete="address-level2"
            placeholder="${uiText[lang].locationPlaceholder}"
          />
        </div>
        <div class="field">
          <label for="message">${t.message}</label
          ><textarea
            id="message"
            name="message"
            placeholder="${t.messagePlaceholder}"
            required
          ></textarea>
        </div>
        <details class="contact-options">
          <summary>${t.optional}</summary>
          <div class="form-grid">
            <div class="field">
              <label for="interest">${t.interest}</label
              ><select id="interest" name="jewelry_category">
                <option value="">${t.choose}</option>
                ${t.categories.map((x) => `<option>${x}</option>`).join("")}
              </select>
            </div>
            <div class="field">
              <label for="budget">${t.budget}</label
              ><select id="budget" name="budget_usd">
                <option value="">${t.choose}</option>
                ${t.budgetOptions.map((option, i) => `<option value="${["Under USD 1,000", "USD 1,000–2,999", "USD 3,000–4,999", "USD 5,000–6,999", "USD 7,000–9,999", "USD 10,000–99,999", "USD 100,000–999,999", "USD 1,000,000+"][i]}">${option}</option>`).join("")}
              </select>
            </div>
            <div class="field">
              <label for="diamond">${t.preference}</label
              ><select id="diamond" name="diamond_preference">
                <option value="">${t.choose}</option>
                ${t.stoneOptions.map((x) => `<option>${x}</option>`).join("")}
              </select>
            </div>
            <div class="field">
              <label for="gem">${t.gemPreference}</label
              ><select id="gem" name="colored_gemstone_preference">
                <option value="">${t.choose}</option>
                ${t.stoneOptions.map((x) => `<option>${x}</option>`).join("")}
              </select>
            </div>
          </div>
        </details>
        <p class="form-note">${t.formNote}</p>
        <button class="button fill" type="submit">${t.submit}</button>
        <p id="response" class="success" hidden role="status" aria-live="polite"></p>
      </form>
      <p class="alternate-contact">
        ${uiText[lang].directContact}
        <a
          class="contact-instagram-link"
          href="https://www.instagram.com/tamara_de_launay/"
          target="_blank"
          rel="noopener noreferrer"
          >@tamara_de_launay</a
        >
      </p>
    </section>`;
}

export { contactPage };
