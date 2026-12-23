/**
 * Which Odoo products the storefront sells, and which storefront category each one goes in.
 *
 * Odoo's internal categories describe shelf and origin ("Fs Sa" = front shop, sourced from South Africa),
 * not what a product is, so the category is decided by the Odoo category where it is clear, and otherwise by
 * keywords in the product name. Rules run top to bottom and the first match wins.
 *
 * To move a product, prefer fixing its Odoo category; to move a whole group, edit the rules below.
 * No Odoo or Next.js imports here, so the rules can be tested with plain Node.
 */

export const STORE_CATEGORIES = [
  "Medicines and treatments",
  "Vitamins & Supplements",
  "Fitness & Nutrition",
  "Home health care",
  "Personal care",
  "Baby & kids",
  "Beauty",
  "Sexual wellness",
  "Contact lenses & Glasses",
  "Jewellery",
  "Grocery",
  "Household",
  "Veterinary",
  "Other",
] as const;

export type StoreCategory = (typeof STORE_CATEGORIES)[number];

/** Minimum price for a product to be listed. Testers and placeholder items are priced below this. */
export const MIN_PRICE = 1;

/** Odoo categories never shown online: prescription-only, clinic stock, internal or not for resale. */
const EXCLUDED_CATEGORY = /^(dispensary|mediclinic|consumables|discontinued|rent|hazardous)\b|tester/i;
const EXCLUDED_NAME = /\btester\b|not for sale|\bsample\b/i;

/** Returns why a product is hidden, or null when it may be sold online. */
export function exclusionReason(odooCategory: string, name: string, price: number): string | null {
  const leaf = leafCategory(odooCategory);
  if (EXCLUDED_CATEGORY.test(leaf)) return `category ${leaf}`;
  if (EXCLUDED_NAME.test(name)) return "name";
  if (!(price >= MIN_PRICE)) return "price";
  return null;
}

export function leafCategory(path: string): string {
  return path.split(" / ").pop()?.trim() ?? path;
}

type Rule = [StoreCategory, RegExp];

/** Odoo categories that already say what the product is. */
const CATEGORY_RULES: Rule[] = [
  ["Baby & kids", /^fs a-z /i], // baby brands: Nuk, Pigeon, Dr Brown, Tommee Tippee...
  ["Medicines and treatments", /^gsl\b/i], // General Sale List: over-the-counter medicines
  ["Beauty", /^(perfumes?|fragrances?)\b|revlon|cerave|la roche-posay|vichy/i],
  ["Jewellery", /jewel/i],
  ["Contact lenses & Glasses", /eyewear/i],
  ["Veterinary", /\bvet\b/i],
  ["Home health care", /^fs china$/i], // wheelchairs, crutches, mobility aids
];

