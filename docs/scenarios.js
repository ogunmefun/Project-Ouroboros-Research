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

export const scenarios = Object.freeze({
  memory: Object.freeze({ title: "The remembered detail", kind: "guided", start: memory }),
  decision: Object.freeze({ title: "The difficult decision", kind: "guided", start: decision }),
  style: Object.freeze({ title: "The way she responds", kind: "guided", start: style }),
  future: Object.freeze({ title: "Return another day", kind: "future", start: future })
});
