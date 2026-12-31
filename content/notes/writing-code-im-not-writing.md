---
title: Writing code I’m not writing
kind: thought
date: 2026-12-31
summary: Seventy-four words and a change of mind.
---

I was in Vienna in 2023 when a friend told me she was using AI to help her write her master’s dissertation.

“Well, that’s cheating!”

I was joking. Although, having written all my theses in the pre-AI era, I did think the timing was a bit unfair.

What I genuinely couldn’t understand was how she could feel that what she was writing was *truly* hers. Would she have the same sense of ownership, the same satisfaction in having written it?

How times change.

When I started using coding agents in 2025, part of my reluctance had to do with how much I enjoyed writing software. There was also the small matter of my conscience. And of a few principles I was apparently going to have to reconsider. I was beginning to have much the same doubts about my code as I’d had about her dissertation.

At one point, someone commented on a contribution I’d made to an open source project.

“Did you generate this code using AI?”

It took me 74 words to explain that I’d used GitHub Copilot for some code completion and debugging, and that the architectural decisions were my own.

Interestingly enough, one of those 74 words was *ownership*.

It’s the end of 2026 and I’m quite often working with several coding agents in parallel. I got used to the idea rather quickly. And it actually grew on me.

I’m still uneasy, though, about accepting a change unless I understand what the agent has written. Or have at least made a genuine attempt to understand it.

I’m not sure I’d feel like the author otherwise.

Which leaves me in the slightly odd position of having to review my own code to find out what’s in it.

I’d often wait until I’d opened a pull request to go through the diff on GitHub. By then, of course, I’d already pushed the changes.

I could, of course, review the changes locally with a diff tool. Things got a little more complicated once I started working with several coding agents in parallel, each in its own worktree.

I’d come across a few lines I didn’t understand, copy them, find the right terminal window, paste them in and ask the agent for an explanation.

A few lines further down, I’d do it again.

*And why did it change that bit?*

What I really wanted was to be able to open a diff directly from whichever terminal I happened to be working in, without having to tell yet another application which repository, branch or worktree I was interested in.

The agent already knew where it was working. I did too.

That was one of the reasons I built [ClueDiff](https://cluediff.com/).

Now I can open the worktree straight from the agent’s session and see what’s changed, including anything the agent hasn’t committed yet. If I do the same from a second terminal window, that worktree opens in another tab. When I go back to the first one, I’m still looking at the same file, in the same place.

I can also select those few lines and ask why they changed.

When I use *Ask why*, my question goes to a fresh session of Claude Code or Codex. The agent has the diff and some surrounding code to work with, but no recollection of making the change.

So the question I’m getting an answer to is closer to *Why might someone have done this?*

In a way, it’s a bit like asking someone else to have a fresh look at the code.

Sometimes I’m perfectly happy with a change. I’m just curious as to why it was implemented that particular way.

And that, I’ve found, can be a rather enjoyable way of learning.

Even if the explanation makes perfect sense, I still have to decide whether the change does. After all, if I keep it and it turns out to be a mistake, whose mistake is it?

I’m aware that I’ve gone to considerable lengths to accommodate my inner control freak.

As for ClueDiff, I can already anticipate one question.

*Did you generate this code using AI?*

I think I can manage with considerably fewer than 74 words this time.

Yes.

And if my friend in Vienna were to ask me whether I felt it was truly mine, I’d say yes to that too.
