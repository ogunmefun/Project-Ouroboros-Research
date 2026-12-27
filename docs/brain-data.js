// Every sentence, reply and result on the page. All of it is fictional and written in advance.

export const STEPS = ["Receive", "Recall", "Read tentatively", "Compose", "Check", "Stay correctable"];

// lights: the software functions in play at each of the six steps.
export const SCENARIOS = [
  {
    id: "mixed", label: "Mixed feelings", says: "I’m happy it happened, but sad it ended.",
    regions: ["cingulate", "insula", "hippocampus", "striatum", "pfc"],
    human: "Two feelings at once don’t need two switches. Memory, reward, the body and reflection can all be involved together.",
    lights: [["time"], ["time", "memory"], ["memory", "uncertainty"], ["uncertainty", "expression", "judgment"], ["judgment", "safeguards"], ["safeguards", "correction"]],
    notes: ["Two feelings in one sentence. Neither is dropped to make it simpler.", "What “it” was isn’t known. No note says, so none is invented.", "Happy and sad are stated. How strong each one is remains a guess.", "Make room for both, then ask one thing. Don’t rush to cheer anyone up.", "Does it claim to know more than was said? No. It can go.", "“Sad” might be the wrong word for it. The person gets the last say."],
    reply: "Both of those can be true. Which part do you keep going back to?",
    right: ["Yes. The last evening, mostly.", "Then tell me about that evening."],
    wrong: ["I’m not really sad. It’s more like restless.", "Restless, then. I’ll drop “sad”. Is it pulling you toward something next?"],
  },
  {
    id: "uncertainty", label: "Uncertainty", says: "I don’t know what that meant.",
    regions: ["pfc", "cingulate", "insula", "hippocampus"],
    human: "Working out something unclear can draw on memory, attention, the body and careful thought.",
    lights: [["time"], ["time", "memory"], ["memory", "uncertainty"], ["uncertainty", "judgment", "expression"], ["expression", "safeguards"], ["safeguards", "correction"]],
    notes: ["A short sentence with a missing piece: what is “that”?", "Nothing earlier in the conversation explains it.", "A remark? A message? A dream? Several readings stay open.", "Asking helps more than guessing.", "It doesn’t pretend to understand. It can go.", "The question may rest on a wrong idea of what happened."],
    reply: "I may be missing something. What did they say, as near as you remember?",
    right: ["She said “we’ll see”.", "That could mean a few things. How did she say it?"],
    wrong: ["Nobody said anything. I meant a sign at the museum.", "I assumed a person. What did the sign say?"],
  },
  {
    id: "joy", label: "Joy", says: "Something I worked toward finally happened.",
    regions: ["striatum", "pfc", "cingulate", "hippocampus"],
    human: "Good news can involve motivation and reward, and also memory of the effort and what it means to you.",
    lights: [["time"], ["time", "memory"], ["memory", "uncertainty"], ["uncertainty", "expression"], ["expression", "safeguards"], ["safeguards", "correction"]],
    notes: ["“Finally” suggests it took a while.", "If a saved note mentions a goal, it might be this one. It might not.", "Probably good news. Whether it feels like joy hasn’t been said.", "A warm tone fits. So does letting them tell it.", "It doesn’t name a goal it only suspects. It can go.", "Success can feel like many things. Leave room."],
    reply: "That’s wonderful. What did you pull off?",
    right: ["I passed. I actually passed!", "You did it! Who did you tell first?"],
    wrong: ["Honestly, I mostly feel relieved.", "Relief, not fireworks. What do you get to stop worrying about?"],
  },
  {
    id: "grief", label: "Missing someone", says: "I miss someone who is no longer here.",
    regions: ["hippocampus", "insula", "cingulate", "amygdala", "pfc"],
    human: "Missing someone can involve memory, the body and what matters most. There is no single place for grief.",
    lights: [["time"], ["time", "memory"], ["memory", "uncertainty", "safeguards"], ["uncertainty", "expression", "judgment"], ["judgment", "safeguards"], ["safeguards", "correction"]],
    notes: ["Someone is missed. Who, and why they are gone, isn’t said.", "Any note about a loss would be handled with care, not recited.", "“No longer here” may mean a death. It may mean something else.", "A quiet tone. No explanations, no silver lining.", "Is there any sign of danger? Not here. It stays gentle and can go.", "If the reading was wrong, this is the moment it matters most."],
    reply: "I’m sorry. Would you like to tell me about them?",
    right: ["Yes. She was my grandmother.", "I’d like to hear about her. What was she like on an ordinary day?"],
    wrong: ["Oh, he’s alive. He moved to Lisbon.", "Thank you. I’d read that as a death, and I was wrong. Do you two still talk?"],
  },
  {
    id: "anger", label: "Frustration", says: "They took credit for my work.",
    regions: ["amygdala", "insula", "cingulate", "pfc"],
    human: "Feeling wronged can involve what matters to you, how your body reacts and how you decide to respond.",
    lights: [["time"], ["time", "memory"], ["memory", "uncertainty", "judgment"], ["judgment", "expression", "uncertainty"], ["expression", "safeguards"], ["safeguards", "correction"]],
    notes: ["A clear complaint. The feeling itself isn’t named.", "Has this happened before? Nothing says so.", "Anger is likely. It is still a guess.", "Take it seriously, and be honest about hearing one side.", "It doesn’t accuse anyone or fan the flames. It can go.", "Only they know what this feels like."],
    reply: "That sounds frustrating. I only have your side so far. What did they say was theirs?",
    right: ["The whole design. In front of everyone.", "That stings more with an audience. What would putting it right look like to you?"],
    wrong: ["I’m not frustrated. I’m tired of it.", "Tired, then. Has this happened before?"],
  },
  {
    id: "hope", label: "Hope", says: "I think this year could be different.",
    regions: ["striatum", "pfc", "hippocampus", "cingulate"],
    human: "Imagining the future can draw on memory as well as motivation and planning.",
    lights: [["time"], ["time", "memory"], ["memory", "uncertainty"], ["uncertainty", "judgment", "expression"], ["expression", "safeguards"], ["safeguards", "correction"]],
    notes: ["“This year” needs a date to make sense.", "The clock supplies the year. No note says what last year was like.", "It sounds hopeful. “Different” could also be a worry.", "A short, open question. No pep talk.", "It promises nothing about the future. It can go.", "“Different” was never the same as “better”."],
    reply: "What feels different about it?",
    right: ["I’m finally doing it for me.", "That’s a good reason. What’s first?"],
    wrong: ["I meant worse, actually.", "I took that as hope, and it wasn’t. What are you expecting?"],
    // The same sentence after two different remarks. Each version replaces only what the remark changes.
    worlds: {
      hopeful: {
        name: "A new job", before: "I start the new job on Monday.", guess: "It leans hopeful.", open: "A new job can be frightening too.",
        notes: ["The words are the same as ever. The remark before them is what changed.", "A new job came up a moment ago. “This year” probably includes it.", "It leans hopeful. A new job can be frightening too, so that stays open.", "Mention the job, then ask what they hope for.", "It doesn’t promise the job will go well. It can go.", "Hope was only the first reading. The person gets the last say."],
        reply: "A new job is a big change. What are you hoping will be different?",
        right: ["I get to make things again.", "What do you want to make first?"],
        wrong: ["Honestly, I’m dreading it.", "I heard hope, and it’s dread. What worries you most about Monday?"],
      },
      worried: {
        name: "Cuts at work", before: "They’re letting half my team go.", guess: "It leans worried.", open: "Some people would welcome a way out.",
        notes: ["The words are the same as ever. The remark before them is what changed.", "Job cuts came up a moment ago. “This year” probably includes them.", "It leans worried. Some people would welcome a way out, so that stays open.", "Don’t cheer them up. Ask what they expect.", "It doesn’t predict who will stay. It can go.", "Worry was only the first reading. The person gets the last say."],
        reply: "“Different” could mean a lot after news like that. What are you expecting?",
        right: ["That I’ll be next.", "That’s a hard thing to wait on. Do you know when you’ll hear?"],
        wrong: ["No, I’m relieved. I wanted out.", "I took that as worry, and it’s relief. What would you do next?"],
      },
    },
  },
];

