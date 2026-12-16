---
layout: post
title: "What Does a Model Learn from a Changing World?"
date: 2026-12-16 00:00:00 -0500
author: "Gaurav R. Ghosal and Aditi Raghunathan"
categories: [research, continual-learning]
excerpt: "Models that see facts change during training learn which facts stay constant, but the order in which they see the history decides what else they learn: chronological order teaches how each fact changes from one time to the next, while shuffled order teaches which facts change together."
---

*This post is based on our paper, [What Does a Model Learn from a Changing World?](https://arxiv.org/abs/2612.10737)*

When people learn that a fact has changed, they have common sense about how the change affects other facts. If a new president takes office, we expect a new cabinet, most likely drawn from the president’s party, but the country’s capital to stay the same. This sense comes from experiencing change in the past, and it controls how we update our other beliefs when facts change in the future. Language models can also observe how facts changed in the past, since their training data includes documents written at different times. Different versions of a fact often sit in separate documents, so a model can only see a change by connecting them. Do language models pick up the same common sense by observing change?

This common sense reflects regularities in how facts change over time, such as *persistence*, where a fact like the capital never changes, and *co-movement*, where facts like the president and their cabinet change together. We call a network’s version of this common sense its *factual world model*: the regularities it respects during future updates. A network whose factual world model captures how facts actually change is easier to keep up to date: it can carry updates over to facts that change together and leave the facts that never change intact.

We study what factual world model a network learns from observing facts change during training. We find that models exposed to change learn persistence, preserving facts that stay constant through later updates. However, the order in which they see these changes decides which other regularities they learn. A model that sees history in chronological order learns how each fact changes from one time to the next, while one that sees the same history in shuffled order learns co-movement.

## A Synthetic Testbed

<figure>
  <img src="{{ '/assets/images/changing-world/testbed.png' | relative_url }}" width="1686" height="688" alt="Diagram across times 1 to 4. Curie, born in: Warsaw at every time, labeled persistence. London and Paris, season: spring, summer, autumn, winter in step with each other, labeled co-movement. Sydney, season: autumn, winter, spring, summer, labeled succession.">
  <figcaption><em>The synthetic world, simplified: a constant fact, two facts that share every season, and one that follows the same order from a different start.</em></figcaption>
</figure>

Studying this in a real language model is hard, because we don’t know which changing facts its training data recorded or in what order the model saw them. We built a synthetic sandbox to test it instead. Each fact is a (subject, relation, answer) tuple like (U.S., capital, Washington DC) and we additionally add a time dimension *t*. We consider three basic regularities in how knowledge changes, inspired by the frame and ramification problems from classic AI ([McCarthy & Hayes, 1969](https://www-formal.stanford.edu/jmc/mcchay69.html)):

- **Persistence:** Some facts never change, like a person’s birthday or the author of a book. A model that has learned that a fact never changes should preserve it during future updates.
- **Succession:** Other facts *tend to* change in a predictable sequence. Career trajectories are an example where a person’s employment will change to increasingly senior positions.
- **Co-Movement:** Often, groups of facts tend to change together. This can occur due to logical implications (e.g., the U.S. Vice President is the President of the Senate) or simply due to relationships. A model that has learned co-movement might *generalize* a fact update on one fact to others that have historically moved with it.

We train transformers on time-varying knowledge graphs that have these regularities. Each fact is presented in its own context and *time-stamped*; otherwise, facts that change over time would be irreducible noise. We additionally study two ways a model might observe changing facts:

- **Shuffled:** Facts from all points in history are randomly shuffled together and seen by the model in a random order. This is how facts would typically be seen during pre-training.
- **Ordered:** Versions of facts are encountered in chronological order. This is how people generally observe change.

As a baseline, we also train a **Snapshot** model only on the facts from the most recent time period, so it never sees a fact change. Since Snapshot knows the same current facts as the other two models and later receives the same knowledge updates, comparing against it isolates the effect of seeing facts change.

## Do Models Learn *Anything* from Seeing Change?

Pretraining on documents from across time gives models the *opportunity* to learn how knowledge changes. However, it is not obvious that they would learn anything from it:

- The training loss only rewards predicting each document on its own, so a model could in principle store a lookup table of the facts at each time without learning any underlying structure.
- Prior works on world modelling largely focus on the learning dynamics when transitions are presented exactly in context. In the fact learning setting, on the other hand, the transitions can only be observed by tracking how facts change across documents.

<figure id="figure-1">
  <img src="{{ '/assets/images/changing-world/fig1-stability-update-speed.png' | relative_url }}" width="1400" height="592" alt="Two bar charts comparing Ordered, Shuffle and Snapshot. (a) Stability, constant facts kept: about 0.96 for Ordered and Shuffle, about 0.68 for Snapshot. (b) Update speed, update steps: 30 for Ordered, 10 for Shuffle, about 110 for Snapshot.">
  <figcaption><strong>Figure 1:</strong> <em>(a) Stability: the share of constant facts kept after an update. (b) Update speed: the steps needed to learn a new time period’s facts. Ordered and Shuffle saw facts from several time periods; Snapshot saw a single one.</em></figcaption>
</figure>

We first find that models learn **persistence** by observing change. A model that has learned that a fact never changes should preserve it through future updates. Models exposed to facts across multiple time periods retain nearly all of their constant facts after an update ([Figure 1 (a)](#figure-1)). Snapshot, our baseline, cannot learn persistence because it never sees a fact change, and it retains significantly fewer. The order in which models see the facts doesn’t seem to matter for this, since Ordered and Shuffle retain constant facts equally well.

Update speed provides further evidence that models learn from observing change. Models exposed to facts across multiple time periods learn an update to the next time period in far fewer steps than Snapshot ([Figure 1 (b)](#figure-1)), and they learn an update with random new answers much more slowly. This suggests that seeing facts change teaches a model what kinds of updates to expect, rather than simply making it generically easier to update.

## Data Order Shapes the Factual World Model

We saw earlier that whether models learn **persistence** seems to depend only on exposure to the history. What about co-movement and succession? Interestingly, we find that how a model sees the history controls how it learns these dynamics.

<figure id="figure-2">
  <img src="{{ '/assets/images/changing-world/fig2-speed-by-target-coupling.png' | relative_url }}" width="1390" height="625" alt="(a) Bar chart of update steps for next-year and year-after targets: Ordered 30 versus 90, Shuffle 10 versus 10, Snapshot about 110 for both. (b) Line chart of untrained facts moved against the fraction of changing facts updated, from 0 to 0.75: Shuffle rises to about 0.8, Ordered to about 0.4 and Snapshot to about 0.2, against a chance level near 0.1.">
  <figcaption><strong>Figure 2:</strong> <em>(a) Update speed by target: steps to learn next year’s facts versus the year after’s. Ordered slows from 30 to 90 steps when the update skips a year; Shuffle does not. (b) Update coupling: Shuffle carries an update to far more untrained facts.</em></figcaption>
</figure>

In [Figure 2 (a)](#figure-2), we see that a model presented with facts changing in chronological order preferentially learns the update to the next time period quickly, but slows down if we try to skip a year. Interestingly, a model that sees facts shuffled together learns both time-period facts equally quickly.

Co-movement, on the other hand, displays a different trend. A model that sees time periods shuffled together learns to *generalize edits* across facts that have historically moved together significantly more than a model that sees one time period at a time ([Figure 2 (b)](#figure-2)).

<figure id="figure-3">
  <picture>
    <source srcset="{{ '/assets/images/changing-world/fig3-ordered-vs-shuffled.webp' | relative_url }}" media="(prefers-reduced-motion: reduce)">
    <img src="{{ '/assets/images/changing-world/fig3-ordered-vs-shuffled-animated.webp' | relative_url }}" width="1280" height="609" alt="Animation in three steps. Data presentation: documents from times t1, t2 and t3 arrive in chronological order for Ordered and interleaved for Shuffled. Learned representations: Ordered learns three separate fact trajectories, while Shuffled groups the two that moved together. After an update: an edit to one fact moves only that fact under Ordered, and both grouped facts under Shuffled.">
  </picture>
  <figcaption><strong>Figure 3:</strong> <em>The same facts presented in order or shuffled: what each model learns, and what moves after an update.</em></figcaption>
</figure>

Our results therefore suggest that models learn different implementations of the factual world model, depending on how the same facts are presented! Conceptually:

- **Ordered** training sees each fact as *independently* following a path through a set of sequenced steps.
- **Shuffled** training stores facts that historically moved together as a group.

Both represent different ways of organizing the same history: an ordered model expects each fact to advance one step at a time, while a shuffled model expects facts that have moved together to keep moving together.

## Two Ways to Store Changing Facts

We just discovered that models can learn different factual world models, from the same facts, depending on the order in which they observe the changing facts. Next we examine what changes internally in the model to produce these differences.

<figure id="figure-4">
  <img src="{{ '/assets/images/changing-world/fig4-ring-and-coupling.png' | relative_url }}" width="1667" height="493" alt="Four panels. Readout ring: (a) the Ordered model's answer embeddings form a clean ring ordered by position, NN Adj 1.00; (b) the Shuffle model's collapse into a tangled shape, NN Adj 0.18. Update coupling, cosine similarity matrices of fact query representations: (c) Ordered is faint and unstructured, in 0.03 and out 0.01; (d) Shuffle shows strong blocks along the diagonal, in 0.13 and out 0.02.">
  <figcaption><strong>Figure 4:</strong> <em>Readout ring (a, b): answer embeddings for Ordered and Shuffle models, colored by ring position. Update coupling (c, d): absolute cosine similarity between fact query representations.</em></figcaption>
</figure>

Interestingly, we find that models with different factual world models store facts in two different ways. In [Figure 4 (c, d)](#figure-4), we plot the cosine similarity matrix of the fact query representations (the activations before the model outputs its response).

- **Shuffle** learns strongly entangled representations of facts that tended to move together historically, as evidenced by the blocks of high cosine similarity.
- **Ordered** models store facts relatively independently, with a weaker similarity structure. However, the answer embeddings encode the chronological progression of answers.

This matters for editing, since how facts are stored is often blamed for why edits fail, and is usually treated as fixed by the facts themselves. Here, the same facts are stored differently depending only on the order in which the model saw them.

## How Order Shapes the Factual World Model

Ordered and Shuffle see exactly the same evidence of change, yet they learn different structure from it. To better understand this, we look at how each model’s fact representations form during training. We present the following intuition of how each method learns.

<figure id="figure-5">
  <div style="display: flex; flex-wrap: wrap; justify-content: center; align-items: flex-end; gap: 12px 16px;">
    <div style="display: flex; flex-direction: column; align-items: center; max-width: 100%;">
      <img src="{{ '/assets/images/changing-world/fig5a-representation-rank.png' | relative_url }}" width="504" height="560" alt="Line chart of representation rank, measured as participation ratio, against fraction of training. Both models start near 5. Shuffle rises quickly to about 11 and levels off, ending near 15; Ordered keeps rising, ending near 24." style="width: 233px; margin: 0 auto 4px;">
      <span style="font-size: 14px; color: #666;">(a)</span>
    </div>
    <div style="display: flex; flex-direction: column; align-items: center; max-width: 100%;">
      <img src="{{ '/assets/images/changing-world/fig5b-update-rank.jpg' | relative_url }}" width="1211" height="864" alt="Line chart of update rank, measured as participation ratio, against shifting accuracy. Ordered stays between about 48 and 68; Shuffle stays lower, mostly between about 20 and 47." style="width: 359px; margin: 0 auto 4px;">
      <span style="font-size: 14px; color: #666;">(b)</span>
    </div>
  </div>
  <figcaption><strong>Figure 5:</strong> <em>(a) Representation rank (participation ratio) of the key representation over training. (b) Update rank (participation ratio) against shifting accuracy, which tracks how well the changing facts have been memorized.</em></figcaption>
</figure>

**Shuffle Learns from Interference:** When different versions of shifting facts are mixed together during training, their updates initially conflict with each other. This initially delays memorization of individual time-period answers. On the other hand, co-moving facts exhibit *coherent gradients* across time which reinforce each other and contribute to learning shared features capturing co-movement classes.

Consistent with this, we observe that Shuffle learns in a lower-rank regime than Ordered ([Figure 5 (a)](#figure-5)), suggesting it maintains less individualized representations throughout training. Its gradient updates tell the same story: early on, while the shifting facts are still unlearned, the rank of Shuffle’s updates drops, and it stays below Ordered’s throughout ([Figure 5 (b)](#figure-5)).

<figure id="figure-6">
  <img src="{{ '/assets/images/changing-world/fig6-phase-length.png' | relative_url }}" width="721" height="541" alt="Chart of representation rank against training steps per time period (phase length), from 1200 down to 1. Rank falls from about 27 at 1200 to about 13 at 240, and a point near 10 at 1 sits just below a dashed Shuffle line near 11." style="width: 100%; max-width: 320px;">
  <figcaption><strong>Figure 6:</strong> <em>Representation rank against the number of training steps per time period (phase length). The dashed line marks Shuffle.</em></figcaption>
</figure>

To test whether interference drives this, we vary how often the model switches between time periods. Each time period still gets 1,200 training steps, but we split them into shorter phases and cycle through the time periods. With shorter phases, the model switches between versions of each fact more often, so their updates conflict more before any one version is memorized. As the phases get shorter, representation rank falls toward Shuffle’s ([Figure 6](#figure-6)).

<figure id="figure-7">
  <div style="display: flex; flex-wrap: wrap; justify-content: center; align-items: flex-end; gap: 12px 16px;">
    <div style="display: flex; flex-direction: column; align-items: center; max-width: 100%;">
      <img src="{{ '/assets/images/changing-world/fig7a-nn-adjacency.png' | relative_url }}" width="538" height="586" alt="Step-like line chart of readout-ring nearest-neighbor adjacency for Ordered against fraction of training. It starts near chance, about 0.2, jumps up at each of four dashed transition lines, and ends near 0.97." style="width: 270px; margin: 0 auto 4px;">
      <span style="font-size: 14px; color: #666;">(a)</span>
    </div>
    <div style="display: flex; flex-direction: column; align-items: center; max-width: 100%;">
      <img src="{{ '/assets/images/changing-world/fig7b-entanglement.png' | relative_url }}" width="1022" height="1084" alt="Line chart of entanglement between constant and shifting facts over training. All three models start near 0.6. The baseline drops to about 0.27, then rises to about 0.46; Ordered falls to about 0.26 and declines to about 0.16; Shuffle falls to about 0.2 and ends near 0.21." style="width: 274px; margin: 0 auto 4px;">
      <span style="font-size: 14px; color: #666;">(b)</span>
    </div>
  </div>
  <figcaption><strong>Figure 7:</strong> <em>(a) Readout-ring nearest-neighbor adjacency of Ordered’s answer embeddings over training. Dashed red lines mark the transitions to the next time period, and the dotted line marks chance. (b) Entanglement between constant and shifting facts over training, for Ordered, Shuffle and a baseline.</em></figcaption>
</figure>

**Ordered Learns from Transitions:** Ordered never sees two versions of a fact at once, so within each time period it can memorize answers without conflict. The conflict arrives only at transitions, when history moves on and the changing facts must be rewritten. Each rewrite moves a fact one step forward, so across many transitions the model learns the order in which answers come, while constant facts, which never need rewriting, separate from the changing ones.

We find that this structure forms at the transitions. Each time training moves on, Ordered’s answer embeddings snap into tighter chronological order ([Figure 7 (a)](#figure-7)), until they line up like beads on a ring ([Figure 4 (a)](#figure-4)). Its constant and changing facts also keep pulling apart as it observes more transitions, after an early drop that every model shares ([Figure 7 (b)](#figure-7)).

- **Shuffle** sees every version of a fact at once: conflicting updates interfere while co-moving facts reinforce each other, so it learns features that group them.
- **Ordered** sees one version at a time: each transition rewrites the changing facts one step forward, so it learns the order answers come in and keeps constant facts apart.

## Practical Implications

Our results come from a simplified setting, but we hypothesize that they have the following practical implications:

- **The Value of Historical Data:** Documents with outdated facts can look like a nuisance, since they make a model’s knowledge lag behind its training cutoff ([Cheng et al., 2024](https://arxiv.org/abs/2403.12958)). However, our results show that they can be valuable, since they teach a model how knowledge changes. This suggests that dropping old crawls, or deduplicating across them, to keep knowledge fresh has a cost, and that it may be worth intentionally including historical versions of facts.
- **Controlling How Facts Are Stored:** Our results suggest that the order in which facts are presented changes how a model stores them, including whether facts that changed together are stored together. This shared storage lets an update to one carry over to the others, which is useful when we expect them to continue changing together, as with a president and their cabinet. But some facts may have changed together in the past purely by coincidence. Data ordering could give us some control over which facts are affected when we update a model. This complements architectural approaches that isolate updates, such as a separate memory for edits ([Wang et al., 2024](https://arxiv.org/abs/2405.14768)) or sparsely updated memory layers ([Lin et al., 2025](https://arxiv.org/abs/2510.15103)), but operates at the level of training data.

## Future Directions

Beyond updating models, learning the dynamics of how facts change is relevant for predicting the future. World models learned in context already support this: in prior work, each trajectory, such as an Othello game ([Li et al., 2023](https://arxiv.org/abs/2210.13382)) or a taxi ride ([Vafa et al., 2024](https://arxiv.org/abs/2406.03689)), appears in a single context, so the learned world model can be rolled out by predicting what comes next. In language model pretraining, however, historical versions of facts often appear in separate documents and are presented in different contexts, as in our setting. Our results suggest that models can recover dynamics across contexts, but these dynamics appear to live *in update space*: they change how the model responds to gradient updates, and it is unclear whether the model can use them to predict how facts will change. An open question is whether a model can turn what it learns across contexts into predictions, which would let it forecast from evidence scattered across documents rather than relying on training data that lays the dynamics out in a single context.