/** Product-name keywords for mixed categories such as "Fs Sa", "Fs Local" or "Ss Uk". */
const NAME_RULES: Rule[] = [
  ["Veterinary", /\b(dogs?|cats?|horses?|puppy|kitten|pets?|vet|tick ?& ?flea|deworm\w*)\b/i],
  ["Sexual wellness", /\b(condoms?|durex|lubricant|lube|kiss me|pregnancy test|ovulation|ky jelly|sexual|libido|intimate gel)\b/i],
  ["Contact lenses & Glasses", /\b(contact lens\w*|lens(es)? solution|opti[- ]?free|renu|sunglass\w*|reading glass\w*|spectacle\w*)\b/i],
  ["Home health care", /\b(adult (diapers?|nappies|pants)|incontinence|molicare|tena|underpads?)\b/i],
  ["Baby & kids", /\b(baby|babies|infant|toddler|newborn|kids?|junior|children'?s?|child|nappy|nappies|diapers?|pampers|huggies|teether|teething|pacifier|dummy|soother|feeding bottle|sippy|breast ?pads?|breast ?pump|nan \d|lactogen|cerelac|similac|formula|purity|bambino|snuggletime|snookums|munchkin|chicco|nuk|pigeon|tommee|potty)\b/i],
  // Hair care before vitamins, so "Biotin Conditioner" or "Magnesium Bath Salts" are not filed as supplements.
  ["Personal care", /\b(shampoo|conditioner|cond|masque|pomade|leave-?in|bath salts?|beard|hair (oil|food|spray|gel|cream|mask|treatment|lotion))\b/i],
  ["Home health care", /\b(thermometer|glucose|glucometer|blood pressure|bp monitor|b\.p\. monitor|nebuli[sz]er|oximeter|oxymeter|cannula|collar|walker boot|insoles?|(elbow|shoulder|back|neck|knee|ankle|wrist) support|support (belt|sock)|cock-?up|sling|underpads?|linen savers?|molicare|pull-?ups?|incontinence|adult diaper|tena|surgical spirit|isopropyl|elasto\w*|steriliser|sterilizer|tape|test (kit|strips?)|rapid test|reagent strips?|strips? \d+|lancets?|gloves?|masks?|needles?|syringes?|bandages?|gauze|plasters?|swabs?|splint|brace|compression|wheelchair|rollator|walking (stick|frame)|crutch\w*|commode|cushion|catheter|urine bag|sharps|stethoscope|first aid|cotton wool|scale|hot water bottle|heat pad|ice pack|pill (box|organi[sz]er)|mosquito net|net queen|aspirator|spacer|bed ?pan|waterproof|corn|callous)\b/i],
  ["Fitness & Nutrition", /\b(whey|protein|creatine|pre-?workout|bcaa|mass gainer|meal replacement|replace diabetic|energy bar|sports drink|electrolyte|rehidrat\w*|rehydrat\w*|keto|slim\w*|weight (loss|gain)|diet)\b/i],
  ["Vitamins & Supplements", /\b(vitamins?|vit [a-z0-9]|multi ?vit\w*|gummi\w*|supplements?|omega|fish oil|cod liver|collagen|probiotics?|prebiotic|magnesium|calcium|zinc|iron|folic|biotin|ginseng|evening primrose|glucosamine|co-?q10|turmeric (cap|tab)|echinacea|elderberry|immune|immunity|spirulina|moringa|garlic (cap|tab)|vitaforce|vital (cap|tab)|bone support|joint)\b/i],
  ["Medicines and treatments", /\b(syrup|tabs?|tablets?|caps?|capsules?|cough|cold|flu|fever|pain|ache|headache|analgesic|paracetamol|ibuprofen|aspirin|antacid|heartburn|indigestion|laxative|lactul\w*|bowel|diarrh\w*|nausea|allerg\w*|antihistamine|hay ?fever|lozenges?|throat|nasal|decongestant|drops|ointment|oint|gel \d+ ?g\w*|antiseptic|wound|burn|haemorrhoid|hemorrhoid|piles|thrush|fungal|athlete'?s foot|wart|cold sore|rash|itch|eczema|psoriasis|scabies|lice|malaria|worm|rub|vaporub|vicks|balm|effervescent|sachets?|enema|suppositor\w*|linctus|expectorant|mucus|sinus|arnica|zam-?buk|zambuk|castor oil|suspension|cure|mixture|gripe water|dry mouth|sudocre\w*|optive|volini|blue stone)\b/i],
  ["Beauty", /\b(perfumes?|edt|edp|eau de|cologne|fragrance|body mist|make-?up|lipstick|lip ?(gloss|balm|liner|stick)|mascara|eye ?liner|kohl|eyeshadow|foundation|concealer|blush\w*|primer|nail|cuticle|serum|toner|facial|face (wash|cream|mask|scrub|serum|oil)|scrub|cleanser|micellar|clay|moisturi[sz]\w*|sunscreen|spf|sun block|anti-?ageing|anti-?aging|wrinkle|scar|mederma|eventone|even tone|brightening|glow|lighten\w*|fade|skin ?care|night cream|day cream|eye cream|cetaphil|neutrogena|nivea|garnier|l ?oreal|bio-?oil|palmers?|cuticura|derma ?care|benzac|benzaderm|acne|pimple|blemish|blackhead|wig|lashes|studs|earrings?|the ordinary)\b/i],
  ["Personal care", /\b(hair|braid|relaxer|comb|bonnet|soap|body ?wash|s\/gel|shower|bath|deo\w*|d\w*odorant|roll[- ]?on|anti-?perspirant|tooth ?paste|t\/paste|tooth ?brush|t\/brush|brush heads?|oral[- ]?b|mouth ?wash|listerine|corsodyl|g\.u\.m|proxabrush|dental|floss|denture|sanitary|pads?|panty ?liners?|tampons?|always|maxi|menstrual|feminine|vagisil|razors?|shav\w*|aftershave|gillette|cart \d+|wax|hair remov\w*|wipes|tissues?|sanitiser|sanitizer|hand ?wash|hand spray|cotton buds|ear buds|lotion|body (cream|butter|oil)|cream \d+ ?ml|petroleum jelly|vaseline|talc|powder|foot|insect repellent|repellant|mozzie|tongue scraper|lip care|tea tree|essential oil|eo|sanex|epizone)\b/i],
  ["Grocery", /\b(juice|drink|water|cans?|soda|ginger beer|shot|coffee|tea|chocolate|sweetener|sugar|canderel|equal|biscuits?|cereal|snacks?|honey|oats|rooibos|milk|yoghurt|crisps|chips|sweets?|candy|lolly|lollipop|chupa|turkish delight|gum|mints?|jam|kitkat|bahlsen|cadbury|lindt|nuts|peanut|spread|sauce|pickle|branston|soup|noodles|rice|pasta)\b/i],
  ["Household", /\b(batter(y|ies)|energizer|duracell|bleach|chlorine|detergent|disinfectant|cleaner|air freshener|candle|incense|insecticide|insects?|ants|efe[ck]to|doom|bags?|foil|light ?bulb|torch|spirit of salt|wooden sticks|matches|lighter|serviettes|shoe|nubuk|suede|meltonian)\b/i],
];


/** The storefront category for an eligible product. */
export function storeCategory(odooCategory: string, name: string): StoreCategory {
  const leaf = leafCategory(odooCategory);
  for (const [category, pattern] of CATEGORY_RULES) if (pattern.test(leaf)) return category;
  for (const [category, pattern] of NAME_RULES) if (pattern.test(name)) return category;
  return "Other";
}
