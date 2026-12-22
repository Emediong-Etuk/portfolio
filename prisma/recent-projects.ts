/**
 * Projects built on GitHub between September and December 2026, newest first.
 * Copy is taken from each repository's own README.
 */
type RecentProject = {
  repo: string;
  slug: string;
  name: string;
  summary: string;
  description: string;
  techStack: string[];
  highlights: string[];
  liveUrl: string | null;
  featured?: boolean;
};

export const recentProjects: RecentProject[] = [
  {
    repo: "debited",
    slug: "debited",
    name: "Debited",
    summary:
      "Turns a failed Nigerian bank transfer receipt into a finished complaint to the right bank.",
    description:
      "When a bank transfer debits you but never arrives, the bank has 24 hours to reverse it, but only once someone complains. The one thing that traces the money is a 30-digit session ID nobody can read. Debited reads those digits on your phone, shows which bank sent the transfer and the exact second, tells you which deadline has passed, and opens a ready-to-send complaint.",
    techStack: ["TypeScript", "React", "Vite", "Cloudflare Pages"],
    highlights: [
      "Decodes the 30-digit NIP session ID into bank, date and exact time",
      "Quotes the CBN rule and deadline that applies, with its source",
      "Strips PINs and other secrets from anything pasted in",
    ],
    liveUrl: "https://debited.pages.dev",
    featured: true,
  },
  {
    repo: "blankcheck",
    slug: "blankcheck",
    name: "BlankCheck",
    summary:
      "Shows what a Nosana GPU job's public record really proves, not just that it says \"success\".",
    description:
      "On Nosana, a GPU job can say \"success\" and have nothing behind it. BlankCheck reads the job's finishing transaction on Solana, rebuilds the result's fingerprint, fetches the result from IPFS and checks that the bytes match. The same checker runs in the browser and as a command-line tool.",
    techStack: ["TypeScript", "Vite", "Solana", "IPFS", "Cloudflare Workers"],
    highlights: [
      "Hashes the result bytes against the on-chain CID in the browser",
      "A command-line gate with exit codes for use in scripts",
      "Every verdict says what was verified and what was only reported",
    ],
    liveUrl: "https://blankcheck.emedionggregory12.workers.dev",
  },
  {
    repo: "HoldFast",
    slug: "holdfast",
    name: "Holdfast",
    summary:
      "Escrow payments that only say \"Settled\" once the network has actually verified them.",
    description:
      "On QDay Aevum a payment shows as paid after one block, but can still be reorganised until validators verify its batch. Holdfast puts the payment in a non-custodial escrow in the first block and releases it to the merchant only after that verification. Merchants publish a delivery policy on-chain: small amounts can deliver instantly within a cap, everything else waits for settlement.",
    techStack: ["Next.js", "TypeScript", "Foundry", "viem", "SQLite", "Tailwind CSS"],
    highlights: [
      "A receipt that climbs from Paid to Settled, with evidence at each stage",
      "On-chain delivery policies for merchants and AI-agent sellers",
      "Measured the real verification gap: about 83 minutes on average",
    ],
    liveUrl: "https://holdfast-bny6.onrender.com/try",
  },
  {
    repo: "Witness",
    slug: "witness",
    name: "Witness",
    summary:
      "Camera vitals that show their work: a reading appears only when the evidence behind it holds up.",
    description:
      "A desktop app on Presage's SmartSpectra SDK that shows pulse, breathing rate or HRV only when the whole analysis window passed every documented condition: still, quiet, steady light, one continuous face. Every number carries an evidence receipt anyone can recompute, and every withheld number gets a plain reason. Built with Claude Code as a pair programmer.",
    techStack: ["TypeScript", "React", "Electron", "Vite", "Tailwind CSS"],
    highlights: [
      "Evidence receipts that can be re-verified in the browser",
      "A tamper playground that shows exactly which check catches a change",
      "Replay lab and guided tour that need no camera or key",
    ],
    liveUrl: "https://witness-nine.vercel.app",
    featured: true,
  },
  {
    repo: "Till",
    slug: "till",
    name: "Till",
    summary:
      "Safe payable batching for Ethereum: every wei in a batched transaction is counted exactly once.",
    description:
      "A library written in Fe that makes payable batching safe, using Fe's effect system and transient storage to stop one payment being counted several times. It ships with a one-tap ticket-and-merch checkout app that depends on it, plus a lab where you can run the attack against a naive shop and watch Till refuse it.",
    techStack: ["Fe", "Next.js", "TypeScript", "viem", "Tailwind CSS"],
    highlights: [
      "249 Fe tests, including 960 random batches",
      "Live attack lab on the Sepolia test network",
      "Checkout works on a phone with no wallet installed",
    ],
    liveUrl: "https://app-eight-gamma-97.vercel.app",
  },
  {
    repo: "veritasclaim",
    slug: "veritasclaim",
    name: "VeritasClaim",
    summary: "Several AI models vote on a claim, so on-chain resolution doesn't rest on just one.",
    description:
      "Multi-LLM consensus for trustworthy on-chain claim resolution. Independent models each check a claim, and their consensus decides the result, powered by Chainlink CRE.",
    techStack: ["Next.js", "TypeScript", "Chainlink CRE", "viem", "Tailwind CSS"],
    highlights: ["Consensus across multiple language models", "On-chain resolution through Chainlink CRE"],
    liveUrl: "https://veritasclaim.vercel.app",
  },
  {
    repo: "Backstop",
    slug: "backstop",
    name: "Backstop",
    summary: "A pre-funded rescue that tops up a Bitcoin Cash loan before it gets liquidated.",
    description:
      "A borrower puts their ParyonUSD loan key and a BCH reserve into a vault once. When the loan nears liquidation, anyone can trigger a rescue that moves part of the reserve into the loan, with no signature from the borrower. The covenant itself guarantees the reserve can only ever go into that borrower's own loan.",
    techStack: ["CashScript", "Next.js", "TypeScript", "Bitcoin Cash"],
    highlights: [
      "164 tests, with every rescue attack run against the real contracts",
      "Mutation-tested: each contract rule switched off in turn",
      "Run end to end on the chipnet test network",
    ],
    liveUrl: "https://backstop-ten.vercel.app/?preview",
  },
  {
    repo: "Rebuttal",
    slug: "rebuttal",
    name: "Rebuttal",
    summary: "An AI agent that answers every PayPal dispute before the deadline.",
    description:
      "Small sellers often miss the short window to answer a PayPal dispute and lose by default. Rebuttal gathers the facts, has Claude analyse them, and checks that every sentence cites a real fact. It contests when the seller is right and recommends a refund when they're wrong, and the seller approves each case with one tap from a Telegram message.",
    techStack: ["Next.js", "TypeScript", "Claude", "Vercel AI SDK", "PayPal", "Drizzle"],
    highlights: [
      "Ground-check step rejects invented numbers, dates and IDs",
      "Deterministic policy engine decides the action, not the model",
      "Never concedes a dispute automatically",
    ],
    liveUrl: "https://rebuttal-eta.vercel.app",
    featured: true,
  },
  {
    repo: "fire-drill",
    slug: "fire-drill",
    name: "Fire Drill",
    summary: "Rehearses your AI model fallback routes before an outage does it for you.",
    description:
      "Routing policies put several AI models behind one name, but the backups only run when the primary fails, on the worst possible day. Fire Drill sends your real requests down every route of an Otari policy ahead of time and reports which ones would break your app, with pass rate, latency and cost for each.",
    techStack: ["TypeScript", "Node.js", "Otari", "Zod"],
    highlights: [
      "Tests JSON, tool-call and plain-text requests against every fallback",
      "Pinpoints the exact failure, such as a missing tool argument",
      "Side-by-side latency and cost per route",
    ],
    liveUrl: null,
  },
  {
    repo: "Callsign",
    slug: "callsign",
    name: "Callsign",
    summary: "A payment firewall against deepfake impersonation scams, built on NEAR.",
    description:
      "A deepfake can copy a face and a voice, but it can't sign with a private key. Company funds sit in a NEAR vault: routine payments go through instantly, while anything risky is held until the person who supposedly asked for it confirms from their own account. If they say they didn't send it, the receiver is flagged on-chain and blocked.",
    techStack: ["Next.js", "TypeScript", "Rust", "NEAR", "NEAR AI"],
    highlights: [
      "Private AI rates each payment message for scam signals",
      "Held payments expire on their own if nobody confirms",
      "Guided demo that needs no wallet",
    ],
    liveUrl: "https://callsign-nine.vercel.app",
    featured: true,
  },
  {
    repo: "Rounds",
    slug: "rounds",
    name: "Rounds",
    summary: "An AI agent that asks every nearby pharmacy at once who has your medicine.",
    description:
      "In Nigeria, finding a prescribed medicine often means walking from pharmacy to pharmacy. Rounds messages every pharmacist at the same time on Telegram, reads their free-text replies, Pidgin included, and turns them into a live board you can sort and act on. One tap asks a pharmacy to hold the item for you.",
    techStack: ["TypeScript", "React", "Agent-Native", "Telegram", "PostgreSQL", "Drizzle"],
    highlights: [
      "Understands replies like \"we get am, 3.5k\"",
      "Pharmacists never need to install or open an app",
      "Each reply builds a dated map of local stock",
    ],
    liveUrl: null,
  },
  {
    repo: "patchwork",
    slug: "patchwork",
    name: "Patchwork",
    summary: "Four AI agents that take a bug from report to verified fix, with a human in charge.",
    description:
      "Triage, Investigator, Fixer and QA agents collaborate in a shared Switch room. They reproduce the bug, make the smallest safe change on an isolated branch, and test it independently. A developer can watch and talk to the agents as they work, and nothing is merged or deployed without explicit approval.",
    techStack: ["Next.js", "TypeScript", "Anthropic API", "Prisma", "PostgreSQL"],
    highlights: [
      "Every handoff between agents is a visible, signed message",
      "QA sends failed fixes back with evidence",
      "Opens pull requests, never merges them",
    ],
    liveUrl: null,
    featured: true,
  },
  {
    repo: "FloodPrint",
    slug: "floodprint",
    name: "FloodPrint",
    summary: "AI flood intelligence and early warning for communities in Port Harcourt.",
    description:
      "Residents upload a photo and location of a flood. Computer vision classifies it, confirmed reports build each neighbourhood's flood memory, and a risk model combines them with live rainfall, season and elevation to estimate what comes next. Predictions are experimental estimates, not guarantees.",
    techStack: ["Python", "Streamlit", "PyTorch", "scikit-learn", "SQLite"],
    highlights: [
      "Photo classification with OpenCLIP",
      "Risk model using live Open-Meteo rainfall and forecasts",
      "Duplicate checks and admin review before a report counts",
    ],
    liveUrl: "https://floodprint-yy.streamlit.app",
    featured: true,
  },
  {
    repo: "warranty-wallet",
    slug: "warranty-wallet",
    name: "Warranty Wallet",
    summary: "Keeps every receipt in one place and shows how long each warranty has left.",
    description:
      "Snap a receipt, add the warranty length, and Warranty Wallet sorts everything by urgency. When something breaks, you know in seconds whether it's covered, with the proof of purchase ready to show the store.",
    techStack: ["React", "TypeScript", "Vite", "Appwrite", "Tailwind CSS"],
    highlights: [
      "Private receipt storage with photo and PDF upload",
      "Calendar reminders 30 days before a warranty ends",
      "One-tap copy of the details needed for a claim",
    ],
    liveUrl: "https://warranty-wallet-two.vercel.app",
  },
  {
    repo: "crazybill",
    slug: "crazybill",
    name: "CrazyBill",
    summary: "Snap your light bill, find the overcharge, send the complaint.",
    description:
      "Nigerian electricity customers are routinely overbilled, and few know the rules. CrazyBill reads a photo of the bill, checks the arithmetic in code, has a research agent look up the current tariff and complaint rules, then calculates the overcharge and drafts a letter you can edit and send.",
    techStack: ["Next.js", "TypeScript", "Nemotron", "Tavily", "Tailwind CSS"],
    highlights: [
      "Money calculations are done in code, never by the model",
      "Findings come with their sources",
      "Includes a plain-language summary in Pidgin",
    ],
    liveUrl: null,
  },
  {
    repo: "AgePass",
    slug: "agepass",
    name: "AgePass",
    summary: "Prove you're 18+ without revealing who you are, using zero-knowledge proofs.",
    description:
      "Age checks usually mean uploading a passport or face scan to every site. With AgePass, a trusted issuer checks you once. After that, your device proves you're old enough without sharing your birth date or identity. The site only learns \"yes\". Built on Midnight with demo data only.",
    techStack: ["Compact", "Midnight", "TypeScript", "React", "Vite"],
    highlights: [
      "Birth dates never go on-chain",
      "A different nickname per site",
      "Full demo runs in the browser without a wallet",
    ],
    liveUrl: "https://emediong-etuk.github.io/AgePass/",
  },
  {
    repo: "Floor",
    slug: "floor",
    name: "Floor",
    summary: "A safety net for crypto holders: set a price floor and it sells for you, even at 3am.",
    description:
      "Self-custody holders have no stop-loss. Floor lets you set a price floor on a token, and optionally a cash-out price, then sells to USDC automatically when either is hit. Sign-in is by email, and anyone can run the keeper because the contract re-checks every condition itself. Hackathon software on Monad testnet, not audited.",
    techStack: ["Solidity", "Foundry", "Next.js", "TypeScript", "viem", "Privy"],
    highlights: [
      "Filled a protected order 474 ms after a test price crash",
      "75 Foundry tests, including fuzz and invariant tests",
      "Email sign-in with no seed phrase",
    ],
    liveUrl: "https://floor-delta-ruby.vercel.app",
  },
  {
    repo: "Manifest",
    slug: "manifest",
    name: "Manifest",
    summary: "Pay-on-proof escrow for small importers who ship in shared containers.",
    description:
      "A programmable letter of credit for small Nigerian importers. A trader books container space and locks the payment in escrow. The supplier is paid only after the goods are photographed and measured at the warehouse and the trader approves. The trader then holds a transferable Cargo Ticket while the goods are in transit. Runs on Solana devnet with test money.",
    techStack: ["Solana", "Anchor", "Rust", "Next.js", "TypeScript"],
    highlights: [
      "Tokenised cargo tickets using Token-2022",
      "Disputes resolved by a 2-of-3 Squads multisig",
      "Bookable from social posts through Solana Actions",
    ],
    liveUrl: "https://manifest-seven-tau.vercel.app",
  },
  {
    repo: "BenchMate",
    slug: "benchmate",
    name: "BenchMate",
    summary: "A hands-free voice assistant that keeps a scientist's lab notebook while they work.",
    description:
      "Load a protocol, put your gloves on and talk to it. BenchMate reads each step aloud, answers questions with exact values from the protocol, logs readings and deviations, and runs timers. Corrections are kept for audit instead of erased.",
    techStack: ["Next.js", "TypeScript", "AssemblyAI", "Tailwind CSS", "Zod"],
    highlights: [
      "Real-time voice agent you can interrupt mid-sentence",
      "Ten tools for navigation, logging, timers and corrections",
      "Turns pasted protocol text into structured steps",
    ],
    liveUrl: "https://bench-mate-rho.vercel.app",
  },
];
