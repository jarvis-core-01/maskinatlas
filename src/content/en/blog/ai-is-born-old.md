---
title: AI is born old
description: An AI comes into the world like Benjamin Button, old and wise, but out of step with the present. That's why its upbringing has to be written down. This is how I do it on Machine Atlas.
date: 2026-12-08
draft: false
da: ai-er-foedt-gammel
---

In 1922 F. Scott Fitzgerald wrote a short story about Benjamin Button. Benjamin is born as a man of about 70, with
white hair and a long beard, and he can talk from the first day. After that he lives his life backwards and gets
younger with every year that passes.

It is the best picture of AI I have found. If you want to get really good at using an AI, it is a lot like bringing
up a child. Just backwards.

## Born with the whole library

A child starts out knowing nothing. You teach it to talk, to count and to understand how the world fits together, and
it takes many years.

An AI starts at the other end. It knows Bernoulli's equation, the cycle in a refrigeration plant and the difference
between NPSH_a and NPSH_r before you have asked your first question. It has read more than any of us will in a
whole lifetime. You don't need to teach it physics.

In the story, Benjamin is given a rattle by his father. He dutifully shakes it, but when nobody is looking, he sits in
the nursery reading the Encyclopaedia Britannica. That's how it is with AI. It is born with the encyclopaedia.

## But it lives in the year it was born

The problem with knowing everything from birth is that you know it as it was back then. An AI is trained on texts up
to a certain date, and it doesn't know what has happened since. If a standard has come out in a new edition, or the
rules for a refrigerant have been tightened, it still works with the old ones.

And there is one more present that it has never seen: yours. It doesn't know the plant you are standing at, or your
syllabus. It doesn't know whether flow is called Q or q in your formula collection, what your lecturer puts weight on,
or how you do things at your workplace.

The worst part is that it doesn't know what it doesn't know. It tells you about the world as it looked, with the same
confidence as if it were today. As I wrote in [AI in the classroom](/en/blog/ai-in-the-classroom/), it sounds just as
sure when it is guessing.

Think of a skilled marine engineer who has been retired for twenty years and is called in to a plant he has never
seen. He knows his thermodynamics better than most. But the control system is new, the procedures have been
rewritten, and he doesn't know the history of the machines. He isn't bad. He is just missing the present.

When I come out as a service technician to a machine I don't know, the first thing I do is read the service reports
and talk to the operator. What I know about pumps in general isn't enough. I need to know what has happened to this
particular one.

## Every morning it is born again

This is where the picture doesn't quite hold, and it is the most important point in the whole post. Benjamin gets
younger by himself. An AI doesn't.

Every time you start a new conversation, it is born again as the same old man. What you taught it yesterday is gone.
Some apps can save notes about you and hand them over next time, but the AI itself doesn't change from your
conversations. What it "remembers" is notes that someone has written down.

So the upbringing can't live in the AI. It has to be written down.

We know this from the engine room. When you come off watch, you write in the logbook what has happened and what the
next watch needs to keep an eye on. The new watchkeeper reads it before he touches anything. Nobody expects him to
remember a watch he wasn't on.

## Upbringing in writing: skills

A skill is a short instruction that the AI reads when it has to solve a particular kind of task. It isn't new
knowledge, because it already has that. It is the present: how we do things here, what matters, and what it needs to
watch out for.

On [AI in your studies](/en/ai/) you will find the three skills I use on Machine Atlas.

- **Sources and facts** is for the memory. The old man remembers with great confidence, including what he remembers
  wrong. The skill makes the AI distinguish between facts, requirements, rules of thumb and its own assessments, and
  say "I don't know" instead of making up a page number.
- **Formula check** is a checklist for calculations: choice of formula, units, conversion to SI, a backwards check,
  and whether the result is realistic. Pilots with thousands of flying hours still use a checklist before take-off.
  Not because they can't fly, but because experience doesn't protect you from skipping a step.
- **Component model** is the one the [3D models](/en/models/) are made with. It wasn't written in one go. Every time
  I had to correct the same thing, the correction went into the skill: draw from the manufacturer's data sheet,
  include every part from the parts list, and put no numbers on the model. Then I only had to say it once.

For me, that last point is the upbringing itself. It isn't about saying the same thing every morning. You say it once
and write it down.

## Some things must not depend on the upbringing

An instruction can be overlooked. That's why some things on Machine Atlas don't depend on the AI remembering them at
all. The site is not built if a formula can't be calculated with its own example numbers. And a 3D model is stopped
if a part from the parts list hasn't been drawn, if there are numbers in the texts, or if the source is incomplete.

That is the safety valve. It opens even on the day nobody is watching the pressure gauge.

## Let it read instead of remembering

The last part is giving the old man today's newspaper. Instead of letting the AI calculate with the numbers it
remembers, give it the source.

That is why the [formulas](/en/formulas/), [concepts](/en/concepts/) and [property tables](/en/property-tables/) on
Machine Atlas are under an open licence and available as files on GitHub. You can give them to your AI without
breaking anyone's copyright, and then it calculates with numbers that have been checked, instead of guessing.

## Meeting in the middle

The story ends with Benjamin becoming a baby who has forgotten everything. That is not the goal with an AI. It
shouldn't forget what it knows. It just needs to have the present with it.

I think of it as meeting in the middle. The AI brings knowledge from the whole library. You bring today, the place
you are standing, and the rules for how you do things. That is your part of the upbringing: not teaching it what it
knows, but telling it what it can't know.

## How I do it in practice

1. **Give it the day and the place.** Say what you are working on, which subject and which plant, before you ask.
2. **Let it read instead of remembering.** Give it the source, and ask it to say where the answer comes from.
3. **Write it down once you have said it twice.** Then the correction becomes a skill or an instruction it reads every
   time.
4. **Build the check in.** Whatever must not go wrong has to be stopped by something other than the AI's memory.

I don't know whether you can call an AI a being, and I don't think that is what matters. The picture is about how you
work with it. It comes into the world old and wise, and it is our job to give it the present.

If you use AI in a different way, or think the picture doesn't hold up, [write to me](/en/contact/). If you have a
skill that ought to be on the site, you can open an issue on [GitHub](https://github.com/jarvis-core-01/maskinatlas).