// What the network does when a sentence is chosen, and what that picture is. Artwork, not measurement.
export const MOODS = {
  joy: "Pink and gold, spreading outward: our picture of joy. It’s artwork, not a measurement.",
  confusion: "Violet, with dashed paths searching: our picture of not being sure. It’s artwork, not a measurement.",
  hope: "Soft gold, rising from below: our picture of hope. It’s artwork, not a measurement.",
};
export const MOOD_OF = { joy: "joy", uncertainty: "confusion", hope: "hope" };

export const REPAIR = [
  { name: "Normal", status: "Normal operation", more: "Version 1.0", who: "Before anything is wrong", title: "Two identical networks", text: "The left one stays exactly like this, so there is always something to compare with.",
    record: ["Version 1.0", [["State", "In use"], ["Known fault", "None recorded"]]] },
  { name: "Discrepancy", status: "Discrepancy found", more: "Amber dashes mark where to look", who: "Epimetheus observes", title: "The same mistake, three times", text: "One misunderstanding is ordinary conversation, and disagreeing with her is never a fault. The same mistake returning is worth a report.",
    record: ["Fault report", [["Seen", "A guess about feelings, stated as fact"], ["Where", "Three separate fictional conversations"], ["Cause", "Unknown"]]] },
  { name: "Diagnosis", status: "Under investigation", more: "Two explanations, neither proven", who: "Asclepius investigates", title: "A diagnosis has to be able to fail", text: "The report must offer more than one explanation, and say what would prove each one wrong.",
    record: ["Competing explanations", [["A", "Doubt gets lost between Uncertainty and Expression"], ["B", "An old note is mistaken for today’s mood"], ["Rules out A", "The fault appears even when doubt reached the draft"], ["Rules out B", "The fault appears when there are no notes"]]] },
  { name: "Candidate", status: "Repair in progress", more: "Candidate under review. Not released.", who: "Asclepius proposes, people build", title: "One narrow change", text: "The green path is the proposed repair: keep the doubt attached to the guess until the reply is written. Green means being worked on. It doesn’t mean it worked.",
    record: ["Candidate 1.1", [["Change", "A guess must reach the reply still labelled a guess"], ["Not touched", "Commitments, privacy, safety rules, memories"], ["Undo", "Return to version 1.0"]]] },
  { name: "Validation", status: "Being tested independently", more: "The green path is still only a candidate", who: "Someone else tests it", title: "What did the independent test find?", text: "People who didn’t write the fix compare both versions on conversations neither has seen. Choose a result to see where it leads.",
    record: ["Test plan", [["Compare", "Version 1.0 and candidate 1.1, same new cases"], ["Count", "Faults fixed, and faults caused, out of all cases"], ["Agreed first", "What counts as passing"]]] },
  { name: "Decision" },
];

