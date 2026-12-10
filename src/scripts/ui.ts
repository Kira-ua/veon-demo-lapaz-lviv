// Small UI behaviour, no libraries (SPD-R002: no forced reflow, reads before writes).

// 1. Menu (popover): close after an anchor tap.
const menu = document.getElementById("menu") as (HTMLElement & { hidePopover?: () => void }) | null;
if (menu && typeof menu.hidePopover === "function") {
  menu.addEventListener("click", (e) => {
    if ((e.target as HTMLElement).closest("a[href^='#']")) menu.hidePopover?.();
  });
}

// 2. Prices switcher: without script every panel shows in order; with script — tabs.
document.querySelectorAll<HTMLElement>("[data-switch]").forEach((root) => {
  const list = root.querySelector<HTMLElement>("[role='tablist']");
  const tabs = Array.from(root.querySelectorAll<HTMLButtonElement>("[role='tab']"));
  const panels = tabs.map((t) => document.getElementById(t.getAttribute("aria-controls") || ""));
  if (!list || !tabs.length) return;
  const select = (i: number, focus: boolean, animate: boolean) => {
    tabs.forEach((t, j) => {
      const on = i === j;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
      const p = panels[j];
      if (!p) return;
      p.hidden = !on;
      p.classList.toggle("is-entering", on && animate);
    });
    if (focus) tabs[i]?.focus();
  };
  list.hidden = false;
  select(0, false, false);
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => select(i, false, true));
    t.addEventListener("keydown", (e) => {
      const k = e.key;
      let n = -1;
      if (k === "ArrowRight") n = (i + 1) % tabs.length;
      else if (k === "ArrowLeft") n = (i - 1 + tabs.length) % tabs.length;
      else if (k === "Home") n = 0;
      else if (k === "End") n = tabs.length - 1;
      if (n >= 0) { e.preventDefault(); select(n, true, true); }
    });
  });
});

// 3. The trial form is a mock-up: nothing is sent (demo.md §6).
document.querySelectorAll<HTMLFormElement>("form[data-endpoint='']").forEach((f) => f.addEventListener("submit", (e) => e.preventDefault()));
