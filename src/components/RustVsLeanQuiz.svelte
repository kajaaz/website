<script lang="ts">
  type Level = "easy" | "medium" | "hard";
  interface Question {
    level: Level;
    topic: string;
    memo: {
      title: string;
      body: string; // HTML
    };
    prompt: string; // HTML
    hint: string; // HTML
    code?: string; // plain text
    options: string[]; // HTML
    correct: number;
    explain: string; // HTML
  }

  const QUESTIONS: Question[] = [
    // ---------- EASY ----------
    {
      level: "easy",
      topic: "core guarantees",
      memo: {
        title: "Affine Types (Rust) vs. Dependent Types (Lean 4)",
        body: "Both Rust and Lean 4 are statically typed and compiled without a tracing GC, but their compilers prove completely different guarantees: Rust's borrow checker enforces memory and thread safety, while Lean 4's small trusted kernel checks mathematical proofs.",
      },
      prompt:
        "Which statement best captures the core difference between what <code>rustc</code> proves and what Lean 4's kernel proves?",
      hint: "Think about what safe Rust still allows (panics, logic bugs, overflow) versus what Lean 4 theorems can rule out.",
      options: [
        "<code>rustc</code> proves memory and data-race safety in safe Rust; Lean 4 proves arbitrary mathematical and functional-correctness properties.",
        "<code>rustc</code> proves algorithmic correctness and termination; Lean 4 only checks memory layout.",
        "Both <code>rustc</code> and Lean 4 use a tracing garbage collector to prevent all bugs at runtime.",
        "<code>rustc</code> verifies <code>unsafe</code> blocks automatically, while Lean 4 cannot compile to native code.",
      ],
      correct: 0,
      explain:
        "Safe Rust guarantees freedom from UB, dangling pointers, double frees, and data races with zero GC overhead, but it does not prove that your business logic, crypto, or bounds are bug-free. Lean 4 checks arbitrary theorems in a small trusted kernel and compiles pure functional code to C via Perceus reference counting.",
    },
    {
      level: "easy",
      topic: "ML family overlap",
      memo: {
        title: "The ML Family Overlap",
        body: "Rust and Lean 4 both descend from the ML family (algebraic data types, exhaustive pattern matching, generics, and traits/typeclasses). Beyond that shared core, Rust adds a systems/affine memory layer and Lean 4 adds dependent types and proofs.",
      },
      prompt:
        "Which pair of constructs belongs to the <strong>shared pure-functional core</strong> of both Rust and Lean 4 (rather than being exclusive to one language)?",
      hint: "Look for algebraic data types and polymorphism, not lifetimes or proof terms.",
      options: [
        "Lifetimes (<code>&amp;'a mut T</code>) and raw pointers (<code>*mut T</code>).",
        "Tagged sum types (<code>enum</code> / <code>inductive</code>), exhaustive <code>match</code>, and <code>Option</code>.",
        "Dependent pairs (<code>Σ</code>) and kernel proof erasure (<code>Prop</code>).",
        "<code>#[repr(C)]</code> bare-metal layout and <code>no_std</code>.",
      ],
      correct: 1,
      explain:
        "Structs/products, tagged enums/inductives, exhaustive pattern matching, <code>Option</code>/<code>Result</code> (<code>Except</code>), and traits/typeclasses form the shared ML core. Lifetimes, raw pointers, and <code>no_std</code> are Rust's systems layer; <code>Σ</code>-types and <code>Prop</code> erasure belong to Lean 4's dependent-type layer.",
    },

    // ---------- MEDIUM ----------
    {
      level: "medium",
      topic: "purity & effects",
      memo: {
        title: "Purity & Effect Tracking (Rust vs. Lean 4)",
        body: "Rust's type system tracks <em>aliasing and mutability</em> (<code>&amp;T</code> vs <code>&amp;mut T</code>), not side effects. Lean 4 is purely functional: side effects must appear explicitly in the return type (such as <code>IO α</code> or <code>StateM σ α</code>).",
      },
      prompt:
        "Compare <code>fn f(x: i32) -&gt; i32</code> in Rust with <code>def f (x : Nat) : Nat</code> in Lean 4. What can Rust's function legally do that Lean 4's type signature forbids?",
      code: `// Rust: compiles with no warning or type change
fn f(x: i32) -> i32 {
    println!("reading network / mutating global atomic...");
    x + 1
}`,
      hint: "Does Rust's <code>fn</code> signature track I/O, global atomics, or panics?",
      options: [
        "Nothing: both signatures guarantee pure, side-effect-free computation.",
        "Rust's <code>fn</code> can perform I/O, mutate global atomics, panic, or loop forever without changing its type, whereas Lean 4's <code>Nat → Nat</code> is pure and total (I/O requires <code>IO Nat</code>, and non-termination requires <code>partial def</code>).",
        "Lean 4's <code>def f</code> can do arbitrary file I/O silently, while Rust requires an <code>IO</code> monad.",
        "Rust forbids calling <code>println!</code> unless <code>f</code> takes <code>&amp;mut self</code>.",
      ],
      correct: 1,
      explain:
        "In Rust, <code>&amp;</code> and <code>&amp;mut</code> control aliasing, not purity: any plain <code>fn</code> can perform I/O, touch global atomics, or panic. In Lean 4, <code>Nat → Nat</code> is genuinely pure (and total unless marked <code>partial</code>); real-world I/O lives in <code>IO α</code> (passing an erased <code>RealWorld</code> token), and only escape hatches like <code>unsafe</code> or <code>dbg_trace</code> break purity.",
    },
    {
      level: "medium",
      topic: "Perceus / FBIP",
      memo: {
        title: "Perceus / FBIP & Reference Count (rc)",
        body: "Lean 4 compiles without a tracing GC by tracking each object's <strong>reference count (<code>rc</code>)</strong>, the number of live pointers to it. With FBIP (Functional But In-Place), if <code>rc == 1</code> at runtime, a pure update reuses and mutates the allocation in place.",
      },
      prompt:
        "Which Rust construct implements the closest 1-to-1 <strong>runtime</strong> equivalent to Lean 4's Perceus / FBIP?",
      code: `// Lean 4 (automatic):
let x := x.set 0 99`,
      hint: "Look for a Rust smart pointer method that checks whether the strong reference count is 1 before cloning.",
      options: [
        "<code>&amp;mut Vec&lt;T&gt;</code>, because it checks <code>rc == 1</code> at runtime.",
        "<code>Rc::make_mut(&amp;mut x)</code> (or <code>Arc::make_mut</code>), which mutates in place when <code>strong_count == 1</code> and clones otherwise.",
        "<code>RefCell::borrow_mut(&amp;x)</code>, because it clones the inner value when shared.",
        "<code>Box::leak(x)</code>, because it skips reference counting altogether.",
      ],
      correct: 1,
      explain:
        "<code>Rc::make_mut</code> (and thread-safe <code>Arc::make_mut</code>) performs the exact same Copy-on-Write check at runtime: if <code>strong_count == 1</code>, it hands out <code>&amp;mut T</code> with zero allocation; if shared, it clones first. Rust's default <code>&amp;mut Vec&lt;T&gt;</code> avoids any runtime check or refcount by proving uniqueness statically at compile time via the borrow checker.",
    },
    {
      level: "medium",
      topic: "dependent types",
      memo: {
        title: "Dependent Functions (Π), Pairs (Σ) & Proof Erasure",
        body: "A dependent function <code>(x : α) → β x</code> (Π-type) lets the return type depend on the input <em>value</em> <code>x</code>. A refinement subtype <code>{ x : α // P x }</code> pairs a value with a proof of <code>P x</code> (a <code>Prop</code>), and Lean erases all <code>Prop</code> terms before C codegen.",
      },
      prompt:
        "What is the runtime cost of the proof parameter <code>h : xs ≠ []</code> in this Lean 4 function compared to Rust's <code>xs.first()</code>?",
      code: `def head {α : Type} (xs : List α) (h : xs ≠ []) : α :=
  match xs with
  | x :: _ => x
  | []     => False.elim (h rfl)`,
      hint: "Remember what happens to terms living in <code>Prop</code> during Lean 4 compilation.",
      options: [
        "Lean 4 evaluates the proof <code>h</code> at runtime on every call to verify <code>xs</code> is non-empty.",
        "Lean 4 wraps the return value in <code>Option α</code> under the hood, just like Rust.",
        "Zero runtime cost for <code>h</code>: Lean checks the proof at compile time and erases <code>Prop</code> arguments before code generation, returning <code>α</code> directly with no <code>Option</code> or panic.",
        "Lean 4 panics at runtime if <code>h</code> was proved using tactics like <code>by decide</code>.",
      ],
      correct: 2,
      explain:
        "Because <code>xs ≠ []</code> lives in <code>Prop</code>, Lean 4 verifies the proof term in its kernel at compile time and completely erases <code>h</code> during compilation. The compiled C function takes only <code>xs</code> and returns <code>α</code> directly (no <code>Option</code>, no runtime bounds check, no panic). In Rust, you must either return <code>Option&lt;&amp;T&gt;</code>, panic, or rely on a private newtype.",
    },
    {
      level: "medium",
      topic: "recursive ADTs",
      memo: {
        title: "Inline Layout (Sized) vs. Inductive Types",
        body: "Rust stores <code>enum</code> values inline on the stack, so the compiler must know their exact byte size at compile time (<code>Sized</code>). Lean 4 manages inductive constructors on the heap under Perceus RC.",
      },
      prompt:
        "Why does <code>enum Expr { Lit(i64), Add(Expr, Expr) }</code> fail to compile in Rust, while <code>inductive Expr | lit (n : Int) | add (a b : Expr)</code> compiles directly in Lean 4?",
      hint: "Try computing <code>std::mem::size_of::&lt;Expr&gt;()</code> in Rust.",
      options: [
        "Rust enums cannot hold more than one field per variant.",
        "Rust lays out <code>Expr</code> inline, so a direct recursive variant has infinite static size; it requires explicit indirection like <code>Box&lt;Expr&gt;</code>, <code>Rc&lt;Expr&gt;</code>, or arena indices.",
        "Rust forbids recursive data structures completely, even with pointers.",
        "Lean 4 limits recursion depth of <code>inductive</code> types to 64 levels.",
      ],
      correct: 1,
      explain:
        "Because Rust guarantees inline memory layout without hidden heap allocations, a self-containing <code>enum</code> would have infinite size (<code>E0072</code>). Wrapping recursive children in <code>Box</code>, <code>Rc</code>, or arena indices gives them pointer size, at the cost of noisier nested pattern matching (since <code>deref_patterns</code> is not yet stable).",
    },
    {
      level: "medium",
      topic: "tail-call optimization",
      memo: {
        title: "Tail-Call Optimization (TCO) & RAII Drop",
        body: "TCO reuses the current stack frame for a recursive call in tail position, turning recursion into an O(1)-stack loop. In Rust, values with destructors run their <code>Drop::drop</code> code automatically when leaving scope.",
      },
      prompt:
        "Besides debug-mode codegen, which core Rust language feature actively prevents guaranteed Tail-Call Optimization (TCO)?",
      code: `fn walk(node: &Node, acc: String) -> usize {
    let local_buf = String::from("temp");
    if node.done { return acc.len(); }
    walk(node.next, acc) // local_buf must be dropped AFTER this call!
}`,
      hint: "Look at when <code>local_buf</code> is freed relative to the recursive call.",
      options: [
        "Trait coherence rules prevent recursive functions from calling themselves.",
        "RAII <code>Drop</code> glue runs at scope exit (<em>after</em> the recursive call returns), so the call is not actually the last operation in the frame.",
        "Rust's borrow checker forbids any function from calling itself.",
        "LLVM is incapable of optimizing tail calls on x86_64.",
      ],
      correct: 1,
      explain:
        "In Rust, destructors (<code>Drop</code>) for local variables run when the scope exits, which is <em>after</em> the recursive call returns. That hidden cleanup work prevents the compiler from reusing the stack frame. Lean 4 compiles tail-recursive functions into C <code>while</code> loops, whereas idiomatic Rust relies on explicit loops or iterators.",
    },

    // ---------- HARD ----------
    {
      level: "hard",
      topic: "higher-kinded types",
      memo: {
        title: "Higher-Kinded Types (HKTs) & Type Constructors",
        body: "An HKT abstracts over a type <em>constructor</em> like <code>F&lt;_&gt;</code> (<code>Type → Type</code>) rather than a concrete type <code>T</code>. Lean 4 and Haskell use HKTs to define generic <code>Functor</code> and <code>Monad</code> typeclasses once for all containers.",
      },
      prompt:
        "Even though Rust has Generic Associated Types (GATs), why can you still not write a clean, universal <code>Monad</code> trait in Rust that works seamlessly across <code>Option</code>, <code>Result</code>, <code>Vec</code>, and <code>Future</code>?",
      hint: "Think about monomorphization, closure ownership traits, and Rust's lack of first-class <code>F&lt;_&gt;</code> parameters.",
      options: [
        "Because Rust traits cannot have generic methods at all.",
        "Because Rust lacks first-class type constructors (<code>F&lt;_&gt;</code>), and monomorphized code must distinguish ownership/borrowing, <code>Sized</code> layouts, and <code>Fn</code>/<code>FnMut</code>/<code>FnOnce</code> across containers.",
        "Because <code>Option</code> and <code>Result</code> are compiler primitives that cannot implement traits.",
        "Because Rust does not support closures inside trait methods.",
      ],
      correct: 1,
      explain:
        "Without native HKTs, emulating <code>Monad</code> with GATs hits severe friction: <code>Option::and_then</code> needs <code>FnOnce</code>, <code>Vec</code> mapping needs <code>FnMut</code>, <code>Future</code> needs <code>Pin</code> and lifetimes, and every generic must monomorphize to concrete sizes. That is why Rust hard-codes <code>?</code> (<code>Try</code>) and <code>async</code>/<code>await</code> as dedicated language syntax instead of a general <code>do</code>-notation.",
    },
    {
      level: "hard",
      topic: "closures & lifetimes",
      memo: {
        title: "Rust's 3 Closure Traits & Capture Bounds",
        body: "Every Rust closure has a unique unnameable type and implements <code>Fn</code> (borrows immutably), <code>FnMut</code> (borrows mutably), or <code>FnOnce</code> (consumes captures). Returning a closure that borrows a parameter requires tying its lifetime to the return type.",
      },
      prompt:
        "What is the main reason storing a list of different closures in Rust requires <code>Vec&lt;Box&lt;dyn Fn(i32) -&gt; i32&gt;&gt;</code> instead of <code>Vec&lt;Fn(i32) -&gt; i32&gt;</code>?",
      code: `let pipeline: Vec<Box<dyn Fn(i32) -> i32>> = vec![
    Box::new(|x| x + 1),
    Box::new(|x| x * 2),
];`,
      hint: "Does every closure in Rust have the same type and the same captured environment size?",
      options: [
        "Each closure generates a distinct anonymous struct whose size depends on its captured variables, so heterogeneous closures cannot live inline in a <code>Vec</code> without type erasure (<code>Box&lt;dyn Fn&gt;</code>).",
        "Rust's <code>Vec</code> can only store types that implement <code>Copy</code>.",
        "Closures in Rust are always allocated on the heap anyway, so <code>Box</code> is just syntax.",
        "<code>Fn</code> closures cannot take <code>i32</code> arguments without boxing.",
      ],
      correct: 0,
      explain:
        "In Rust, every closure is compiled into its own unique, unnameable struct holding its captured environment. Because two closures have different types and potentially different sizes, a <code>Vec</code> cannot store them inline directly; you must type-erase them behind <code>Box&lt;dyn Fn(...)&gt;</code> (or use <code>fn</code> pointers if they capture nothing). In Lean 4, closures are uniformly heap-allocated under RC and curried by default.",
    },
    {
      level: "hard",
      topic: "totality & soundness",
      memo: {
        title: "Turing-Completeness (Rust) vs. Kernel Totality (Lean 4)",
        body: "Rust is Turing-complete and allows <code>loop {}</code> or unbounded recursion anywhere. Lean 4 is also a theorem prover: under Curry-Howard, a proof is a terminating term of its type, so Lean's kernel requires proof-relevant definitions to terminate.",
      },
      prompt:
        "Rust happily compiles <code>fn never() -&gt; ! { loop {} }</code>, while Lean 4's kernel refuses to unfold a <code>partial def</code> inside a theorem proof. Why the difference?",
      code: `// Rust: valid function returning the never type !
fn never() -> ! { loop {} }

-- Lean 4: allowed only as \`partial\`, opaque to proofs
partial def loop (n : Nat) : False := loop n`,
      hint: "In Rust, <code>!</code> means 'this call never returns'. What would inhabiting <code>False</code> mean inside Lean 4's proof kernel?",
      options: [
        "Rust's <code>!</code> is only used for memory-safe control flow (divergence is fine in a systems language), whereas unfolding a non-terminating Lean term of type <code>False</code> would break logical soundness and let you prove any false theorem.",
        "Lean 4 cannot compile infinite loops to C, even inside <code>IO</code>.",
        "Rust forbids infinite loops in release builds.",
        "Lean 4's <code>False</code> type is identical to Rust's <code>bool</code>.",
      ],
      correct: 0,
      explain:
        "In Rust, divergence (<code>loop {} : !</code>) does not break memory safety, so <code>rustc</code> allows it freely. In Lean 4, types double as logical propositions: if the kernel unfolded a non-terminating function of type <code>False</code>, the logic would become inconsistent. Making <code>partial def</code> opaque preserves soundness while still allowing general recursion in executable code.",
    },
    {
      level: "hard",
      topic: "Aeneas / hax vs. Anneal",
      memo: {
        title: "Aeneas & hax vs. Google Anneal",
        body: "<strong>Aeneas</strong> (and <strong>hax</strong> on top of it) translates <em>safe</em> Rust via Charon/LLBC into pure functional Lean 4 models (exploiting borrowck's no-aliasing rule). <strong>Google Anneal</strong> lowers <code>rustc</code> MIR into mechanized Lean 4 MIR semantics anchored to <code>lean-miri</code> and <code>MiniRust</code> to verify <em>unsafe</em> Rust and custom contracts.",
      },
      prompt:
        "You have an <code>unsafe fn unchecked_div_exact(a: usize, b: usize) -&gt; usize</code> whose safety depends on <code>b != 0</code> and <code>a % b == 0</code>, plus a safe Rust cryptographic module with <code>&amp;mut</code> slices. Which Lean 4 tool pairing fits each part best?",
      hint: "Match safe Rust functional extraction vs. <code>unsafe</code> UB-freedom + precondition verification.",
      options: [
        "Use <strong>Aeneas / hax</strong> for the safe Rust crypto module (lifting <code>&amp;mut</code> to pure Lean 4 + inline <code>#[hax_lib]</code> specs), and <strong>Google Anneal</strong> for the <code>unsafe</code> function's UB-freedom and precondition contract.",
        "Use <strong>rustc</strong> alone for <code>unchecked_div_exact</code>, because Rust's type system already rejects <code>b == 0</code>.",
        "Use <strong>Aeneas</strong> for the <code>unsafe</code> raw-pointer code and <strong>rustc</strong> for the cryptographic correctness proof.",
        "Use <strong>Perceus / FBIP</strong> to verify both inside Cargo.",
      ],
      correct: 0,
      explain:
        "Safe Rust crypto is the sweet spot for <strong>Aeneas</strong> and <strong>hax</strong>: borrowck removes aliasing, so <code>&amp;mut</code> translates cleanly to pure functional Lean 4 with <code>#[hax_lib::requires]</code>/<code>ensures</code> and <code>mvcgen</code>. Meanwhile, <code>unsafe</code> functions like <code>unchecked_div_exact</code> allow type-safe inputs that still cause UB, which is exactly the gap <strong>Google Anneal</strong> targets via mechanized MIR semantics.",
    },
    {
      level: "hard",
      topic: "NVIDIA CUDA-Oxide",
      memo: {
        title: "CUDA-Oxide #[verify] & Bounds-Check Elision",
        body: "NVIDIA's <code>cuda-oxide v0.5.0</code> exports <code>PostMem2Reg</code> Rust MIR to Lean 4 (<code>0 sorryAx</code>) to prove GPU invariants (<code>no_oob_idx</code>, <code>no_data_race</code>, <code>uniform_barriers</code>, <code>tmem_lifecycle</code>) at compile time.",
      },
      prompt:
        "In NVIDIA's <code>cuda-oxide v0.5.0</code>, how does compile-time Lean 4 verification actually <em>improve runtime GPU performance</em> while keeping kernels zero-<code>unsafe</code>?",
      code: `Rust #[kernel] + #[verify(...)] -> PostMem2Reg MIR -> Lean 4 Proofs -> PTX`,
      hint: "What happens to slice and <code>SharedArray</code> bounds checks once Lean 4 proves <code>no_oob_idx</code>?",
      options: [
        "Lean 4 replaces the PTX backend with a faster reference-counted GPU garbage collector.",
        "Once Lean 4 proves slice and <code>SharedArray</code> indices stay in bounds, <code>cuda-oxide</code> elides the proven <code>mir.assert</code> bounds checks before emitting PTX, reaching speed-of-light performance with zero <code>unsafe</code>.",
        "Lean 4 automatically converts CPU <code>Rc</code> pointers into GPU shared memory.",
        "Lean 4 disables warp barriers at runtime to avoid thread divergence.",
      ],
      correct: 1,
      explain:
        "On GPUs, runtime bounds checks hurt throughput, which traditionally forces kernel authors into <code>unsafe</code> pointer indexing. <code>cuda-oxide v0.5.0</code> uses Lean 4 to prove <code>no_oob_idx</code> (alongside race freedom, barrier uniformity, and TMEM lifecycles) over <code>PostMem2Reg</code> MIR, then erases the proven <code>mir.assert</code> checks before lowering to PTX, enabling zero-<code>unsafe</code> speed-of-light kernels like <code>safe_gemm_sol_final</code>.",
    },
  ];

  const KEYS = ["A", "B", "C", "D"];
  const LEVELS: Level[] = ["easy", "medium", "hard"];
  const LEVEL_COLOR: Record<Level, string> = {
    easy: "text-accent-green border-accent-green/35",
    medium: "text-[#D97706] border-[#D97706]/35",
    hard: "text-[#7C3AED] border-[#7C3AED]/35",
  };
  const highlights = [
    "concept memo per question",
    "Rust FP limits",
    "Lean 4 & verification",
  ];

  function shuffleAll(): Question[] {
    return QUESTIONS.map((item) => {
      const order = item.options.map((_, i) => i);
      for (let i = order.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [order[i], order[j]] = [order[j], order[i]];
      }
      return {
        ...item,
        options: order.map((idx) => item.options[idx]),
        correct: order.indexOf(item.correct),
      };
    });
  }

  let screen: "start" | "quiz" | "result" = $state("start");
  let quizQuestions: Question[] = $state(QUESTIONS);
  let current = $state(0);
  let answers: (number | null)[] = $state(Array(QUESTIONS.length).fill(null));
  let hintOpen = $state(false);
  let rootEl: HTMLDivElement | undefined = $state();

  const q = $derived(quizQuestions[current]);
  const chosen = $derived(answers[current]);
  const locked = $derived(chosen !== null);
  const answeredCount = $derived(answers.filter((a) => a !== null).length);
  const score = $derived(
    answers.reduce<number>(
      (n, a, i) => n + (a === quizQuestions[i].correct ? 1 : 0),
      0,
    ),
  );
  const progress = $derived(
    screen === "start"
      ? 0
      : screen === "result"
        ? 100
        : (answeredCount / quizQuestions.length) * 100,
  );
  const resultMsg = $derived(
    score === quizQuestions.length
      ? "Every proof checked out with 0 sorryAx. You can safely argue about HKTs and Perceus in any PL Slack."
      : score >= 10
        ? "Strong grasp of both worlds. Review the missed memos below to close the last gaps."
        : score >= 6
          ? "Solid foundation. Jump back to the missed questions to re-read their memos and explanations."
          : "Great warm-up! Revisit the Types map and FP limits above, then run the quiz again.",
  );

  const pad = (n: number) => String(n).padStart(2, "0");
  const levelCount = (l: Level) =>
    QUESTIONS.filter((x) => x.level === l).length;

  function focusRoot() {
    queueMicrotask(() => {
      rootEl?.focus({ preventScroll: true });
      rootEl?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  }

  function start() {
    quizQuestions = shuffleAll();
    answers = Array(QUESTIONS.length).fill(null) as (number | null)[];
    current = 0;
    hintOpen = false;
    screen = "quiz";
    focusRoot();
  }
  function choose(idx: number) {
    if (answers[current] !== null) return;
    answers[current] = idx;
  }
  function goTo(idx: number) {
    current = idx;
    hintOpen = false;
    focusRoot();
  }
  function prev() {
    if (current > 0) goTo(current - 1);
  }
  function next() {
    if (current === quizQuestions.length - 1) {
      screen = "result";
      focusRoot();
    } else goTo(current + 1);
  }
  function restart() {
    quizQuestions = shuffleAll();
    answers = Array(QUESTIONS.length).fill(null) as (number | null)[];
    current = 0;
    hintOpen = false;
    screen = "quiz";
    focusRoot();
  }
  function reviewJump(i: number) {
    current = i;
    hintOpen = false;
    screen = "quiz";
    focusRoot();
  }

  function optClass(i: number): string {
    const base =
      "flex w-full items-start gap-3 rounded-lg border border-brand-border border-l-4 px-4 py-3 text-left text-sm leading-relaxed transition-colors";
    if (!locked)
      return (
        base +
        " border-l-gray-200 bg-white hover:border-l-[#7C3AED] hover:bg-gray-50"
      );
    if (i === q.correct)
      return base + " border-l-accent-green bg-accent-green/15 text-brand-text";
    if (i === chosen) return base + " border-l-[#DC2626] bg-red-50 text-brand-text";
    return base + " border-l-gray-200 bg-white opacity-45";
  }
  function markFor(i: number): string {
    if (!locked) return "";
    if (i === q.correct) return "\u2713";
    if (i === chosen) return "\u2717";
    return "";
  }
  function navClass(i: number): string {
    const base =
      "flex h-8 w-8 items-center justify-center rounded-md border font-mono text-xs transition-colors";
    let c = base;
    if (answers[i] !== null)
      c +=
        answers[i] === quizQuestions[i].correct
          ? " border-accent-green text-accent-green"
          : " border-[#DC2626] text-[#DC2626]";
    else c += " border-brand-border text-brand-muted hover:border-[#7C3AED] hover:text-brand-text";
    if (i === current)
      c += " bg-gray-50 ring-1 ring-[#7C3AED] !border-[#7C3AED] text-brand-text";
    return c;
  }
  function reviewMark(i: number): string {
    if (answers[i] === null) return "-";
    return answers[i] === quizQuestions[i].correct ? "\u2713" : "\u2717";
  }
  function reviewMarkClass(i: number): string {
    if (answers[i] === null) return "font-mono text-brand-muted";
    return answers[i] === quizQuestions[i].correct
      ? "font-mono text-accent-green"
      : "font-mono text-[#DC2626]";
  }

  function handleKey(e: KeyboardEvent) {
    if (screen !== "quiz") return;
    if (!rootEl || !rootEl.contains(document.activeElement)) return;
    const k = e.key;
    const lower = k.toLowerCase();
    if (k === "ArrowRight" || lower === "n") {
      next();
      e.preventDefault();
      return;
    }
    if (k === "ArrowLeft" || lower === "p") {
      prev();
      e.preventDefault();
      return;
    }
    if (answers[current] === null) {
      let idx = -1;
      if (k >= "1" && k <= "4") idx = parseInt(k, 10) - 1;
      const upper = k.toUpperCase();
      if (KEYS.includes(upper)) idx = KEYS.indexOf(upper);
      if (idx >= 0 && idx < q.options.length) {
        choose(idx);
        e.preventDefault();
      }
    }
  }

  const badgeClass = $derived(
    "rounded-full border px-2 py-0.5 text-[0.7rem] " + LEVEL_COLOR[q.level],
  );
</script>

<svelte:window onkeydown={handleKey} />

<div
  bind:this={rootEl}
  tabindex="-1"
  class="scroll-mt-24 rounded-xl border border-brand-border bg-white p-5 outline-none sm:p-7"
>
  <!-- progress track -->
  <div class="mb-6 h-1 w-full overflow-hidden rounded-full bg-gray-100">
    <div
      class="h-full rounded-full bg-gradient-to-r from-accent-blue via-accent-cyan to-accent-green transition-[width] duration-300"
      style={`width:${progress}%`}
    ></div>
  </div>

  {#if screen === "start"}
    <p class="mono-eyebrow mb-3">// Q.E.D. or E0502?</p>
    <p class="mb-4 text-2xl font-bold tracking-tight text-brand-text">
      Rust VS Lean: learning quiz (easy to hard)
    </p>
    <p class="mb-5 max-w-2xl text-brand-body">
      Twelve questions from easy to hard comparing Rust and Lean 4 across every
      topic on this page: core guarantees, ML overlap, purity, Perceus / FBIP,
      dependent types, recursive ADTs, TCO, HKTs, closures, totality, Aeneas /
      hax / Anneal, and NVIDIA CUDA-Oxide. Every question opens with a short
      concept memo so you learn as you go.
    </p>
    <pre class="mb-5 overflow-x-auto rounded-lg border border-gray-800 bg-[#0d1117] p-4 font-mono text-xs leading-relaxed text-gray-200">theorem passed_quiz (score : Nat) (h : score ≥ 10) : Ready := by
  exact Ready.of_rust_and_lean h   -- 0 sorryAx allowed</pre>
    <div class="mb-6 flex flex-wrap gap-2">
      {#each LEVELS as l}
        <span class={"rounded-full border bg-gray-50 px-3 py-1 font-mono text-xs " + LEVEL_COLOR[l]}
          >{levelCount(l)} {l}</span
        >
      {/each}
      {#each highlights as h}
        <span
          class="rounded-full border border-brand-border bg-gray-50 px-3 py-1 font-mono text-xs text-brand-muted"
          >{h}</span
        >
      {/each}
    </div>
    <button
      class="rounded-lg bg-[#7C3AED] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#6D28D9]"
      onclick={start}>Start the quiz</button
    >
  {:else if screen === "quiz"}
    <div class="mb-4 flex items-baseline justify-between gap-3 font-mono text-xs">
      <span class="text-brand-muted">q{pad(current + 1)} / {QUESTIONS.length}</span>
      <span class="flex items-baseline gap-2">
        <span class={badgeClass}>{q.level}</span>
        <span style="color:#7C3AED">{q.topic}</span>
      </span>
    </div>

    <!-- Concept memo before the question -->
    <div class="mb-4 rounded-lg border border-violet-200 border-l-4 border-l-[#7C3AED] bg-violet-50/60 px-4 py-3">
      <p class="mb-1 font-mono text-[10.5px] font-semibold uppercase tracking-wider text-violet-700">
        Memo: {q.memo.title}
      </p>
      <p class="text-xs leading-relaxed text-brand-body [&_code]:whitespace-normal [&_code]:rounded [&_code]:bg-white [&_code]:px-1 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[0.9em]">
        {@html q.memo.body}
      </p>
    </div>

    <h4 class="mb-2 text-lg font-semibold leading-snug text-brand-text [&_code]:whitespace-normal [&_code]:rounded [&_code]:bg-gray-100 [&_code]:px-1 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[0.85em]">
      {@html q.prompt}
    </h4>

    {#if q.code}
      <pre class="mb-1 mt-4 overflow-x-auto rounded-lg border border-gray-800 border-l-[3px] border-l-[#7C3AED] bg-[#0d1117] p-4 font-mono text-xs leading-relaxed text-gray-200">{q.code}</pre>
    {/if}

    <div class="my-4">
      <button
        class="font-mono text-xs text-brand-muted underline underline-offset-2 hover:text-brand-text"
        onclick={() => (hintOpen = !hintOpen)}
      >{hintOpen ? "hide hint" : "show hint"}</button>
      {#if hintOpen}
        <div class="mt-2 border-l-2 border-brand-border pl-3 text-sm text-brand-muted [&_code]:rounded [&_code]:bg-gray-100 [&_code]:px-1 [&_code]:font-mono">
          {@html q.hint}
        </div>
      {/if}
    </div>

    <div class="flex flex-col gap-2.5" role="group" aria-label="Answer choices">
      {#each q.options as opt, i}
        <button
          class={optClass(i) + " [&_code]:whitespace-normal [&_code]:rounded [&_code]:bg-gray-100 [&_code]:px-1 [&_code]:font-mono [&_code]:text-[0.85em]"}
          disabled={locked}
          onclick={() => choose(i)}
        >
          <span class="mt-px w-[1.1em] flex-none font-mono text-xs text-brand-muted">{KEYS[i]}</span>
          <span class="flex-1">{@html opt}</span>
          <span
            class="ml-auto flex-none font-mono text-sm"
            class:text-accent-green={locked && i === q.correct}
            class:text-[#DC2626]={locked && i === chosen && i !== q.correct}
          >{markFor(i)}</span>
        </button>
      {/each}
    </div>

    {#if locked}
      <div class="mt-5 rounded-lg border border-brand-border border-l-[3px] border-l-[#7C3AED] bg-gray-50/70 p-4">
        <div
          class="mb-1.5 font-mono text-sm font-semibold"
          class:text-accent-green={chosen === q.correct}
          class:text-[#DC2626]={chosen !== q.correct}
        >{chosen === q.correct ? "correct" : "not this one"}</div>
        <div class="text-sm leading-relaxed text-brand-body [&_code]:whitespace-normal [&_code]:rounded [&_code]:bg-gray-100 [&_code]:px-1 [&_code]:font-mono [&_code]:text-[0.85em]">
          {@html q.explain}
        </div>
      </div>
    {/if}

    <div class="mt-7">
      <div class="mb-4 flex flex-wrap gap-1.5">
        {#each QUESTIONS as _, i}
          <button
            class={navClass(i)}
            onclick={() => goTo(i)}
            aria-label={`Question ${i + 1} (${QUESTIONS[i].level})`}
          >{i + 1}</button>
        {/each}
      </div>
      <div class="flex justify-between gap-3">
        <button
          class="rounded-lg border border-brand-border px-5 py-2.5 text-sm font-medium text-brand-muted transition-colors hover:bg-gray-50 hover:text-brand-text disabled:opacity-40"
          disabled={current === 0}
          onclick={prev}>Previous</button>
        <button
          class="rounded-lg bg-[#7C3AED] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#6D28D9]"
          onclick={next}
        >{current === QUESTIONS.length - 1 ? "See results" : "Next question"}</button>
      </div>
    </div>
  {:else}
    <p class="mono-eyebrow mb-3">// kernel check complete</p>
    <p class="mb-1 font-mono text-3xl font-bold tracking-tight">
      <span class="text-accent-green">Ok</span><span class="text-brand-text"
        >({score} / {QUESTIONS.length})</span
      >
    </p>
    <p class="mb-6 text-brand-muted">{resultMsg}</p>
    <p class="mb-3 text-sm text-brand-muted">
      Select any row to jump back to that question, its memo, and its explanation.
    </p>
    <div class="mb-7 flex flex-col gap-2">
      {#each QUESTIONS as qq, i}
        <button
          class="flex w-full items-baseline gap-3 rounded-lg border border-brand-border px-4 py-3 text-left text-sm transition-colors hover:border-[#7C3AED]"
          onclick={() => reviewJump(i)}
        >
          <span class={reviewMarkClass(i) + " flex-none"}>{reviewMark(i)}</span>
          <span class="font-mono text-xs text-brand-muted"
            >q{pad(i + 1)} [{qq.level}] {qq.topic}</span
          >
        </button>
      {/each}
    </div>
    <button
      class="rounded-lg border border-brand-border px-6 py-3 text-sm font-medium text-brand-muted transition-colors hover:bg-gray-50 hover:text-brand-text"
      onclick={restart}>Run again</button>
  {/if}
</div>
