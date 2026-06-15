type FeatureItem = {
  title: string;
  description: string;
};

type FaqItem = {
  question: string;
  answer: string;
};

type MilestoneItem = {
  label: string;
  detail: string;
};

export type ActionButton = {
  label: string;
  intent?: string;
  href?: string;
  variant?: "primary" | "secondary" | "ghost";
};

type CtaSection = {
  title: string;
  description: string;
  buttonText?: string;
  actions: ActionButton[];
};

export type PageKey = "home" | "investing" | "saving" | "retirement" | "budgeting";

export type PageSections = {
  key: PageKey;
  label: string;
  hero: {
    title: string;
    subtitle: string;
    cta?: string;
    actions: ActionButton[];
  };
  features: FeatureItem[];
  faqs: FaqItem[];
  timeline: MilestoneItem[];
  calculatorType: "compoundInterest" | "retirement" | "savingsGoal";
  articleCategory?: string;
  articleHeading: string;
  cta: CtaSection;
};

const PAGE_ORDER: PageKey[] = ["investing", "saving", "retirement", "budgeting"];

export const pageSections: Record<PageKey, PageSections> = {
  home: {
    key: "home",
    label: "Home",
    hero: {
      title: "Financial Literacy, Unified",
      subtitle:
        "Explore investing, saving, retirement, and budgeting in one semantic overview assembled from reusable sections.",
      cta: "Explore All Topics",
      actions: [
        { label: "Explore Investing", intent: "investing", variant: "primary" },
        { label: "View Budgeting", intent: "budgeting", variant: "secondary" }
      ]
    },
    features: [
      {
        title: "Topic Hubs",
        description: "Each topic has custom section data and can be rendered independently from intent."
      },
      {
        title: "Smart Reuse",
        description: "The same components are reused with different section payloads across all semantic pages."
      },
      {
        title: "Unified View",
        description: "Home aggregates insights from every topic page so users can discover paths quickly."
      }
    ],
    faqs: [
      {
        question: "How should I use this homepage?",
        answer: "Use it as a guided index. Start with one topic card, then drill into intent-driven deep dives."
      }
    ],
    timeline: [
      { label: "Month 1", detail: "Set a budget and automate savings." },
      { label: "Month 3", detail: "Build emergency reserves and reduce high-interest debt." },
      { label: "Month 6", detail: "Invest consistently in diversified long-term assets." }
    ],
    calculatorType: "compoundInterest",
    articleHeading: "All Financial Literacy Articles",
    cta: {
      title: "Start your money operating system",
      description: "Choose one area to improve this week, then compound progress with a repeatable routine.",
      buttonText: "Plan My Week",
      actions: [
        { label: "Build Savings Habit", intent: "saving", variant: "primary" },
        { label: "Review Retirement", intent: "retirement", variant: "secondary" }
      ]
    }
  },
  investing: {
    key: "investing",
    label: "Investing",
    hero: {
      title: "Investing Fundamentals",
      subtitle: "Learn risk, diversification, and consistency before chasing advanced strategies.",
      cta: "Build My Investing Base",
      actions: [
        { label: "ETF Basics", intent: "How do ETFs work?", variant: "primary" },
        { label: "Start Investing", intent: "How should I start investing?", variant: "secondary" }
      ]
    },
    features: [
      { title: "Diversification", description: "Spread risk across assets instead of relying on one pick." },
      { title: "Time Horizon", description: "Align investments with your timeline and liquidity needs." },
      { title: "Behavior", description: "Avoid panic decisions by setting clear rules before volatility." }
    ],
    faqs: [
      {
        question: "What is an ETF?",
        answer: "An ETF is a basket of investments that trades like a stock and can provide broad diversification."
      },
      {
        question: "How often should I invest?",
        answer: "Most beginners do well with fixed, automated contributions on a monthly schedule."
      }
    ],
    timeline: [
      { label: "Week 1", detail: "Define goals and risk tolerance." },
      { label: "Week 2", detail: "Select a diversified starter portfolio." },
      { label: "Week 3+", detail: "Automate contributions and review quarterly." }
    ],
    calculatorType: "compoundInterest",
    articleCategory: "investing",
    articleHeading: "Investing Articles",
    cta: {
      title: "Set your investing cadence",
      description: "Automation and long horizons usually outperform frequent tactical changes.",
      buttonText: "Automate Contributions",
      actions: [
        { label: "Open Investing Plan", intent: "investing", variant: "primary" },
        { label: "Read Investing Articles", href: "/?intent=investing", variant: "ghost" }
      ]
    }
  },
  saving: {
    key: "saving",
    label: "Saving",
    hero: {
      title: "Saving Systems That Stick",
      subtitle: "Design simple cash-flow habits that protect your future options.",
      cta: "Start Saving Better",
      actions: [
        { label: "Emergency Fund Plan", intent: "emergency fund", variant: "primary" },
        { label: "Savings Basics", intent: "saving", variant: "secondary" }
      ]
    },
    features: [
      { title: "Emergency Buffer", description: "Protect against shocks before scaling risk assets." },
      { title: "Goal Buckets", description: "Separate short-, medium-, and long-term savings goals." },
      { title: "Automation", description: "Move money first, spend second." }
    ],
    faqs: [
      {
        question: "How much should I keep in emergency savings?",
        answer: "A common target is 3-6 months of essential expenses, adjusted for income stability."
      },
      {
        question: "Should I save or invest first?",
        answer: "Build a safety buffer first, then shift surplus toward long-term investing."
      }
    ],
    timeline: [
      { label: "Week 1", detail: "Calculate monthly essentials and savings gap." },
      { label: "Week 2", detail: "Open dedicated savings buckets." },
      { label: "Week 3+", detail: "Auto-transfer each payday." }
    ],
    calculatorType: "savingsGoal",
    articleCategory: "saving",
    articleHeading: "Saving Articles",
    cta: {
      title: "Hit your savings goals sooner",
      description: "Use milestone targets to track progress and stay motivated.",
      buttonText: "Create Goal Buckets",
      actions: [
        { label: "Create Goal Buckets", intent: "saving", variant: "primary" },
        { label: "Run Savings Calculator", href: "/?intent=saving", variant: "secondary" }
      ]
    }
  },
  retirement: {
    key: "retirement",
    label: "Retirement",
    hero: {
      title: "Retirement Planning Basics",
      subtitle: "Estimate future needs, align contribution rates, and adjust over time.",
      cta: "Map My Retirement Path",
      actions: [
        { label: "Can I Retire at 60?", intent: "Can I retire at 60?", variant: "primary" },
        { label: "Retirement Basics", intent: "retirement", variant: "secondary" }
      ]
    },
    features: [
      { title: "Contribution Rate", description: "Increase savings rate as income rises." },
      { title: "Longevity", description: "Plan for longer horizons to reduce late-life shortfalls." },
      { title: "Withdrawal Strategy", description: "Understand sustainable drawdown assumptions." }
    ],
    faqs: [
      {
        question: "What is the 4% rule?",
        answer: "A historical guideline that approximates sustainable annual withdrawals in retirement."
      },
      {
        question: "Can I retire early?",
        answer: "It depends on expenses, assets, return assumptions, and risk tolerance."
      }
    ],
    timeline: [
      { label: "Now", detail: "Estimate retirement spending targets." },
      { label: "Quarterly", detail: "Track contribution and asset allocation drift." },
      { label: "Yearly", detail: "Rebalance assumptions and timeline." }
    ],
    calculatorType: "retirement",
    articleCategory: "retirement",
    articleHeading: "Retirement Articles",
    cta: {
      title: "Strengthen your retirement plan",
      description: "Small annual contribution increases can significantly improve outcomes over decades.",
      buttonText: "Increase Contributions",
      actions: [
        { label: "Increase Contributions", intent: "retirement", variant: "primary" },
        { label: "Review Timeline", href: "/?intent=retirement", variant: "ghost" }
      ]
    }
  },
  budgeting: {
    key: "budgeting",
    label: "Budgeting",
    hero: {
      title: "Budgeting That Feels Practical",
      subtitle: "Build a flexible spending plan you can actually maintain month after month.",
      cta: "Design My Budget",
      actions: [
        { label: "Build a Budget", intent: "budgeting", variant: "primary" },
        { label: "Debt Reduction", intent: "debt reduction", variant: "secondary" }
      ]
    },
    features: [
      { title: "Needs vs Wants", description: "Clarify fixed obligations before discretionary spending." },
      { title: "Expense Review", description: "Identify low-value spending and redirect it toward goals." },
      { title: "Weekly Check-ins", description: "Short reviews prevent end-of-month surprises." }
    ],
    faqs: [
      {
        question: "How often should I review my budget?",
        answer: "A weekly 15-minute review is often enough to stay aligned and correct quickly."
      },
      {
        question: "Which budgeting method should I choose?",
        answer: "Choose a method you will follow consistently, then adapt details as your life changes."
      }
    ],
    timeline: [
      { label: "Week 1", detail: "Track all spending categories." },
      { label: "Week 2", detail: "Set category caps and target savings rate." },
      { label: "Week 3+", detail: "Review variance and optimize." }
    ],
    calculatorType: "savingsGoal",
    articleCategory: "budgeting",
    articleHeading: "Budgeting Articles",
    cta: {
      title: "Give each dollar a role",
      description: "Intentional cash-flow planning creates room for saving and investing.",
      buttonText: "Run Weekly Budget Check",
      actions: [
        { label: "Weekly Budget Check", intent: "budgeting", variant: "primary" },
        { label: "Explore Home", href: "/?intent=home", variant: "secondary" }
      ]
    }
  }
};

