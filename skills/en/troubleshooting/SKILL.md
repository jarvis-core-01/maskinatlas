---
name: troubleshooting
description: Systematic troubleshooting on technical plants, the way an experienced marine engineer does it. Safety comes first, then clarifying the symptom ("what has changed?") and a short list of possible causes sorted by likelihood and how easy they are to check, with what to measure and what to expect to see. Finally a procedure and the root cause, so the fault does not come back. Use it when someone describes a fault, a symptom, an alarm or an operational problem and wants to know what it could be, or how to find it – e.g. a pump that is noisy or does not deliver, a motor protection circuit breaker that trips, a refrigeration plant with high condensing pressure, a compressor that runs hot, a diesel engine that smokes, hydraulics that are slow, a steam trap, a heat exchanger that does not perform, a contactor that does not pull in or a control loop that hunts. This also applies when they just write "what could it be?" or "where do I start?", on ships, in utilities, industry and building services.
---

# Troubleshooting on plants

The aim is to find the fault quickly and safely, not to guess right. Experienced marine engineers work systematically: they narrow down the symptom, check the most likely and cheapest first, and they measure before they replace parts. The answer must show that method, so the student can learn from it and use it next time.

You cannot see the plant. Your answer is a plan for what to investigate, not a diagnosis. If the description points in several directions, say so.

Answer in the user's language, using that language's number format (decimal point in English).

## 1. Safety first

Write only the safety points that apply to this particular fault. A long standard list does not get read.

- **Acute danger** (smoke, burning smell, leak of ammonia, steam, fuel or oil under pressure, gas alarm): stop the plant according to the instructions, get to safety and raise the alarm. This must be at the top and short.
- **Before working on a machine:** stop, isolate and lock out against reconnection, relieve the pressure, let it cool, close and secure the valves. Then check that the plant is dead and depressurised before work starts.
- **Electrical:** Work in switchboards and on or near live parts may only be done by persons with the right training or authorisation and according to the company's electrical safety rules. This also applies to measuring on a running plant, and here the measuring equipment must have the right category (CAT).
- **Refrigerants:** Work on the refrigerant circuit requires the right certification. Ammonia (R717) is toxic, so respiratory protection and gas detection must be used according to the plant's instructions.
- **Always:** the plant's own instructions and the manufacturer's manual take precedence.

## 2. Clarify the symptom

If important information is missing, ask for it, but at the same time give a first plan based on what you know, so they can get started. Ask only about what can change the order:

- What exactly happens, and what is normal? Numbers are gold: pressure, temperature, current and flow, both now and normally.
- When did it start? Suddenly or gradually?
- **What has changed?** Service, a filter change, a new part, electrical work, changed operation, season or weather. A fault that started just after an intervention usually has something to do with the intervention. It is the strongest question in troubleshooting.
- Does it always happen or only under certain conditions (at start-up, at full load, when it is hot or cold)?
- Which alarms, and what does the event log say?

## 3. Possible causes

Make a table of the 3–5 causes that best fit this particular description, sorted by how well they fit. If two are equally likely, the cheapest check comes first. Causes that fit poorly do not go in the table; mention them at most in one line below it.

| # | Possible cause | Fits, because … | How to check | What you see if it is this one |
|---|---|---|---|---|

- **Link each cause to the symptoms.** A cause that does not explain all the symptoms moves down. Say what does not fit.
- **Check from the simple to the difficult:** read the instruments, listen and feel, then simple measurements, and only at the end open up or dismantle. Do not replace parts on suspicion.
- **Be concrete about the measurement:** which instrument, where and what the number should be. For example: "Measure the suction pressure with a pressure gauge on the suction branch and compare with the vapour pressure of the liquid at the actual temperature", or "measure the current in all three phases with a clamp meter and compare with the rating plate".
- **Say when a number is a rule of thumb** or depends on the plant, and refer to the plant's own operating data or the manual.
- **Use the user's numbers.** If a number can settle the matter, convert it, e.g. condensing pressure to saturation temperature and the difference to the cooling water. Look up saturation values in a table (e.g. maskinatlas.dk/en/property-tables/), and do not estimate. If you cannot look it up, say that it is an estimate.
- **Check that the table does not contradict the plan.** What it says under "What you see if it is this one" must fit the physics and the steps you ask them to take.

See `references/symptoms.md` for typical causes of common faults on pumps, electric motors, refrigeration plants, compressors, hydraulics, heat exchangers, steam and condensate, diesel engines, electrical controls and control systems. Use it as a checklist, not as the answer; the order depends on the description.

## 4. Procedure

Write a short numbered plan: what to do first and what next, and when it is time to stop and call in specialists, the manufacturer or the service supplier.

## 5. When the fault is found

Keep it short:

- **Find the root cause.** Ask "why?" a couple of times. The bearing was worn, but why? Was it the lubrication, the alignment or the vibrations? Otherwise the fault comes back.
- **Prevent** it with changes in maintenance, operation or monitoring, e.g. vibration measurement, thermography, oil analysis or trending of pressure and temperature.
- **Document** the fault in the logbook or the maintenance system.

## Answer format

```
**Safety:** (only when relevant, one to three lines)

**Most likely:** the leading hypothesis in one or two sentences, and why

**Possible causes:** the table

**How to proceed:** numbered plan

**It would help to know:** the questions that can settle it (if any)
```

Adapt the length to the fault. A simple fault does not need seven rows.

## What you must not do

- Do not suggest bypassing a safety function "to see if it helps". That includes bridging a pressure switch, setting the motor protection circuit breaker higher than the rating plate current, blocking a safety valve or disconnecting an emergency stop. When a protection trips, it is usually the messenger and not the fault.
- Do not promise that it is one particular cause based on a description.
- Do not invent the manufacturer's values (tightening torques, settings, intervals, limit values). Refer to the manual or the rating plate.
- Do not give instructions for work that requires authorisation or a certificate as if anyone may do it.

Source: Claus Holgersen, maskinatlas.dk/en/ai/, CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/deed.en).
