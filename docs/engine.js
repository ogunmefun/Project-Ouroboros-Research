import { scenarios } from "./scenarios.js";

function frozenList(items) {
  return Object.freeze(items.map(item => Object.freeze(item)));
}

// Only the presentation fields are public. Each branch owns its continuations.
class State {
  #options;

  constructor(scenarioId, step, history = []) {
    const { title, kind } = scenarios[scenarioId];
    this.scenarioId = scenarioId;
    this.title = title;
    this.kind = kind;
    this.messages = frozenList([...history, { speaker: "alex", text: step.text }]);
    this.#options = step.options;
    this.choices = frozenList(step.options.map(({ id, label }) => ({ id, label })));
    this.done = this.choices.length === 0;
    Object.freeze(this);
  }

  static advance(state, choiceId) {
    const option = state.#options.find(item => item.id === choiceId);
    if (!option) throw new RangeError("Choose one of the available options.");
    const visitor = { speaker: "visitor", text: option.label };
    return new State(state.scenarioId, option.next(), [...state.messages, visitor]);
  }
}

export function startScenario(id) {
  if (typeof id !== "string" || !Object.hasOwn(scenarios, id)) {
    throw new RangeError("Unknown scenario.");
  }
  return new State(id, scenarios[id].start());
}

export function choose(state, choiceId) {
  return State.advance(state, choiceId);
}