export function getPageOrder(): PageKey[] {
  return PAGE_ORDER;
}

export function resolvePageKeyFromIntent(normalizedIntent: string): PageKey {
  if (normalizedIntent === "home") {
    return "home";
  }

  if (normalizedIntent.includes("retirement")) {
    return "retirement";
  }

  if (normalizedIntent.includes("saving") || normalizedIntent.includes("emergency")) {
    return "saving";
  }

  if (normalizedIntent.includes("budget") || normalizedIntent.includes("debt")) {
    return "budgeting";
  }

  return "investing";
}

export function getPageSections(pageKey: PageKey): PageSections {
  return pageSections[pageKey];
}

export function getHomeAggregateFeatures(): FeatureItem[] {
  return PAGE_ORDER.map((key) => {
    const section = pageSections[key];

    return {
      title: `${section.label}: ${section.features[0]?.title ?? "Highlights"}`,
      description: section.features[0]?.description ?? "Explore this topic section."
    };
  });
}

export function getHomeAggregateFaqs(): FaqItem[] {
  return PAGE_ORDER.map((key) => pageSections[key].faqs[0]).filter(Boolean);
}

export function getHomeAggregateTimeline(): MilestoneItem[] {
  return PAGE_ORDER.map((key) => {
    const firstMilestone = pageSections[key].timeline[0];

    return {
      label: `${pageSections[key].label} Start`,
      detail: firstMilestone?.detail ?? "Begin with foundational actions."
    };
  });
}