export const OUTCOMES = {
  hold: { button: "Evidence is incomplete", name: "HOLD", status: "On hold", more: "Version 1.0 stays in use", title: "Not enough evidence", text: "Too few cases were tested to tell. Nothing changes until there is an answer.",
    record: ["Result: HOLD", [["In use", "Version 1.0"], ["Candidate 1.1", "Waiting for more evidence"]]], delta: "On hold. The proposed wording is not in use." },
  reject: { button: "It caused a critical new fault", name: "REJECT", status: "Rejected", more: "Back to version 1.0. The green path is gone.", title: "It fixed one thing and broke another", text: "The candidate started hedging about safety as well. That ends it, however well it did elsewhere. The failure stays on record.",
    record: ["Result: REJECT", [["In use", "Version 1.0"], ["Candidate 1.1", "Withdrawn"], ["Reason", "New critical safety fault"]]], delta: "Rejected. The proposed wording was withdrawn." },
  eligible: { button: "It helped, and no critical fault was found", name: "ELIGIBLE FOR HUMAN REVIEW", status: "Eligible for human review", more: "Not approved. Not released.", title: "Now people decide", text: "A good result earns a review and nothing more. Authorised maintainers can still say no.",
    record: ["Result: ELIGIBLE FOR HUMAN REVIEW", [["In use", "Version 1.0"], ["Candidate 1.1", "Waiting for a human decision"]]], delta: "Eligible for human review. The proposed wording is still not in use." },
  declined: { button: "Reviewers decline", name: "DECLINED", status: "Declined by reviewers", more: "Version 1.0 stays in use", title: "People said no", text: "The numbers were good, but reviewers judged the replies less warm. That is their call to make.",
    record: ["Decision: DECLINED", [["In use", "Version 1.0"], ["Candidate 1.1", "Closed"]]], delta: "Declined. The proposed wording is not in use." },
  released: { button: "Reviewers authorise a release", name: "RELEASED", status: "Version 1.1, released by people", more: "No longer green: this is the new normal", title: "A new layer", text: "Maintainers released it and will keep watching. Version 1.0 is kept, so it can be undone.",
    record: ["Decision: RELEASED", [["In use", "Version 1.1"], ["Kept", "Version 1.0, ready to restore"]]], delta: "In this story, people released it. The new wording is in use." },
  rolledback: { button: "Undo the release", name: "ROLLED BACK", status: "Back to version 1.0", more: "The release was undone", title: "Reversible, as promised", text: "Maintainers restored version 1.0. Version 1.1 stays in the record with the reason it was undone.",
    record: ["Decision: ROLLED BACK", [["In use", "Version 1.0"], ["Version 1.1", "Withdrawn"]]], delta: "Undone. The original wording is back in use." },
};
// Which choices each result offers next.
export const NEXT = { hold: [], reject: [], eligible: ["released", "declined"], declined: [], released: ["rolledback"], rolledback: [] };
