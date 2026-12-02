<script lang="ts">
  import {
    CATEGORY_ORDER,
    CHEAT_SHEETS,
    type CheatSheet,
    type CheatSheetCategory,
  } from "../lib/cheatSheets";

  type SortMode = "category" | "alpha" | "recent";

  let query = $state("");
  let sortBy: SortMode = $state("category");

  const filtered = $derived.by(() => {
    const q = query.trim().toLowerCase();
    const list = q
      ? CHEAT_SHEETS.filter(
          (s) =>
            s.title.toLowerCase().includes(q) ||
            s.category.toLowerCase().includes(q) ||
            s.tags.some((t) => t.toLowerCase().includes(q)),
        )
      : CHEAT_SHEETS;

    if (sortBy === "alpha") {
      return [...list].sort((a, b) => a.title.localeCompare(b.title));
    }
    if (sortBy === "recent") {
      return [...list].sort(
        (a, b) => b.updated.localeCompare(a.updated) || a.title.localeCompare(b.title),
      );
    }
    return [...list].sort((a, b) => {
      const ca = CATEGORY_ORDER.indexOf(a.category);
      const cb = CATEGORY_ORDER.indexOf(b.category);
      if (ca !== cb) return ca - cb;
      return a.title.localeCompare(b.title);
    });
  });

  const grouped = $derived.by(() => {
    const map = new Map<CheatSheetCategory, CheatSheet[]>();
    for (const cat of CATEGORY_ORDER) {
      const items = filtered.filter((s) => s.category === cat);
      if (items.length > 0) map.set(cat, items);
    }
    return [...map.entries()];
  });
</script>

<!-- Search + sort -->
<div class="mb-8 flex flex-col gap-2.5 sm:flex-row sm:items-center">
  <div class="relative flex-1">
    <span
      class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-mono text-xs text-accent-green"
      aria-hidden="true"
    >/</span>
    <input
      type="search"
      bind:value={query}
      placeholder="Search..."
      aria-label="Search cheat sheets"
      class="w-full rounded-lg border border-brand-border bg-brand-bg py-2 pl-7 pr-8 font-mono text-sm text-brand-text placeholder:text-brand-muted focus:border-accent-green focus:outline-none"
    />
    {#if query}
      <button
        type="button"
        onclick={() => (query = "")}
        aria-label="Clear search"
        class="absolute right-2.5 top-1/2 -translate-y-1/2 font-mono text-xs text-brand-muted hover:text-brand-text"
      >✕</button>
    {/if}
  </div>

  <select
    bind:value={sortBy}
    aria-label="Sort cheat sheets"
    class="rounded-lg border border-brand-border bg-brand-bg px-3 py-2 font-mono text-xs text-brand-muted focus:border-accent-green focus:text-brand-text focus:outline-none"
  >
    <option value="category">By category</option>
    <option value="alpha">A → Z</option>
    <option value="recent">Most recent</option>
  </select>
</div>

{#snippet row(sheet: CheatSheet, showCategory: boolean)}
  <li class="last:[&>a]:border-b-0">
    <a
      href={sheet.href}
      class="group flex items-baseline justify-between gap-4 border-b border-brand-border/50 py-2.5 transition-colors hover:border-accent-green/60"
    >
      <span class="text-sm text-brand-text transition-colors group-hover:text-accent-emerald">
        <span class="mr-2 font-mono text-xs text-accent-green opacity-70" aria-hidden="true">▹</span>{sheet.title}
      </span>
      <span class="flex shrink-0 items-baseline gap-3 font-mono text-xs text-brand-muted">
        {#if showCategory}
          <span class="hidden sm:inline">{sheet.category}</span>
        {/if}
        <span class="transition-transform group-hover:translate-x-0.5 group-hover:text-accent-emerald" aria-hidden="true">→</span>
      </span>
    </a>
  </li>
{/snippet}

{#if filtered.length === 0}
  <p class="font-mono text-sm text-brand-muted">No matches.</p>
{:else if sortBy === "category"}
  <div class="divide-y divide-brand-border/60 border-t border-brand-border/60">
    {#each grouped as [cat, items]}
      <section class="flex flex-col gap-2 py-5 md:flex-row md:gap-10">
        <h2 class="shrink-0 pt-2.5 font-mono text-xs uppercase tracking-wider text-brand-muted md:w-56">
          {cat}
        </h2>
        <ul class="min-w-0 flex-1">
          {#each items as sheet (sheet.href)}
            {@render row(sheet, false)}
          {/each}
        </ul>
      </section>
    {/each}
  </div>
{:else}
  <ul>
    {#each filtered as sheet (sheet.href)}
      {@render row(sheet, true)}
    {/each}
  </ul>
{/if}
