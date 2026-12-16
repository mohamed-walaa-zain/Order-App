// Turns a dish's own words into the ingredients that fill its bowl.

export const KINDS = [
  "rice", "lentil", "macaroni", "chickpea", "onion", "tomato", "herb", "chili",
  "olive", "cheese", "meat", "nut", "pastry", "pickle", "citrus", "berry",
] as const

export type Kind = (typeof KINDS)[number]

const WORDS: [RegExp, Kind[]][] = [
  [/koshari|koshary|kushari/, ["rice", "lentil", "macaroni", "chickpea", "onion", "tomato"]],
  [/rice|biryani|risotto|sushi/, ["rice"]],
  [/lentil/, ["lentil"]],
  [/pasta|macaroni|noodle|ramen|spaghetti/, ["macaroni"]],
  [/chickpea|falafel|hummus|tahini/, ["chickpea", "herb"]],
  [/onion/, ["onion"]],
  [/tomato|ketchup|pizza/, ["tomato"]],
  [/spicy|chil+i|pepper|shatta/, ["chili"]],
  [/salad|greens|lettuce|parsley|basil|herb|mint|zaatar/, ["herb"]],
  [/olive/, ["olive"]],
  [/halloumi|cheese|feta|labneh/, ["cheese"]],
  [/grill|kofta|shish|tawook|shawarma|chicken|beef|burger|lamb|meat|kebab|steak/, ["meat", "onion", "tomato", "herb"]],
  [/pickle|cucumber/, ["pickle"]],
  [/nuts?\b|almond|pistachio/, ["nut"]],
  [/pastry|bread|bakery|pudding|om ali|dough|cake|fatteh|pie/, ["pastry"]],
  [/lemon|lime|orange|juice|citrus|seafood|fish|shrimp/, ["citrus"]],
  [/cream|dessert|sweet|berry|fruit|pomegranate/, ["berry", "nut"]],
]

const FALLBACKS: Kind[][] = [
  ["rice", "chickpea", "herb", "tomato"],
  ["meat", "onion", "pickle", "herb"],
  ["macaroni", "tomato", "olive", "cheese"],
  ["lentil", "onion", "citrus", "chili"],
]

export function recipeFor(text: string): Kind[] {
  const words = text.toLowerCase()
  const found = [...new Set(WORDS.flatMap(([word, kinds]) => (word.test(words) ? kinds : [])))]
  if (found.length >= 2) return found
  let hash = 0
  for (const char of words) hash = (hash * 31 + char.charCodeAt(0)) >>> 0
  return [...new Set([...found, ...FALLBACKS[hash % FALLBACKS.length]])]
}
