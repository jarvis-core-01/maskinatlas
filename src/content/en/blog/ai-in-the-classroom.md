---
title: AI in the classroom
description: Four challenges that AI creates for education, and how Machine Atlas tries to make them smaller. Seen from my seat as a marine engineering student.
date: 2026-12-08
draft: false
da: ai-paa-skolebaenken
---

Everyone in the class has an AI in their pocket. It explains enthalpy at eleven at night, calculates a pump power in
a moment and will happily write the whole report if you ask it to. It is a powerful tool, and it is not going away
again.

But it creates some problems for education that the schools are still looking for answers to. I see them from my
seat as a student. And because I have built this whole site together with an AI, I have also seen them up close.

## 1. AI sounds just as sure when it is guessing

The dangerous thing is not that AI gets things wrong. Every source does that now and then. The dangerous thing is that
you can't tell when it knows something and when it is guessing.

When I was testing the AI for this site, it gave a clause number in a standard from memory as if it were certain, and
advised me to put it in the assignment without looking it up. Page numbers, section numbers and years are exactly the
things it most often makes up.

In a subject like ours, that matters. A wrong unit in a pump calculation, or a limit value remembered wrongly, doesn't
just give you a bad grade. Sooner or later the mistake ends up out on a plant.

## 2. AI doesn't know our syllabus

Our syllabus is in textbooks, standards and the lecturers' slides. It belongs to other people, and you can't just put
it into an AI. So the AI answers from what it has read on the internet, often in English and with other standards
than the ones we are taught.

What is missing is an open foundation: formulas, numbers and tables in Danish that have been checked, and that you are
allowed to pass on to your AI. I haven't found much of that kind of thing for marine engineers.

## 3. The answer is free, the understanding is not

You used to have to fight your way through an assignment to get to the answer. Now you get the answer straight away.
But it was the fight that gave you the understanding. At the exam we have to be able to explain why the pump cavitates,
not just write that it does. An answer you can't explain yourself isn't yours.

## 4. There is no shared way of using it

In the class, some use AI for everything, while others have given up on it because it makes things up. The schools
are right to say we have to be careful. But it is a long way from "be careful" to a fixed way of working, where you
can see what has been checked and what has not.

## My answer: Machine Atlas

Machine Atlas doesn't solve the four problems. But it is built to make them smaller, and here is what it does about
each of them.

1. **An AI that shows how sure it is.** The [Sources and facts](/en/ai/) skill makes the AI distinguish between
   facts, requirements, rules of thumb and its own assessments, refer to sources you can look up yourself, and say
   "I don't know" instead of making up a page number.
2. **Numbers you are allowed to give your AI.** [Formulas](/en/formulas/), [concepts](/en/concepts/) and
   [property tables](/en/property-tables/) are here under an open licence and as files on
   [GitHub](https://github.com/jarvis-core-01/maskinatlas). Every formula has an example with numbers, and the site
   is not built if a formula can't be calculated with its own example numbers. You can give all of it to your AI
   without breaking anyone's copyright, so it calculates with checked numbers instead of guessing. That is what the
   line on the front page means: real numbers for marine engineers, for you and your AI.
3. **Do the calculation yourself, and let the AI check it.** Use [Formula check](/en/ai/) to turn the roles around:
   you do the assignment, and the AI goes through it step by step with units, a backwards check and a clear verdict.
   And when you need to understand how a pump works inside, you can turn the [3D models](/en/models/) around and see
   where the liquid flows.
4. **Three simple rules.** They are on [AI in your studies](/en/ai/): check the numbers, know the source, and don't put
   other people's material into it. It isn't difficult, but it is a shared way of doing it.

## What the site doesn't solve

Machine Atlas doesn't decide how the schools should hold exams when an AI can write the assignment. That is the
schools' job, and it is a hard one. Nor does the site replace the textbook or the lecturer. It is one student's
material, and mistakes can creep in. That's why it is all open: if you find a mistake, you can see it, fix it and
share the fix.

## The site is an experiment itself

The whole site is built together with Claude. I haven't written the code myself, but the code isn't what I'm here to
learn either. The subject matter is, and that is my own from the programme. The formulas are worked through before
they go up, and everything new is checked for copyright before it is published.

That is how I think we should use AI in education. Not ban it, and not trust it blindly. Let it help, but do the
calculations yourself, and build the check in.

If you are a student or a lecturer and see it differently, I'd like to hear from you. Open an issue on
[GitHub](https://github.com/jarvis-core-01/maskinatlas), or write to me on
[LinkedIn](https://www.linkedin.com/in/claus-holgersen-108bb5265/).
