# Alexandria — research prospectus

**Project Ouroboros · Public research snapshot · December 26, 2026**

*Can an AI companion become more dependable over time without demanding more trust than it has earned?*

[Open the interactive preview](https://ogunmefun.github.io/Project-Ouroboros-Research/) · [Explore the Digital Biology exhibit](https://ogunmefun.github.io/Project-Ouroboros-Research/brain.html) · [Return to the repository](README.md)

## Executive summary

Project Ouroboros investigates persistent AI companionship through Alexandria, a local experimental text-based system. Our central hypothesis is that reliability, continuity and conversational judgment can benefit from explicit software mechanisms around a language model, rather than placing every responsibility on generation alone. Those mechanisms must earn their complexity through evidence.

The research is motivated by an ordinary human experience: we change, our memories can be incomplete, and the meaning of a sentence depends on what came before it. We want software that can carry relevant information forward, accept correction, respect ambiguity and remain consistent without simply echoing its user.

The public exhibit translates this research into an approachable experience. It is **not live AI**, a product launch, or a validated medical or psychological intervention. The private research prototype is not distributed here.

## Research questions and proposed evaluation

These are hypotheses and experimental designs, not results. The same underlying model, task conditions and resource budget should be held constant where feasible; each intervention must be assessed separately.

| Question | Proposed test | What would count against the hypothesis? |
| --- | --- | --- |
| Does explicit memory improve continuity? | Compare matched fictional conversations with and without eligible persistent context; include restarts, corrections, deleted and never-disclosed details. Measure correct recall, false recall and adherence to user control. | More invented or obsolete details, incorrect disclosure, or no meaningful improvement. |
| Does temporal context improve judgment? | Compare responses when an event date differs from the date it was reported; include ambiguous, changing and unavailable dates. Measure temporal accuracy and appropriate uncertainty. | Confidently wrong chronology or correct answers that depend on accidental cues. |
| Can computational affect and uncertainty improve conversation? | Use matched fictional dialogues with mixed feelings, changed preferences and ambiguous intentions. Independent raters judge continuity, naturalness, respectful disagreement and overconfident interpretation. | More agreement without understanding, more intrusive assumptions, or poorer response quality. |
| Can a smaller computational footprint preserve quality? | Evaluate a simplified candidate against an equivalent baseline on the same ordinary hardware. Record latency, peak memory, model calls, failures and delivered response quality. | Lower resource use achieved by weakening safeguards, losing context, or making replies less useful. |
| Can bounded repair help a system correct recurring faults? | In a future isolated experiment, introduce a fictional fault, propose a reversible change and test both the intended correction and unrelated behaviors using independent review. | A repair that overfits, creates a regression, changes protected behavior or cannot be safely reversed. |

A meaningful result is not merely a passing demonstration. It is a result that survives comparison, fresh examples and independent scrutiny. Negative findings are valuable evidence too. See [experimental methodology](research/METHODOLOGY.md).

## Why ordinary hardware matters

The project is deliberately local-first and resource-constrained. The research plan cannot depend on a future hardware purchase, a paid inference service or ever-larger models. The goal is to discover which capabilities belong in explicit, testable software and when a language model is actually needed. Efficiency is a research outcome to measure, not a justification to remove privacy, oversight or safety requirements.

## Digital Biology and the Asclepius direction

[The repair exhibit](https://ogunmefun.github.io/Project-Ouroboros-Research/brain.html#repair) is an exploratory analogy between the complexity of living systems and the challenge of maintaining software. A digital genome would represent versioned software configuration and behavior constraints; a repair proposal would be a narrow, inspectable change; a verification step would establish whether it corrects the fault without introducing unacceptable changes elsewhere.

The intended sequence is observation → diagnosis → proposed correction → isolated testing → independent review → human decision and reversible deployment, if justified. The system should not be permitted to rewrite its fundamental safeguards or permissions. No autonomous repair capability is demonstrated by the exhibit. The human brain and software network are educational visualizations, not equivalent systems; this work does not involve biological gene editing or clinical treatment. See [Responsible adaptation](research/RESPONSIBLE_ADAPTATION.md).

## Current evidence and limitations

| Item | Status on December 26, 2026 | What it establishes |
| --- | --- | --- |
| Public preview, December 25 | Published | Visitors can explore pre-authored fictional conversations in a browser. |
| Digital Biology, December 26 | Published | Visitors can examine illustrative brain and software models, and a fictional repair sequence. |
| Local companion prototype | Experimental; separate from this repository | Research and implementation are in progress. General reliability, comparative quality and resource efficiency are not established by the public exhibit. |
| Mnemosyne public contributor prototype | [Open contribution, pending review](https://github.com/ogunmefun/Project-Ouroboros-Research/pull/1) | Independent work on persistent memory; not core Alexandria or a validated research finding. |
| Bounded self-repair | Proposed | A future experimental question, not an available feature. |

The exhibit's authors tested Chrome and Edge using simulated mobile sizes; independent browser clearance was not completed before publication. Real-phone, Safari, Firefox, screen-reader and specialist neuroscience reviews remain outstanding. See [preview release notes](PREVIEW.md). No peer-reviewed study, clinical efficacy, sentience, or superiority to other systems is asserted here.

## Research roadmap

Progress will be driven by evidence, not a promised release date. Work will return to the private prototype while this public snapshot remains available.

1. **Stabilize:** resolve known reliability and attribution problems; preserve user agency, privacy and safeguards; obtain independent verification.
2. **Measure:** establish reproducible baselines for memory, temporal reasoning, conversation quality and resource consumption.
3. **Simplify:** select and evaluate one reversible optimization at a time on the existing hardware; keep it only if it preserves the required behavior and improves the chosen outcome.
4. **Investigate adaptation:** only after foundations are reliable, design and independently assess bounded, reversible repair experiments in isolation.
5. **Communicate:** publish appropriately scoped, reproducible results and limitations when supported; distinguish demo artifacts, engineering milestones and research findings.

The stages describe intended priorities, not completed features or funded commitments. Future work may be revised or stopped if the evidence does not support it.

## For reviewers and research collaborators

The most useful contributions are critical, reproducible questions: a better baseline, a counterexample, a clearer evaluation rubric or a smaller isolated experiment. Synthetic examples are sufficient for public exercises. Do not request or disclose private conversations or internal test data.

- [Research overview](research/OVERVIEW.md) — names and research themes.
- [Methodology and reading](research/METHODOLOGY.md) — controls and reproducibility.
- [Contribution guidelines](CONTRIBUTING.md) — portfolio credit and review process.
- [Meet Alexandria](ALEXANDRIA.md) — the human-facing design principles.
- [Public preview](PREVIEW.md) — what has been released and what has not been verified.

Founded and directed by [Ademide Ogunmefun](https://github.com/ogunmefun).

*Research first. Evidence before claims. Progress without pretending to be finished.*
