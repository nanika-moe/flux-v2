// A popup that asks visitors to join the nanika.moe Discord server when they open something to
// watch. The same file lives in mahoraga, reelflux, flux and flux-v2 (nanika.moe has a plain-JS
// copy built from it): keep them the same.
//
// The answer is a cookie on .nanika.moe, so one answer covers every subdomain.

export const DISCORD_INVITE = "https://discord.gg/R5xtRUZyK7";

// The Discord logo on a 24×24 view box, for the "Discord" link in each site's header.
export const DISCORD_LOGO_PATH =
  "M20.317 4.37a19.79 19.79 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.74 19.74 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.1 13.1 0 0 1-1.872-.892.077.077 0 0 1-.008-.128c.126-.094.252-.192.372-.291a.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.3 12.3 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.84 19.84 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z";

const COOKIE = "nanika_discord";
// Long enough for the opened title or episode to draw first.
const SHOW_AFTER_MS = 1_500;
const RECHECK_MS = 2_000;
const LATER_DAYS = 14;
const JOINED_DAYS = 400;

type Answer = "joined" | "later";

function readAnswer(): Answer | null {
  const value = document.cookie.match(/(?:^|;\s*)nanika_discord=(joined|later)/)?.[1];
  return value === "joined" || value === "later" ? value : null;
}

function saveAnswer(answer: Answer) {
  const days = answer === "joined" ? JOINED_DAYS : LATER_DAYS;
  const base = `${COOKIE}=${answer}; Max-Age=${days * 86_400}; Path=/; SameSite=Lax`;
  const host = location.hostname;
  const shared = host === "nanika.moe" || host.endsWith(".nanika.moe");
  document.cookie = shared ? `${base}; Domain=.nanika.moe; Secure` : base;
}

// A popup in a hidden tab or under a full-screen player would go unseen.
function busy() {
  // iPhone Safari has no fullscreenElement (undefined), so test truthiness, not null.
  return document.hidden || Boolean(document.fullscreenElement);
}

const CSS = `
.nk-dc-backdrop{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(0,0,0,.6);backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px);animation:nk-dc-fade .18s ease-out}
.nk-dc-card{position:relative;width:100%;max-width:380px;box-sizing:border-box;padding:28px 24px 20px;border:1px solid var(--nk-dc-border,rgba(255,255,255,.1));border-radius:16px;background:var(--nk-dc-bg,#111318);color:var(--nk-dc-ink,#f1f3f6);font:inherit;font-size:15px;line-height:1.5;text-align:center;box-shadow:0 24px 64px rgba(0,0,0,.5);animation:nk-dc-rise .22s ease-out}
.nk-dc-logo{display:inline-flex;align-items:center;justify-content:center;width:56px;height:56px;margin-bottom:14px;border-radius:16px;background:#5865f2;color:#fff}
.nk-dc-title{margin:0 0 6px;font-size:20px;font-weight:700;line-height:1.3;color:#fff}
.nk-dc-text{margin:0 0 20px;color:var(--nk-dc-dim,#9aa4b2)}
.nk-dc-actions{display:flex;flex-direction:column;gap:8px}
.nk-dc-join,.nk-dc-later{display:block;box-sizing:border-box;width:100%;padding:11px 16px;border-radius:10px;font:inherit;font-weight:600;text-decoration:none;cursor:pointer}
.nk-dc-join{border:0;background:#5865f2;color:#fff}
.nk-dc-join:hover{background:#4752c4}
.nk-dc-later{border:1px solid var(--nk-dc-border,rgba(255,255,255,.12));background:transparent;color:var(--nk-dc-dim,#9aa4b2)}
.nk-dc-later:hover{border-color:rgba(255,255,255,.24);color:var(--nk-dc-ink,#f1f3f6)}
.nk-dc-close{position:absolute;top:10px;right:10px;display:flex;align-items:center;justify-content:center;width:32px;height:32px;padding:0;border:0;border-radius:8px;background:transparent;color:#6c7788;cursor:pointer}
.nk-dc-close:hover{background:rgba(255,255,255,.06);color:var(--nk-dc-ink,#f1f3f6)}
.nk-dc-card :focus-visible{outline:2px solid #8b95ff;outline-offset:2px}
@keyframes nk-dc-fade{from{opacity:0}}
@keyframes nk-dc-rise{from{opacity:0;transform:translateY(8px) scale(.98)}}
@media (prefers-reduced-motion:reduce){.nk-dc-backdrop,.nk-dc-card{animation:none}}
`;

