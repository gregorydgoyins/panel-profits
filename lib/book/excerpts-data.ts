export interface RenderedTextbookPage {
  src: string;
  pageNumber: number;
  label: string;
}

export interface BookExcerpt {
  id: string;
  volume: string;
  chapter: string;
  title: string;
  subtitle: string;
  topic: string;
  summary: string;
  quote: string;
  wordCount: string;
  pagesInTextbook: string;
  readTime: string;
  renderedPageImages: RenderedTextbookPage[];
}

// Three official free sample chapters from Book One:
// Panel Profits: The Architecture of Sequential Art Equities (by Gregory D. Goyins).
// Every visitor can read all 3 free sample chapters (3 actual typeset publication pages each).
export const BOOK_EXCERPTS: BookExcerpt[] = [
  {
    id: "chapter-01-the-room-test",
    volume: "BOOK ONE • PART I",
    chapter: "Chapter 1",
    title: "The Room Test & The 20-Lens BDAI Standard",
    subtitle: "Autographic vs. Allographic Art, Author's Marginalia & Three-Tier Score Discipline",
    topic: "VALUATION ARCHITECTURE & APPRAISAL SCIENCE",
    summary:
      "A 3-page sample from the final publication edition of Chapter 1: Gregory D. Goyins introduces The Room Test, shares personal marginalia on owning Kirby and Ditko keys on modest means, and establishes why twenty coequal metrics prevent market hype from posing as institutional value.",
    quote:
      "The Room Test exists so that the claim 'investment-grade' means the same thing in a bull market as in a bear market, and the same thing for a fan as for a skeptic.",
    wordCount: "3-Page Free Sample",
    pagesInTextbook: "pp. 1, 5–6 (of 197 pp.)",
    readTime: "7 min read",
    renderedPageImages: [
      {
        src: "/book-pages/ch01-new/page_01.jpg",
        pageNumber: 1,
        label: "Chapter 1 • Page 1 — Title Plate: The Room Test",
      },
      {
        src: "/book-pages/ch01-new/page_05.jpg",
        pageNumber: 5,
        label: "Chapter 1 • Page 5 — Marginalia 1.1 (Owning the Masters) & Nelson Goodman's Distinction",
      },
      {
        src: "/book-pages/ch01-new/page_06.jpg",
        pageNumber: 6,
        label: "Chapter 1 • Page 6 — Sidenote 1.2: How a BDAI Metric Is Scored (0.0–10.0)",
      },
    ],
  },
  {
    id: "chapter-05-the-secular-temple",
    volume: "BOOK ONE • PART II",
    chapter: "Chapter 5",
    title: "The Secular Temple & Trust Infrastructure",
    subtitle: "Six-Market Maturation Timeline (1886–2026), Numismatics & Encapsulation",
    topic: "INSTITUTIONAL CUSTODY & GRADING HISTORY",
    summary:
      "A 3-page sample from the final publication edition of Chapter 5: how collectible markets across stamps, gems, coins, rare books, sports cards, and comics compress a century of trust infrastructure—grading scales, third-party authentication, and vault custody—into verifiable asset rails.",
    quote:
      "A museum is a secular temple. A national archive is a secular temple. A sealed vault of graded comic books, audited and insured and cross-referenced against a public ledger, is a secular temple too.",
    wordCount: "3-Page Free Sample",
    pagesInTextbook: "pp. 1, 5–6 (of 100 pp.)",
    readTime: "7 min read",
    renderedPageImages: [
      {
        src: "/book-pages/ch05-new/page_01.jpg",
        pageNumber: 1,
        label: "Chapter 5 • Page 1 — Title Plate: The Secular Temple",
      },
      {
        src: "/book-pages/ch05-new/page_05.jpg",
        pageNumber: 5,
        label: "Chapter 5 • Page 5 — Figure 5.1: Institutional Convergence Across Six Collectible Categories (1886–2026)",
      },
      {
        src: "/book-pages/ch05-new/page_06.jpg",
        pageNumber: 6,
        label: "Chapter 5 • Page 6 — Numismatic Precedent & The Sheldon 70-Point Scale",
      },
    ],
  },
  {
    id: "chapter-10-the-twenty-five-firms",
    volume: "BOOK ONE • PART III",
    chapter: "Chapter 10",
    title: "The Twenty-Five Firms & Five Areas of Excellence",
    subtitle: "$816B Simulated AUM, 250 Named Executives & 50 Real-World Credentials",
    topic: "INSTITUTIONAL ARCHITECTURE & LICENSING",
    summary:
      "A 3-page sample from the final publication edition of Chapter 10: why Panel Profits models twenty-five autonomous financial firms across Investment/Global, Mid-Tier, Retail, Boutique, and Specialty desks—anchored to real FINRA, CFA, CFP, FRM, PRM, CAIA, and IWI CIMA licensing standards.",
    quote:
      "Every intermediary in the Panel Profits universe is a legally structured financial firm—a corporate broker-dealer, institutional asset manager, custodian, or advisory partnership governed by regulated broker rosters.",
    wordCount: "3-Page Free Sample",
    pagesInTextbook: "pp. 1, 4–5 (of 112 pp.)",
    readTime: "8 min read",
    renderedPageImages: [
      {
        src: "/book-pages/ch10-new/page_01.jpg",
        pageNumber: 1,
        label: "Chapter 10 • Page 1 — Title Plate: The Twenty-Five Firms",
      },
      {
        src: "/book-pages/ch10-new/page_04.jpg",
        pageNumber: 4,
        label: "Chapter 10 • Page 4 — Purpose of the Twenty-Five Firms & Institutional Taxonomy Rule",
      },
      {
        src: "/book-pages/ch10-new/page_05.jpg",
        pageNumber: 5,
        label: "Chapter 10 • Page 5 — Principle 10.1: Five Areas of Financial Excellence",
      },
    ],
  },
];
