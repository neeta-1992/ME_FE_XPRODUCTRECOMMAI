import products from '../aiData/sampleData.json';
import recommendations from '../aiData/sampleProductData.json';

export const FALLBACK = 'Sorry, I did not understand your query!';
export const STAGES = {
  PRODUCT: 'productSelection',
  BUDGET: 'waitingForBudget',
  DONE: 'recommendationCompleted',
};

const clean = (s) => s.replace(/,/g, '').replace(/₹|rs\.?|inr/gi, '').replace(/\s+/g, ' ').trim().toLowerCase();
// "500-1000", "500 to 1000" -> "500 - 1000"
const normalizeRange = (s) => clean(s).replace(/(\d+)\s*(?:-|–|to)\s*(\d+)/, '$1 - $2');

const findProduct = (text) => products.find((p) => p.question.toLowerCase() === clean(text));

// Budget choices come from the response text: "Please select your budget (500 - 1000, 1000 - 1500, ...)"
export function getBudgetOptions(product) {
  const inside = product.response.match(/\(([^)]*)\)/);
  return inside ? inside[1].split(',').map((o) => o.trim()).filter(Boolean) : [];
}

const findRecommendation = (productName, range) =>
  recommendations.find((r) => r.question.toLowerCase() === `${productName} ${range}`.toLowerCase());

function recommend(productName, range) {
  const rec = findRecommendation(productName, range);
  return rec && { text: rec.response.join('\n'), stage: STAGES.DONE, product: productName };
}

// The typed range must be one of the product's choices, or fall inside one of them.
function matchRange(product, text) {
  const options = getBudgetOptions(product);
  const typed = normalizeRange(text);
  const exact = options.find((o) => o === typed);
  if (exact) return exact;
  const m = typed.match(/^(\d+) - (\d+)$/);
  if (!m) return null;
  return options.find((o) => {
    const [lo, hi] = o.split(' - ').map(Number);
    return Number(m[1]) >= lo && Number(m[2]) <= hi && Number(m[1]) <= Number(m[2]);
  });
}

export function getReply(text, stage, productName) {
  // 1. A product name, e.g. "Jeans" -> ask for budget
  const product = findProduct(text);
  if (product) {
    return {
      text: product.response,
      options: getBudgetOptions(product),
      stage: STAGES.BUDGET,
      product: product.question,
    };
  }

  // 2. A budget for the product already chosen
  if (productName) {
    const current = products.find((p) => p.question === productName);
    const range = current && matchRange(current, text);
    const reply = range && recommend(productName, range);
    if (reply) return reply;
  }

  // 3. A full query such as "Jeans 500 - 1000"
  const full = recommendations.find((r) => r.question.toLowerCase() === normalizeRange(text));
  if (full) {
    const name = products.find((p) => full.question.startsWith(p.question))?.question ?? productName;
    return { text: full.response.join('\n'), stage: STAGES.DONE, product: name };
  }

  return { text: FALLBACK, stage, product: productName };
}
