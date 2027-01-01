// Original fictional dialogue. No text or answers are collected from visitors.
const step = (text, ...options) => ({ text, options });
const option = (id, label, next) => ({ id, label, next });

function memory() {
  return step("What would you like me to remember for this conversation?",
    option("remember", "My assessment is on Friday.", () =>
      savedDate("Friday")));
}

function savedDate(day) {
  if (!day) {
    return step("I’ve cleared the date from this exercise. The earlier messages are still visible.",
      option("check", "When’s my assessment?", () => recall(day)));
  }
  const confirmation = day === "Friday" ? "Friday. I’ll keep that in mind while we’re here."
    : "Thanks for the update. Monday replaces Friday.";
  return step(confirmation, option("recall", "When’s my assessment?", () => recall(day)));
}

function recall(day) {
  if (!day) return step("I don’t have a date saved for your assessment.");
  const edits = [];
  if (day === "Friday") {
    edits.push(option("correct", "It’s moved to Monday.", () => savedDate("Monday")));
  }
  return step("It’s on " + day + ".", ...edits,
    option("forget", "Forget the assessment date.", () => savedDate(null)));
}

const priorities = [
  {
    id: "growth", label: "The chance to grow.",
    view: "I’d lean toward going if the work will stretch you. A new city alone won’t do that.",
    question: "Who would teach you on the job?"
  },
  {
    id: "money", label: "A reliable income.",
    view: "I’d hold off until you’ve compared take-home pay with rent and moving costs.",
    question: "Would there still be room for an unexpected bill?"
  },
  {
    id: "family", label: "Being near family.",
    view: "I’d ask about working closer to home before accepting. A visit now and then might not give you what you want.",
    question: "How often do you want to be there?"
  }
];

function decision() {
  return step("Your friend has a job offer far from home. Before we weigh it up, what matters most to them?",
    ...priorities.map(p => option(p.id, p.label, () => weigh(p))));
}

function weigh(first) {
  const alternatives = priorities.filter(p => p !== first).map(p =>
    option(p.id, "Actually, " + p.label.toLowerCase(), () =>
      step("That changes my advice. “" + p.view + " " + p.question + "”")));
  return step("Here’s what I’d say to them. “" + first.view + " " + first.question + "”",
    option("stay", "That’s still the priority.", () =>
      step("Then I’d start with that question. Your friend can ask for time to get an answer before committing.")),
    ...alternatives);
}

function style() {
  const judgment = "One rejection doesn’t tell you whether the work was good.";
  return step("Your story didn’t make the shortlist. How would you like me to respond?",
    option("direct", "Be direct.", () => reply(true)),
    option("talk", "Talk it through.", () => reply(false)));

  function reply(direct) {
    return step(direct
      ? judgment + " Get a second reader before rewriting. Does it sting?"
      : "You put a story out into the world and got a single answer back. That can sting. " +
        judgment + " I’d ask someone else to read it before changing a line. Is disappointment part of it?",
      option("correct", "That isn’t how I feel. I’m relieved.", () =>
        step(direct ? "Relieved, then. Leave the draft alone for now."
          : "Relief makes sense too. Thanks for telling me. There’s no rush to revise the story.")),
      option("feedback", "Yes. What should I ask a reader?", () =>
        step(direct ? "Ask where their attention drifted. Start there."
          : "I’d try one small question. “Where did your attention drift?” A specific answer gives you something you can use.")));
  }
}

function future() {
  return step("Imagine you’ve asked me to remember a goal for next month’s visit. You want to play guitar at an open mic.",
    option("return", "Return another day", () =>
      step("A month has passed. You asked me to remember the open mic. Is that still the plan?",
        option("continue", "Still pursuing it", () =>
          step("How about playing the song for one friend this week? It’s a smaller audience to start with.")),
        option("change", "My plans changed", () =>
          step("Let’s set the open mic aside. You can keep playing just for yourself, or leave the guitar in its case for a while.")))));
}

// Offered only while newyear.js is running.
function newyear() {
  return step("Happy New Year. The circle’s closed and the next one is wide open. What shall we do first?",
    option("toast", "Make a toast.", () =>
      step("To everything that went wrong and taught you something. And to the one thing that went right for no reason at all. Your turn.",
        option("stayed", "To the people who stayed.", () =>
          step("To them. Now go and tell one of them, while you mean it.")),
        option("made", "To making it through.", () =>
          step("That counts. Some years you win, and some years you get to the end. Both deserve the glass.")))),
    option("resolution", "Help me with a resolution.", () =>
      step("Happily. Big and shiny, or small enough to keep?",
        option("big", "Big and shiny.", () =>
          step("I like the ambition. I don’t like its chances in February. Which part of it could you still do on a bad Tuesday?",
            option("ten", "Ten minutes a day.", () =>
              step("Then that’s the resolution. Ten minutes, bad Tuesdays included. Miss one, and you start again on Wednesday.")))),
        option("small", "Small enough to keep.", () =>
          step("Good. Pick something you could manage on a bad Tuesday, then don’t improve it until March.")))),
    option("watch", "Just watch the fireworks with me.", () =>
      step("Gladly. I’ll keep quiet for the good ones.",
        option("good", "That was a good one.", () =>
          step("That was a very good one. Happy New Year.")))));
}

export const scenarios = Object.freeze({
  newyear: Object.freeze({ title: "Midnight by the pond", kind: "guided", start: newyear }),
  memory: Object.freeze({ title: "The remembered detail", kind: "guided", start: memory }),
  decision: Object.freeze({ title: "The difficult decision", kind: "guided", start: decision }),
  style: Object.freeze({ title: "The way she responds", kind: "guided", start: style }),
  future: Object.freeze({ title: "Return another day", kind: "future", start: future })
});
