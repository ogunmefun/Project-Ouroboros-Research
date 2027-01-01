// Presentation only. engine.js owns every reply and every choice.
import { startScenario, choose } from "./engine.js";

const $ = id => document.getElementById(id);
const root = document.documentElement;

const LABEL = { guided: "Guided demonstration", future: "Future concept — illustrative" };
const SCRIPT = {
  guided: "A fictional conversation. Both sides were written in advance, and your choices decide which lines come next. No AI is running.",
  future: "A picture of something that doesn’t exist yet, told as fiction. No month passes, and nothing is kept after you leave."
};
const DETAILS = {
  memory: { light: "dawn", next: "decision", real: "The research prototype can keep a note when asked, then list, correct or remove it. Removing a note doesn’t yet erase the chat it came from." },
  decision: { light: "noon", next: "style", real: "Weighing options and saying what’s unknown is built and being tested offline. It isn’t part of any release." },
  style: { light: "dusk", next: "future", real: "Changing tone on request is built and being tested offline. Guesses about feelings are meant to give way when you correct them." },
  newyear: { light: "newyear", next: "memory", real: "The prototype can be given the date by a trusted clock. She doesn’t celebrate, or do anything on her own, between conversations." },
  future: { light: "night", next: "memory", real: "Picking up a goal after weeks away isn’t available today. It’s a direction for research, with no date attached." }
};
const NAMES = { alex: "Alexandria", visitor: "You" };

// The space the header takes while scrolling. styles.css sets it; a header with several rows takes none.
const headerHeight = () => parseFloat(getComputedStyle(root).getPropertyValue("--top"));
const topBar = document.querySelector(".top"), chatBar = document.querySelector(".chat-head");
const bars = new ResizeObserver(() => {
  root.classList.toggle("tall-top", topBar.offsetHeight > 72);
  root.classList.toggle("tall-chat", chatBar.offsetHeight > innerHeight * .4);
});
bars.observe(topBar); bars.observe(chatBar);

let state = null;
let nearPond = false;

const el = (tag, text, className) => {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
};
const button = (label, onClick, className) => {
  const node = el("button", label, className);
  node.type = "button";
  node.addEventListener("click", onClick);
  return node;
};
const setLight = () => { root.dataset.light = state && nearPond ? DETAILS[state.scenarioId].light : root.dataset.newyear ? "newyear" : "dawn"; };
addEventListener("newyear", setLight); // newyear.js says when the celebration starts and ends

function addMessage({ speaker, text }) {
  const item = el("li", "", speaker);
  item.append(el("b", NAMES[speaker]), el("p", text));
  $("log").append(item);
  return item;
}

function showChoices() {
  const list = $("choice-list");
  if (state.done) {
    const { next } = DETAILS[state.scenarioId];
    $("choices-label").textContent = "That’s the end of this conversation.";
    list.replaceChildren(
      button("Try the next one", () => open(next), "main"),
      button("Start again", restart),
      button("Back to all four", leave));
    return;
  }
  $("choices-label").textContent = "Choose what to say";
  list.replaceChildren(...state.choices.map(({ id, label }) => button(label, () => say(id))));
}

function say(id) {
  const seen = state.messages.length;
  state = choose(state, id);
  const added = state.messages.slice(seen).map(addMessage);
  showChoices();
  $("choices").focus({ preventScroll: true });
  // Bring the new lines and the next choices into view together where they fit.
  const top = added[0].getBoundingClientRect().top;
  const bottom = $("choices").getBoundingClientRect().bottom;
  const header = headerHeight() + (root.classList.contains("tall-chat") ? 0 : chatBar.offsetHeight) + 12;
  const move = Math.min(bottom - innerHeight + 16, top - header);
  if (move > 0) scrollBy({ top: move });
}

function open(id) {
  state = startScenario(id);
  $("talk-kind").textContent = LABEL[state.kind];
  $("talk-kind").classList.toggle("future", state.kind === "future");
  $("talk-title").textContent = state.title;
  $("about-script").textContent = SCRIPT[state.kind];
  $("about-real").textContent = DETAILS[id].real;
  $("log").replaceChildren();
  state.messages.forEach(addMessage);
  showChoices();
  $("picker").hidden = true;
  $("talk").hidden = false;
  nearPond = true;
  setLight();
  $("talk-title").focus({ preventScroll: true });
  $("experience").scrollIntoView();
}

const restart = () => open(state.scenarioId);

function leave() {
  const { scenarioId } = state;
  state = null;
  $("log").replaceChildren();
  $("choice-list").replaceChildren();
  $("talk").hidden = true;
  $("picker").hidden = false;
  setLight();
  const card = document.querySelector(`#picker [data-scenario="${scenarioId}"]`);
  if (!card) { // the New Year conversation begins at the top of the page
    scrollTo({ top: 0 });
    (document.querySelector(root.dataset.newyear ? ".hero [data-scenario]" : ".hero .not-ny a")).focus({ preventScroll: true });
    return;
  }
  card.focus({ preventScroll: true });
  // Show the section from its top, or further down if the card in focus would be out of view.
  const header = headerHeight(), gap = 16, box = card.getBoundingClientRect();
  const reveal = Math.min(box.bottom + gap - innerHeight, box.top - header - gap);
  scrollBy({ top: Math.max($("experience").getBoundingClientRect().top - header, reveal) });
}

for (const opener of document.querySelectorAll("button[data-scenario]")) {
  opener.addEventListener("click", () => open(opener.dataset.scenario));
}
$("restart").addEventListener("click", restart);
$("leave").addEventListener("click", leave);

// The pond takes the conversation's light only while the conversation is on screen.
new IntersectionObserver(([entry]) => { nearPond = entry.isIntersecting; setLight(); },
  { rootMargin: "-45% 0px -45% 0px" }).observe($("experience"));

const toggle = (id, className) => $(id).addEventListener("click", () => {
  $(id).setAttribute("aria-pressed", String(root.classList.toggle(className)));
});
toggle("motion", "still");
toggle("hide-serpent", "no-serpent");
$("scene-tools").hidden = false;
$("motion").hidden = matchMedia("(prefers-reduced-motion: reduce)").matches;
