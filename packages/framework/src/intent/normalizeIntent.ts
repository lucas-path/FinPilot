const intentDictionary: Record<string, string> = {
  home: "home",
  investing: "investing_beginner",
  etf: "investing_beginner",
  stock: "investing_basics",
  saving: "savings_basics",
  savings: "savings_basics",
  emergency: "emergency_fund",
  budget: "budgeting_basics",
  budgeting: "budgeting_basics",
  debt: "debt_reduction",
  retirement: "retirement_planning",
  retire: "retirement_planning",
  compound: "compound_interest"
};

export function normalizeIntent(rawIntent: string): string {
  const cleaned = rawIntent.toLowerCase().trim();

  if (!cleaned) {
    return "home";
  }

  if (cleaned.startsWith("article:")) {
    const slug = cleaned.slice("article:".length).trim();
    return slug ? `article:${slug}` : "home";
  }

  if (cleaned.startsWith("support:")) {
    const query = cleaned.slice("support:".length).trim();
    return query ? `support:${query}` : "support";
  }

  if (cleaned.startsWith("help:")) {
    const query = cleaned.slice("help:".length).trim();
    return query ? `support:${query}` : "support";
  }

  if (cleaned === "support" || cleaned === "help") {
    return "support";
  }

  if (cleaned.includes("support") || cleaned.includes("help")) {
    return `support:${cleaned}`;
  }

  const directMatch = intentDictionary[cleaned];
  if (directMatch) {
    return directMatch;
  }

  for (const [keyword, mappedIntent] of Object.entries(intentDictionary)) {
    if (cleaned.includes(keyword)) {
      return mappedIntent;
    }
  }

  return "financial_literacy_general";
}