const LOGO = `<svg width="30" height="30" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="${DISCORD_LOGO_PATH}"/></svg>`;

const CLOSE =
  '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>';

function open() {
  if (document.querySelector(".nk-dc-backdrop")) return;

  const style = document.createElement("style");
  style.textContent = CSS;
  document.head.append(style);

  const backdrop = document.createElement("div");
  backdrop.className = "nk-dc-backdrop";
  backdrop.innerHTML = `
    <div class="nk-dc-card" role="dialog" aria-modal="true" aria-labelledby="nk-dc-title" aria-describedby="nk-dc-text">
      <button type="button" class="nk-dc-close" aria-label="Close">${CLOSE}</button>
      <div class="nk-dc-logo">${LOGO}</div>
      <h2 class="nk-dc-title" id="nk-dc-title">Join us on Discord</h2>
      <p class="nk-dc-text" id="nk-dc-text">Get news about new features, report bugs and tell us what to build next for all the nanika.moe apps.</p>
      <div class="nk-dc-actions">
        <a class="nk-dc-join" href="${DISCORD_INVITE}" target="_blank" rel="noopener noreferrer">Join Discord</a>
        <button type="button" class="nk-dc-later">Maybe later</button>
      </div>
    </div>`;

  const previousFocus = document.activeElement;
  const card = backdrop.querySelector<HTMLElement>(".nk-dc-card")!;
  const join = backdrop.querySelector<HTMLAnchorElement>(".nk-dc-join")!;

  const close = (answer: Answer) => {
    saveAnswer(answer);
    document.removeEventListener("keydown", onKey, true);
    backdrop.remove();
    style.remove();
    if (previousFocus instanceof HTMLElement) previousFocus.focus();
  };

  // Keys go to the popup only, so the page's own shortcuts (player keys, the terminal) stay quiet.
  const onKey = (e: KeyboardEvent) => {
    e.stopPropagation();
    if (e.key === "Escape") {
      close("later");
    } else if (e.key === "Tab") {
      const items = Array.from(card.querySelectorAll<HTMLElement>("a, button"));
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      } else if (!card.contains(document.activeElement)) {
        e.preventDefault();
        first.focus();
      }
    }
  };

  join.addEventListener("click", () => close("joined"));
  backdrop.querySelector(".nk-dc-later")!.addEventListener("click", () => close("later"));
  backdrop.querySelector(".nk-dc-close")!.addEventListener("click", () => close("later"));
  backdrop.addEventListener("click", (e) => {
    if (e.target === backdrop) close("later");
  });
  document.addEventListener("keydown", onKey, true);

  document.body.append(backdrop);
  join.focus({ preventScroll: true });
}

// For the header's Discord link, so the popup does not ask someone who already went.
export function markDiscordJoined() {
  saveAnswer("joined");
}

let asked = false;

// Call when the visitor opens a title, series or episode. Only the first call in a page load counts.
export function askToJoinDiscord() {
  if (asked || typeof window === "undefined" || readAnswer()) return;
  asked = true;
  const tryOpen = () => {
    if (readAnswer()) return;
    if (busy()) {
      window.setTimeout(tryOpen, RECHECK_MS);
      return;
    }
    open();
  };
  window.setTimeout(tryOpen, SHOW_AFTER_MS);
}
