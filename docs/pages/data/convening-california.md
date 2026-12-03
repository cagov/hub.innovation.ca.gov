---
title: Convening California - Building discussion groups that mirror the state
parentid: Data
description: ODI used classical algorithms and AI classification to convene a group of Californians that mirrored the state population.
headerlabel: Papers
headericon: paper
---

<div class="author-header-block">
Tyler Haas<sup>1</sup>, Carl Hollingsworth<sup>2</sup>, Summer Mothwood<sup>1</sup>

<sup>1</sup> California Office of Data and Innovation
<sup>2</sup> Analytica Consulting
</div>

<p class="text-lead">How ODI used classical algorithms and AI classification to convene a group of Californians that mirrored the state population.</p>

## What is Engaged California?
Engaged California is a new state program managed by the Office of Data and Innovation (ODI). It is the first program of its kind in the nation. It lets Californians tell their government what matters to them across a series of topics. They can connect with other people through respectful discussions. The goal is better policy.

In spring 2026 we ran our third engagement, focused on the [impact of AI on work](https://engaged.ca.gov/ai-impact/report/). This is a topic that touches every resident of California and it was important that our discussions reflected that diversity of opinions and experiences. This paper details how we assembled discussion groups that reflect our state from a pool of self-selected survey respondents using a fair and transparent process.

## Phase 1: An open survey

The engagement had 2 phases. Phase 1 was an open online survey. We asked 3 open-ended questions:

* How has AI impacted your job and workplace, if at all?
* How do you expect AI to impact the economy?
* What do you think the government should do about these impacts?

We also asked about age, gender, race and ethnicity, field of work, county of residence, role at work, and whether the respondent would be interested in a live discussion with other Californians. Some of these answers would help us balance the discussions across 5 demographic categories. The written responses would give us a sixth, non-demographic category: people's views on AI.

We received 2,702 published responses, and 2,194 of those people said they would be interested in participating in a live discussion about this topic with fellow Californians. This was our Phase 2.

## Phase 2: A series of live discussions

The next phase of our engagement was a series of moderated live discussions over Zoom. Our goal was at least 100 participants. Each discussion would be 2 hours long, with no more than 15 people (ideally 5-10), so that every person had a good chance of being heard and there was enough room for debate and discussion. We wanted the participants to roughly represent the population of California across 5 demographic dimensions:

* Age
* Gender
* Race and ethnicity
* Geographical region
* Field of work

The challenge was that open surveys can attract a very different mix of respondents than the population as a whole. Ours was no exception. Some demographic groups were close to their share of California's population, while others were far off.

## Fostering good discussion by mixing group sentiment

It was important to us that discussion groups contain a range of opinions on AI. The conversations were meant to foster lively discussion and deliberation, and we didn't want any one viewpoint to dominate. That meant adding a sixth sortition category on top of the five self-reported demographic factors: sentiment toward AI.

Respondents in Phase 1 shared their thoughts and experiences with AI, but we didn’t want to force them to self-rate their sentiment towards AI on a scale. Rather, we wanted the opinions they shared with us to speak for themselves.

So we built a label from those answers. We want to be precise about how, because this is the only place where AI touched the selection process. We used AI to give each respondent an “AI sentiment” label, based on their Phase 1 responses, and using a process that relied on human guidance to set the criteria and human review of the output. Here’s how we did it.

### What we labeled

We classified each respondent's position on AI as a technology, not the emotional tone of their writing. Someone can write furiously in favor of AI or serenely against it. The 3 labels:

* Positive: Sees AI as more beneficial than harmful; supports its development or adoption; may favor light regulation or public investment.
* Negative: Sees AI as more harmful than beneficial; opposes its development or adoption; may favor strong regulation or restriction.
* Mixed: Ambivalent, uncertain, or expressing both positive and negative sentiments. This included people whose support was conditional on government oversight.

Our goal for this category was to ensure that people with mixed or diverging views were represented across sessions. We achieved a roughly even split between the 3 sentiment categories among our final discussion participants.

### How we labeled

We used a large language model (LLM), running inside our secure data environment, with a 4-pass process designed so that human judgment set the standard and the model applied it consistently.

First, we had the LLM attempt to label a subset of responses using a rubric that we wrote. Next, we had our staff review these labels and either confirm or correct them. We then had the LLM re-label the responses again, but this time with the mis-classified responses and human corrected labels to tune its judgement. Finally, we took a subset of the final labels and asked humans to review them for accuracy.

### What the label was for, and what it was not

The label was one of 6 inputs we used to select people for the discussions. It was never the only factor that decided if a respondent would be invited. It only helped us include a spread of views. We also did not use it as a finding. A 3-way label is far too coarse to describe how 2,700 people feel about AI. For that, we read what they wrote.

So the question was: given 2,170 interested people, 6 categories to balance, and 100 seats, who gets invited and how do we decide it fairly?

## How we didn’t do it

It is worth being explicit about some obvious options and why we rejected them.

### First come, first served

This is how many California state park reservations work, and it is a perfectly reasonable way to allocate campsites. It rewards people with flexible schedules, fast internet, and the habit of checking email. Our 100 would have looked like the first 100 people to notice the invitation, and the group would have been at least as skewed as the survey pool.

### A simple random draw

More fair, in that every interested person has the same chance to be selected. But a random draw reproduces the pool it draws from. In our survey pool, 53% identified as White only and 12% as Hispanic or Latino only. A random group of 100 would likely have reflected those proportions. Random is not the same as representative.

### Hand-picking a representative group

We could have had a staff member assemble 100 people who match the census. This leads to more equitable representation, but it puts the entire outcome in one person's hands which could introduce bias, offers no transparency, and gives most of the pool no chance of being selected. It is also exactly the kind of process that invites the question “why them?”

Each option sacrifices either representation or fairness to individuals. We wanted both.

## How we did it: stratified sortition

Sortition is selection by lottery. [Stratified sortition](https://sortitionfoundation.github.io/sortition-algorithms/animated-intro.html) is a lottery with quotas: you set targets for how many people from each group you want, and then draw randomly in a way that hits them. It’s a process used in many countries to [select citizen assemblies](https://www.scientificamerican.com/article/citizens-assemblies-are-upgrading-democracy-fair-algorithms-are-part-of-the-program/). It addresses both of our goals: the quotas help you draw a pool that is more representative of the target population; the randomness of the draw brings in fairness since each person has a chance to be selected. The [research](https://www.nature.com/articles/s41586-021-03788-6) and tools to support this process are well established so we didn’t need to reinvent the wheel.

### Step 1: Set the targets

For each category, we set a target share of the final group. 

* Age, gender, race and ethnicity, and region goals were set to match California population estimates, based on American Community Survey and California Department of Finance estimates. 
* Field of work used California Employment Development Department industry employment statistics. 
* For sentiment, rather than matching a population estimate, we used the 25/25/50 split described above to encourage a mix of viewpoints. 
* Every region got a guaranteed floor of 6 seats to ensure voices from every part of the state were heard.

### Step 2: Handle the people who skipped questions

In Phase 1, some of the demographic questions were optional, and each had an “I don't want to say” option. We did not want to penalize anyone for declining to answer. So we treated “non-response” as its own group within each category and scaled the other targets down by the share of candidates who had not answered. If 10% of all candidates left age blank, every age target shrank by 10%, and the remaining 10% of seats were open to people who had skipped it.

### Step 3: Run the lottery with maximin

We used the [Sortition Foundation’s](https://www.sortitionfoundation.org/) open-source sortition-algorithms Python library. We chose it because our deliberative democracy partners through the [Carnegie Endowment for International Peace](https://carnegieendowment.org/programs/carnegie-california) recommended it, it is peer reviewed, and both the code and the documentation are public.

The algorithm we used is called maximin. Rather than drawing people one at a time, it randomly draws many possible panels of 100 people, each of which collectively matches our targets. It then assigns each panel a weight, and picks the final invitee list by randomly choosing one panel according to those weights. The weights are set with a single goal: maximize the selection odds of the person who would otherwise be least likely to be invited.

This gives us both things we wanted. Every panel in the pool matches the targets, so whichever one is chosen, the group reflects California. And because the weights favor panels that include people who would otherwise be unlucky, no one is quietly shut out for belonging to a group with more candidates than seats. The selection code outputs  each candidate's final probability of selection, which allows us to confirm that each participant had a chance of being selected.

<div class="figure-1">
  <div class="illustration">
    <img src="/papers/haas-engaged-1/cc-fig-1.png" alt="From a skewed pool to a representative group. We identify a population target for 3 groups: 30% for Group A, 40% for Group B, and 30% for Group C. We then look at who opted-in to the discussions. A is overrepresented at 65%, B underrepresented at 25%, and C underrepresented at 10%. We run a lottery within each group for a specific number of seats: 6 for A, 8 for B, and 6 for C. This gives us 30%, 40%, and 30% proportions we wanted for the groups." />
  </div>
  <div class="caption figure-1">
    <b>Figure 1.</b> Illustrative example of how stratified sortition selects a group that more closely matches population targets, even when the volunteer pool is skewed.
  </div>
</div>

## When real life gets in the way: re-sortition

Using an algorithm to create a perfectly balanced invite list sounds great, but real life makes things complicated. People are busy and we had a limited amount of days and times available to hold the discussions.

The sortition algorithm selects one panel from one pool in a single pass. It has no concept of an invitation that goes unanswered, or a candidate who can only make it on certain days. So we had to devise a process to run it in multiple passes, on a changing pool, adjusting our targets each time.

Instead of asking for a representative group of 100, each round we asked for a batch of invitations that would bring our pool of registrants closest to our targets. We call this re-sortition.

Each round we:

1. Counted registrants so far, by group.
2. Measured the gap. For each group, we multiplied its target percentage by the total number of registrants. That gave the count the group should have had. We then subtracted the group's actual count from that target count to find the gap. A positive gap meant that the group was behind target; a negative gap meant it was ahead.
3. Set this round’s targets. We started with the original target percentages, multiplied by the number of invitations in this round. Then we added the gap from the previous step. This produced larger targets for groups running behind and smaller ones for those ahead. If a group was far enough ahead, its target shrank to zero.
4. Added some latitude. Demanding exact counts from a shrinking candidate pool can make draws mathematically impossible. To avoid this, we turned our targets into a range: the target plus or minus a tolerance. The bottom of the range was capped at the number of candidates the group had left.
5. Drew with maximin, as before, from the eligible candidates.
6. Sent invitations, waited for responses, repeated.

<div class="figure-1">
  <div class="illustration">
    <img src="/papers/haas-engaged-1/cc-fig-2.png" alt="A timeline shows 7 batches of invitations that go out over time. Each batch gets smaller from invited to registered to attended. The batches overlap with each other, taking less time as we get closer to the total participation goal." />
  </div>
  <div class="caption figure-1">
    <b>Figure 2.</b> Illustrative timeline showing how successive rounds of invitations, registration, and discussions overlapped as we worked toward our participation goal. Timing is not to scale.
  </div>
</div>

Registration was not the end of the story either. Some registrants never showed up, and some invitees never registered at all. We treated both as open seats rather than lost ones. Anyone who had been invited but had not attended, and was not signed up for an upcoming session, went back into the candidate pool and could be drawn again, with a limit of 2 invitations per person.

The end result was a process that maintained fairness and representation while adapting to real world factors.

## What we accomplished

Our goal was to hear from about 100 Californians in small discussions where everyone had a chance to speak. We continued inviting participants and holding sessions until we reached that goal. In all, 937 invitations resulted in 103 attendees from every region in the state across 14 discussions.

The chart below displays how close we came to meeting our targets for each demographic group.

<div class="demographics-chart" data-demographics-chart data-dimension="region">
<div class="demographics-controls">
<label class="demographics-select-label" for="demographics-select">Show participants by</label>
<span class="demographics-select-wrap">
<select id="demographics-select" class="demographics-select" data-demographics-select autocomplete="off" disabled>
<option value="region" selected>Region</option>
<option value="race">Race / ethnicity</option>
<option value="gender">Gender</option>
<option value="field">Field of work</option>
<option value="age">Age</option>
</select>
</span>
</div>
<div class="demographics-svg-host" data-demographics-svg></div>
<div data-demographics-table></div>
<div class="demographics-source" data-source-for="region">
<p class="demographics-source-label">Source for targets</p>
<ul><li>Region: Every region gets a guaranteed voice (at least 6). We filled the rest of seats proportional to California's 2026 population using American Community Survey (ACS) estimates.</li></ul>
</div>
<div class="demographics-source" data-source-for="race" hidden>
<p class="demographics-source-label">Source for targets</p>
<ul><li>Race / ethnicity: Mirrors 2026 Census / CA DOF projections.</li></ul>
</div>
<div class="demographics-source" data-source-for="gender" hidden>
<p class="demographics-source-label">Source for targets</p>
<ul><li>Gender: Mirrors 2026 Census / CA DOF projections.</li></ul>
</div>
<div class="demographics-source" data-source-for="field" hidden>
<p class="demographics-source-label">Source for targets</p>
<ul><li>Field of work: Based on California Employment Development Department’s <a href="https://labormarketinfo.edd.ca.gov/file/lfmonth/cal$pds.pdf">Industry Employment &amp; Labor Force (CES) statistics for April 2026</a> and <a href="https://labormarketinfo.edd.ca.gov/cgi/dataanalysis/areaselection.asp?tablename=ces">area selection tables</a>. The memo to the Governor’s Office specifically calls out logistics, healthcare, legal and financial services, creative industries, the public sector, and academia as priority sectors. We reflected that in these categories.</li></ul>
</div>
<div class="demographics-source" data-source-for="age" hidden>
<p class="demographics-source-label">Source for targets</p>
<ul><li>Age: Mirrors 2026 Census / CA DOF projections.</li></ul>
</div>
</div>

Across all 5 demographic categories, the discussion groups landed closer to California's population than the survey pool did, with the biggest gains being in race and ethnicity and in region.

Discussions included people who held a diversity of opinions on AI, some with concerns, some with optimism, many with both. Sortition is what let us say the group reflected the state. Re-sortition is what kept that true once real life got involved.

You can read about what we learned from the discussions in [our final report](https://engaged.ca.gov/ai-impact/report/).

## Code

[Notebook on GitHub with code](https://github.com/cagov/caldata-engaged-california/blob/main/notebooks/AI%20Engagement%20-%20Sortition/ai_engagement_sortition.ipynb)
