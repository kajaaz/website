export type CheatSheetCategory =
  | "Programming Languages"
  | "Security & Hardware"
  | "Cloud & Infrastructure"
  | "Formal Methods";

export interface CheatSheet {
  href: string;
  title: string;
  category: CheatSheetCategory;
  tags: string[]; // used for search
  updated: string; // YYYY-MM-DD
}

export const CATEGORY_ORDER: CheatSheetCategory[] = [
  "Programming Languages",
  "Security & Hardware",
  "Cloud & Infrastructure",
  "Formal Methods",
];

export const CHEAT_SHEETS: CheatSheet[] = [
  {
    href: "/pl-timeline",
    title: "PL Timeline",
    category: "Programming Languages",
    tags: ["languages", "paradigms", "type-systems", "history"],
    updated: "2026-10-21",
  },
  {
    href: "/runtimes",
    title: "Runtimes (Rust VS the World)",
    category: "Programming Languages",
    tags: ["rust", "async", "tokio", "runtimes", "reversing", "quiz"],
    updated: "2026-11-19",
  },
  {
    href: "/borrow-checker",
    title: "Borrow Checker (Rust VS the World)",
    category: "Programming Languages",
    tags: ["rust", "memory-safety", "nll", "polonius", "compilers", "quiz"],
    updated: "2026-11-19",
  },
  {
    href: "/rust-vs-lean",
    title: "Rust VS Lean",
    category: "Programming Languages",
    tags: [
      "rust",
      "lean",
      "lean4",
      "functional-programming",
      "dependent-types",
      "type-systems",
      "hkt",
      "monads",
      "tco",
      "fbip",
      "aeneas",
      "hax",
      "anneal",
      "cuda-oxide",
      "gpu",
      "verification",
      "quiz",
    ],
    updated: "2026-12-10",
  },
  {
    href: "/hardware",
    title: "Hardware",
    category: "Security & Hardware",
    tags: ["secure-boot", "firmware", "arm", "x86", "silicon"],
    updated: "2026-10-27",
  },
  {
    href: "/cryptography",
    title: "Cryptography",
    category: "Security & Hardware",
    tags: ["crypto", "hashes", "signatures", "aead", "boot"],
    updated: "2026-10-27",
  },
  {
    href: "/web-auth-security",
    title: "Identity, Access & Web Security",
    category: "Security & Hardware",
    tags: [
      "authn",
      "authz",
      "mfa",
      "passwords",
      "salt",
      "pepper",
      "sessions",
      "oauth",
      "oidc",
      "jwt",
      "sso",
      "rbac",
      "zero-trust",
      "iam",
      "secrets",
      "sqli",
      "xss",
      "csrf",
      "ssrf",
      "idor",
      "cors",
      "prompt-injection",
    ],
    updated: "2026-12-02",
  },
  {
    href: "/cloud-backend",
    title: "Cloud Backend",
    category: "Cloud & Infrastructure",
    tags: ["kubernetes", "k8s", "gitops", "cloud", "iam", "observability"],
    updated: "2026-11-10",
  },
  {
    href: "/networking-transport",
    title: "Networking, Transport & Data Formats",
    category: "Cloud & Infrastructure",
    tags: [
      "tcp",
      "udp",
      "quic",
      "http",
      "tls",
      "pki",
      "openwrt",
      "openrouter",
      "routers",
      "servers",
      "vm",
      "containers",
      "protobuf",
      "cbor",
      "json",
      "flatbuffers",
      "serialization",
    ],
    updated: "2026-12-02",
  },
  {
    href: "/fv",
    title: "Formal Verification",
    category: "Formal Methods",
    tags: ["rocq", "lean", "smt", "proofs", "verification"],
    updated: "2026-10-21",
  },
];
