<script lang="ts">
  type Level = "easy" | "medium" | "hard";
  interface Question {
    level: Level;
    topic: string;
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
      topic: "definition",
      prompt: "What does Rust's borrow checker verify, and when?",
      hint: "This rule is enforced before the program is allowed to run.",
      options: [
        "At compile time: references cannot outlive their data, and accesses cannot conflict while a borrow is live.",
        "At run time: it counts the references to each value and frees the value when the count reaches zero.",
        "At run time: it pauses the program to find the values nothing points to any more.",
        "At compile time: every variable is immutable unless it is marked <code>unsafe</code>.",
      ],
      correct: 0,
      explain:
        "That is the definition at the top of the page. Borrow checking runs at compile time and inserts no run-time checks; Rust does not require a garbage collector. Safe interior-mutability types such as <code>RefCell</code> and <code>Mutex</code> enforce additional rules at run time. Option two describes reference counting (<code>Rc</code>, <code>Arc</code>, Swift classes) and option three a tracing garbage collector (Java, Go). Mutability is opt-in with <code>mut</code>, which has nothing to do with <code>unsafe</code>.",
    },
    {
      level: "easy",
      topic: "use after move",
      prompt: "Why does rustc reject this program with <code>E0382</code>?",
      code: `let s = String::from("hello");
let t = s;
println!("{s}");`,
      hint: "Count how many variables own the string after the second line.",
      options: [
        "<code>println!</code> cannot print a <code>String</code>.",
        "<code>let t = s;</code> moves the string into <code>t</code>, so <code>s</code> is no longer valid.",
        "<code>t</code> is never used.",
        "<code>s</code> has to be declared <code>mut</code> to be read.",
      ],
      correct: 1,
      explain:
        "Each value has one owner. <code>let t = s;</code> moves the heap buffer to <code>t</code>, and rustc reports <code>borrow of moved value: `s`</code>. If both stayed valid, both would free the same buffer when they go out of scope: a double free. To keep both, copy the data with <code>s.clone()</code> or borrow it with <code>let t = &amp;s;</code>. An unused <code>t</code> only triggers a warning, not an error.",
    },
    {
      level: "easy",
      topic: "the rule",
      prompt: "At any moment, which references to the same value can be alive together?",
      hint: "Readers never disturb each other. What about a writer?",
      options: [
        "Any number of <code>&amp;T</code>, or exactly one <code>&amp;mut T</code>, but never both at once.",
        "Any number of <code>&amp;mut T</code>, as long as there is no <code>&amp;T</code>.",
        "One <code>&amp;T</code> and one <code>&amp;mut T</code>, but no more.",
        "Any mix, as long as they are all in the same function.",
      ],
      correct: 0,
      explain:
        "For ordinary access, many shared references (<code>&amp;T</code>) can coexist, while an active mutable reference (<code>&amp;mut T</code>) must have exclusive access: one writer or many readers. Reborrowing can temporarily suspend an older reference, and interior-mutability types safely mediate mutation through <code>&amp;T</code>. The core rule rejects iterator invalidation (<code>first</code> still reading while <code>push</code> mutates) and data races (two threads writing at once).",
    },

    // ---------- MEDIUM ----------
    {
      level: "medium",
      topic: "iterator invalidation",
      prompt: "rustc rejects this with <code>E0502</code>. What could go wrong if it compiled?",
      code: `let mut v = vec![1, 2, 3];
let first = &v[0];
v.push(4);
println!("{first}");`,
      hint: "A <code>Vec</code> may need to reallocate when a push needs more capacity. What would happen to an address into the old allocation?",
      options: [
        "<code>push</code> may move the items to a bigger buffer and free the old one, so <code>first</code> would read freed memory.",
        "<code>first</code> would now point at the last item, 4.",
        "<code>push</code> would block until <code>first</code> goes out of scope.",
        "Nothing: <code>E0502</code> is a style lint that <code>#[allow]</code> can silence.",
      ],
      correct: 0,
      explain:
        "<code>first</code> identifies a slot in <code>v</code>'s buffer. A <code>push</code> that exceeds the current capacity reallocates; Rust does not guarantee the growth factor or whether the allocator can grow in place. If the allocation moved, <code>first</code> would dangle, so rustc rejects the mutation while that reference may still be used. <code>E0502</code> is a hard error, not a lint. Fixes: copy the value (<code>let first = v[0];</code>) or finish using <code>first</code> before the push.",
    },
    {
      level: "medium",
      topic: "read, write, own",
      prompt:
        "<code>first</code> is still used on the last line. Which line can replace the comment and still compile?",
      code: `let mut v = vec![1, 2, 3];
let first = &v[0];
// <- which line can go here?
println!("{first}");`,
      hint: "Use the read, write, own model: what does each line need, and what does <code>v</code> keep while it is borrowed?",
      options: [
        "<code>v.push(4);</code>",
        "<code>let w = v;</code>",
        '<code>println!("{}", v.len());</code>',
        "<code>v.clear();</code>",
      ],
      correct: 2,
      explain:
        "<code>let first = &amp;v[0];</code> takes W and O away from <code>v</code> until the last use of <code>first</code>, and <code>v</code> keeps R. Reading the length only needs R, so it compiles. <code>push</code> and <code>clear</code> need W (<code>E0502</code>), and <code>let w = v;</code> moves <code>v</code>, which needs O (<code>E0505</code>: cannot move out of <code>v</code> because it is borrowed).",
    },
    {
      level: "medium",
      topic: "NLL",
      prompt: "Does this compile on today's stable Rust?",
      code: `let mut v = vec![1, 2, 3];
let first = &v[0];
println!("{first}");
v.push(4);
println!("{v:?}");`,
      hint: "How long does the borrow last: until the end of the block, or until something else?",
      options: [
        "No: <code>first</code> borrows <code>v</code> until the end of the block, so <code>push</code> conflicts with it.",
        "Yes: NLL sees that <code>first</code> has no possible use after the first <code>println!</code>, so the loan need not remain live at <code>push</code>.",
        "Yes, because <code>println!</code> takes ownership of <code>first</code> and frees it.",
        "No: a vector can never change while a reference into it is in scope.",
      ],
      correct: 1,
      explain:
        "It compiles and prints <code>1</code>, then <code>[1, 2, 3, 4]</code>. NLL (non-lexical lifetimes) infers the control-flow-graph points where the region must be live. In this straight-line example, no constraint keeps the loan live after the last possible use of <code>first</code>. Option one describes the older lexical checker. <code>println!</code> only borrows its arguments, so it moves nothing.",
    },
    {
      level: "medium",
      topic: "across languages",
      prompt: "Which statement matches the comparison tables on this page (November 2026)?",
      hint: "Check the Called column, then the Data race and Iterator invalidation columns.",
      options: [
        "Swift's Law of Exclusivity prevents overlapping accesses, and Swift 6 data isolation prevents data races with static and some dynamic enforcement.",
        "Mojo provides a language-level data-race guarantee equivalent to Rust's <code>Send</code> and <code>Sync</code>.",
        "C#'s ref safety rules reject iterator invalidation at compile time.",
        "Every language with this kind of check calls it a borrow checker.",
      ],
      correct: 0,
      explain:
        "Swift enforces exclusive access to memory and Swift 6 adds data isolation through <code>Sendable</code>, actors, and related checks; some isolation enforcement is dynamic. Mojo currently makes no language-level data-race guarantee, so synchronization remains the programmer's responsibility. In C#, changing a <code>List</code> inside <code>foreach</code> usually produces <code>InvalidOperationException</code> at run time. The names also vary: Rust has a borrow checker, Austral a linearity checker, Move reference safety, and Clang an experimental lifetime-safety analysis.",
    },

    // ---------- HARD ----------
    {
      level: "hard",
      topic: "data race",
      prompt:
        "This fails with <code>E0499</code>. Which change makes both threads add to the same counter, with no data race?",
      code: `let mut hits = 0;
std::thread::scope(|s| {
    s.spawn(|| hits += 1);
    s.spawn(|| hits += 1);
});
println!("{hits}");`,
      hint: "Each closure needs <code>&amp;mut hits</code>. Look for a counter that can be updated through a shared <code>&amp;</code> reference.",
      options: [
        "Wrap the two <code>spawn</code> calls in an <code>unsafe</code> block.",
        "Add <code>move</code> to both closures.",
        "Make <code>hits</code> an <code>AtomicU32</code> and call <code>hits.fetch_add(1, Ordering::Relaxed)</code> in each thread.",
        "Declare <code>hits</code> as a <code>static mut</code> and keep <code>hits += 1</code>.",
      ],
      correct: 2,
      explain:
        "<code>hits += 1</code> makes each closure borrow <code>hits</code> mutably, and two <code>&amp;mut</code> alive at once is <code>E0499</code>. An atomic can be updated through a shared reference, so both threads borrow it with <code>&amp;</code>. Atomics cannot be printed with <code>{hits}</code>, so the last line becomes <code>println!(\"{}\", hits.load(Ordering::Relaxed))</code> and prints <code>2</code>. A <code>Mutex&lt;u32&gt;</code> works too. <code>unsafe</code> does not switch off the borrow checker: the error stays, plus an unnecessary-unsafe warning. <code>move</code> compiles but copies the integer into each closure, so each thread increments its own copy and the program prints <code>0</code>. A <code>static mut</code> cannot be touched without <code>unsafe</code> (<code>E0133</code>), and with it the two writes would be exactly the data race.",
    },
    {
      level: "hard",
      topic: "two-phase borrows",
      prompt: "Which of these two snippets compiles?",
      code: `// (1)
let mut v = vec![1, 2, 3];
v.push(v.len());

// (2)
let mut v = vec![1, 2, 3];
let r = &mut v;
r.push(v.len());`,
      hint: "In (1), when does the mutable borrow for <code>push</code> really start: before or after <code>v.len()</code> runs?",
      options: [
        "Neither: both read <code>v</code> while it is mutably borrowed.",
        "Both: the arguments are always evaluated before any borrow starts.",
        "Only (1): for a method call, the <code>&amp;mut v</code> is first only reserved and becomes active at the call, after the arguments run. In (2), <code>r</code> already holds an active <code>&amp;mut v</code>.",
        "Only (2): naming the mutable borrow <code>r</code> makes it explicit, so the checker allows it.",
      ],
      correct: 2,
      explain:
        "This is a two-phase borrow, introduced with NLL. For <code>v.push(v.len())</code>, the automatic <code>&amp;mut v</code> starts as a reservation that still allows reads, and activates only when <code>push</code> is called, so <code>v.len()</code> is fine and <code>v</code> ends up as <code>[1, 2, 3, 3]</code>. In (2) the mutable borrow was created on an earlier line and is still in use, so reading <code>v</code> is <code>E0502</code>: cannot borrow <code>v</code> as immutable because it is also borrowed as mutable. The page's results table lists the two-phase borrow among the safe programs accepted since NLL.",
    },
    {
      level: "hard",
      topic: "Polonius",
      prompt:
        "This function is memory-safe, but stable Rust (NLL) rejects it with <code>E0499</code>. Why?",
      code: `fn get_default<'r>(map: &'r mut HashMap<u32, String>, key: u32) -> &'r mut String {
    match map.get_mut(&key) {
        Some(value) => value,
        None => {
            map.insert(key, String::new());
            map.get_mut(&key).unwrap()
        }
    }
}`,
      hint: "rustc adds a note: <em>returning this value requires that <code>*map</code> is borrowed for <code>'r</code></em>. On which lines does NLL apply that requirement?",
      options: [
        "<code>insert</code> may reallocate the map while <code>value</code> points into it, so this is a real bug that no checker accepts.",
        "Returning <code>value</code> means the <code>get_mut</code> loan must last for the caller's lifetime <code>'r</code>, and NLL applies that on every path, including the <code>None</code> arm where nothing holds the loan. Polonius accepts it.",
        "A <code>match</code> keeps its scrutinee borrowed until the end of the function; rewriting it with <code>if let</code> fixes it.",
        "Calling <code>get_mut</code> twice in one function is never allowed.",
      ],
      correct: 1,
      explain:
        "This is NLL problem case #3. Returning <code>value</code> ties the first loan to <code>'r</code>, and NLL's region constraints conservatively keep it live across both match arms, so <code>map</code> still looks borrowed in the <code>None</code> arm. Polonius Alpha uses reachability in a localized region/CFG constraint graph and does not carry that loan to the <code>insert</code>. It is the nightly default since 6 August 2026; <code>-Zpolonius=off</code> selects NLL. An <code>if let</code> version has the same shape and error. On stable, write <code>map.entry(key).or_default()</code>.",
    },
  ];

  const KEYS = ["A", "B", "C", "D"];
  const LEVELS: Level[] = ["easy", "medium", "hard"];
  const levelCount = (l: Level) => QUESTIONS.filter((x) => x.level === l).length;
  const LEVEL_COLOR: Record<Level, string> = {
    easy: "border-accent-emerald/40 text-accent-emerald",
    medium: "border-accent-blue/40 text-accent-blue",
    hard: "border-[#D97706]/40 text-[#D97706]",
  };
  const highlights = [
    "Use after move",
    "Read, write, own",
    "NLL",
    "Two-phase borrows",
    "Problem case #3",
  ];

  let screen: "start" | "quiz" | "result" = $state("start");
  let current = $state(0);
  let answers: (number | null)[] = $state(
    Array(QUESTIONS.length).fill(null) as (number | null)[],
  );
  let hintOpen = $state(false);
  let rootEl: HTMLDivElement | null = $state(null);

  const q = $derived(QUESTIONS[current]);
  const chosen = $derived(answers[current]);
  const locked = $derived(answers[current] !== null);
  const doneCount = $derived(answers.filter((a) => a !== null).length);
  const progress = $derived(
    screen === "result"
      ? 100
      : Math.round((doneCount / QUESTIONS.length) * 100),
  );
  const score = $derived(
    answers.reduce(
      (s, a, i) => s + (a !== null && a === QUESTIONS[i].correct ? 1 : 0),
      0,
    ),
  );
  const skipped = $derived(answers.filter((a) => a === null).length);
  const pct = $derived(Math.round((score / QUESTIONS.length) * 100));
  const resultMsg = $derived.by(() => {
    let msg: string;
    if (pct === 100) msg = "Every borrow checks out. You think like rustc, and like Polonius.";
    else if (pct >= 75)
      msg = "Strong grasp of the rules. Revisit the misses below.";
    else if (pct >= 50)
      msg =
        "The rules are there. The misses below are where the subtleties live.";
    else msg = "Plenty to dig into. The explanations below are the map.";
    if (skipped > 0)
      msg +=
        " " +
        skipped +
        (skipped === 1
          ? " question is still unanswered."
          : " questions are still unanswered.");
    return pct + "%. " + msg;
  });

  const pad = (n: number) => String(n).padStart(2, "0");

  function focusRoot() {
    requestAnimationFrame(() => {
      rootEl?.focus({ preventScroll: true });
      rootEl?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  function start() {
    screen = "quiz";
    focusRoot();
  }
  function choose(i: number) {
    if (answers[current] !== null) return;
    answers[current] = i;
  }
  function goTo(i: number) {
    if (i < 0 || i >= QUESTIONS.length) return;
    current = i;
    hintOpen = false;
    focusRoot();
  }
  function prev() {
    if (current > 0) goTo(current - 1);
  }
  function next() {
    if (current === QUESTIONS.length - 1) {
      screen = "result";
      focusRoot();
    } else goTo(current + 1);
  }
  function restart() {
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
        " border-l-gray-200 bg-white hover:border-l-[#D97706] hover:bg-gray-50"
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
        answers[i] === QUESTIONS[i].correct
          ? " border-accent-green text-accent-green"
          : " border-[#DC2626] text-[#DC2626]";
    else c += " border-brand-border text-brand-muted hover:border-[#D97706] hover:text-brand-text";
    if (i === current)
      c += " bg-gray-50 ring-1 ring-[#D97706] !border-[#D97706] text-brand-text";
    return c;
  }
  function reviewMark(i: number): string {
    if (answers[i] === null) return "\u2013";
    return answers[i] === QUESTIONS[i].correct ? "\u2713" : "\u2717";
  }
  function reviewMarkClass(i: number): string {
    if (answers[i] === null) return "font-mono text-brand-muted";
    return answers[i] === QUESTIONS[i].correct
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
    <p class="mono-eyebrow mb-3">// one writer or many readers</p>
    <p class="mb-4 text-2xl font-bold tracking-tight text-brand-text">
      Borrow checking, easy to hard
    </p>
    <p class="mb-5 max-w-2xl text-brand-body">
      Ten questions in order of difficulty: what the checker guarantees, the
      bugs it stops and how it decides, then NLL, two-phase borrows and the
      case Polonius Alpha accepts. The snippets were checked with NLL in rustc
      1.99.1 and with nightly 2026-11-18.
    </p>
    <pre class="mb-5 overflow-x-auto rounded-lg border border-gray-800 bg-[#0d1117] p-4 font-mono text-xs leading-relaxed text-gray-200">let mut you = Reader::new();
let quiz = &amp;mut you;       // you lend R, W and O
quiz.answer(1..=10);       // last use of quiz
you.celebrate();           // the borrow is over: compiles</pre>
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
      class="rounded-lg bg-[#D97706] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#B45309]"
      onclick={start}>Start the quiz</button
    >
  {:else if screen === "quiz"}
    <div class="mb-4 flex items-baseline justify-between gap-3 font-mono text-xs">
      <span class="text-brand-muted">q{pad(current + 1)} / {QUESTIONS.length}</span>
      <span class="flex items-baseline gap-2">
        <span class={badgeClass}>{q.level}</span>
        <span style="color:#D97706">{q.topic}</span>
      </span>
    </div>

    <h4 class="mb-2 text-lg font-semibold leading-snug text-brand-text [&_code]:whitespace-normal [&_code]:rounded [&_code]:bg-gray-100 [&_code]:px-1 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[0.85em]">
      {@html q.prompt}
    </h4>

    {#if q.code}
      <pre class="mb-1 mt-4 overflow-x-auto rounded-lg border border-gray-800 border-l-[3px] border-l-[#D97706] bg-[#0d1117] p-4 font-mono text-xs leading-relaxed text-gray-200">{q.code}</pre>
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
      <div class="mt-5 rounded-lg border border-brand-border border-l-[3px] border-l-[#D97706] bg-gray-50/70 p-4">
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
          class="rounded-lg bg-[#D97706] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#B45309]"
          onclick={next}
        >{current === QUESTIONS.length - 1 ? "See results" : "Next question"}</button>
      </div>
    </div>
  {:else}
    <p class="mono-eyebrow mb-3">// borrow check complete</p>
    <p class="mb-1 font-mono text-3xl font-bold tracking-tight">
      <span class="text-accent-green">Ok</span><span class="text-brand-text"
        >({score} / {QUESTIONS.length})</span
      >
    </p>
    <p class="mb-6 text-brand-muted">{resultMsg}</p>
    <p class="mb-3 text-sm text-brand-muted">
      Select any row to jump back to that question and its explanation.
    </p>
    <div class="mb-7 flex flex-col gap-2">
      {#each QUESTIONS as qq, i}
        <button
          class="flex w-full items-baseline gap-3 rounded-lg border border-brand-border px-4 py-3 text-left text-sm transition-colors hover:border-[#D97706]"
          onclick={() => reviewJump(i)}
        >
          <span class={reviewMarkClass(i) + " flex-none"}>{reviewMark(i)}</span>
          <span class="font-mono text-xs text-brand-muted"
            >q{pad(i + 1)} {qq.level} &middot; {qq.topic}</span
          >
        </button>
      {/each}
    </div>
    <button
      class="rounded-lg border border-brand-border px-6 py-3 text-sm font-medium text-brand-muted transition-colors hover:bg-gray-50 hover:text-brand-text"
      onclick={restart}>Run again</button>
  {/if}
</div>
