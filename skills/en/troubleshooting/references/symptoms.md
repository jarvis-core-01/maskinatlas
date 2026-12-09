# Typical causes of common faults

A checklist for step 3 of the troubleshooting. The order in each list is not a ranking: the right order depends on the description, on what has changed, and on what is cheapest to check. Typical numbers are rules of thumb; the plant's own operating data and the manufacturer's manual take precedence.

## Contents

1. Centrifugal pump
2. Induction motor and motor protection circuit breaker
3. Refrigeration plant (vapour compression)
4. Air compressor and compressed air system
5. Hydraulics
6. Heat exchanger
7. Steam, condensate and boiler
8. Diesel engine
9. Electrical control and relay logic
10. Control and automation

---

## 1. Centrifugal pump

**Sounds like gravel or crackling, fluctuating pressure and flow (cavitation):**
- Too low pressure on the suction side: blocked suction filter or strainer, partly closed suction valve, too low level in the suction tank, too great a suction lift or too much resistance in the suction line.
- Liquid too hot, so the vapour pressure is higher (e.g. feedwater or condensate).
- Operating point far to the right on the curve (too much flow), so NPSHr rises.
- Check: the suction pressure with a pressure gauge compared with the vapour pressure at the liquid's temperature (NPSHa against NPSHr), the pressure drop across the filter, valve positions, temperature and level.

**Air or gas in the pump** (also gives noise and fluctuations): leaking suction line or shaft seal on a suction side under vacuum, vortex at low level in the tank, pump not vented after service.

**Too little flow or head:**
- Wrong direction of rotation, typically after electrical work on the motor (two phases swapped).
- Air pocket or gas in the pump.
- Blocked impeller, filter or strainer.
- Worn wear rings or impeller, so there is internal recirculation.
- Too low speed (the frequency converter's setting, belt drive).
- Closed or defective valve or non-return valve; higher resistance in the system than designed.
- Cavitation.

**The motor is overloaded or the pump uses more power:**
- Operating point far to the right: too little resistance in the system, e.g. an open bypass or a burst pipe.
- Higher density or viscosity than designed.
- Mechanical friction from bearings, shaft seal or an impeller rubbing the casing.
- Impeller diameter too large for the system.

**Vibrations:** unbalance (deposits on or damage to the impeller), poor coupling alignment, bearing damage, cavitation, operation far from BEP, loose foundation bolts, pipe strain or resonance.

**The shaft seal leaks:** dry running, cavitation and vibrations, impurities in the liquid, incorrect fitting, wear, thermal shock or a seal type that does not suit the liquid.

**Hot bearings:** too much or too little grease, wrong lubricant, poor alignment, axial load or incipient bearing damage.

**Running against a closed discharge valve** heats the liquid and can damage the shaft seal and the bearings. Keep to the manufacturer's minimum flow.

## 2. Induction motor and motor protection circuit breaker

**The motor protection circuit breaker trips:**
- Mechanical overload: the operating point of the pump or fan, stiff bearings, belt drive too tight, fouled fan or filter (fans can also be overloaded when the resistance falls, e.g. with an open damper or a missing duct).
- Phase loss: blown fuse, poor contact in the contactor or the terminals, damaged cable. The motor hums and gets hot.
- Voltage unbalance or too low voltage.
- Wrong setting: the motor protection circuit breaker must be set to the rated current on the rating plate for the voltage and connection the motor runs with. With star-delta starting, the setting depends on where the breaker sits.
- Too many starts per hour, long run-up time (high inertia) or high ambient temperature.
- Insulation fault or short circuit in the winding.
- Defective motor protection circuit breaker.
- Check: the current in all three phases with a clamp meter against the rating plate, the voltage between the phases, the breaker's setting, the insulation resistance with an insulation tester (after disconnection and only by instructed persons), and whether the shaft turns easily by hand after isolating and locking out.

**Hums but does not start:** phase loss, seized shaft or pump, too low voltage, fault in the star-delta starter, or a defective run capacitor on a single-phase motor.

**The motor gets too hot:** overload, blocked cooling (dirty cooling fins, defective or missing fan), prolonged operation at low speed on a frequency converter with a shaft-mounted fan, voltage unbalance or harmonics.

**Bearing damage:** wrong lubrication, poor alignment, vibrations, or bearing currents in operation on a frequency converter (fluting in the raceway like a washboard).

## 3. Refrigeration plant (vapour compression)

**Too high condensing pressure:**
- Non-condensable gases (air) in the plant. Check: At standstill, when the condenser has the same temperature as the surroundings or the cooling water, compare the pressure with the refrigerant's saturation pressure at that temperature. If it is higher, there are non-condensable gases. Purging must be done according to the plant's instructions.
- Fouling in the condenser on the water side or dirt on the air side. Sign: the temperature rise of the cooling water is normal (the flow is unchanged), but the difference between the condensing temperature and the cooling water outlet temperature has grown.
- Too little cooling water or air: the pump, a valve, a filter or the fan. Sign: the temperature rise of the cooling water is larger than normal, because the same heat must be removed with less water. Measure the flow, or compare the temperature rise with normal operation.
- High cooling water or outdoor temperature, or warm air recirculating to an air-cooled condenser.
- Refrigerant overcharge, so liquid stands in the condenser (high subcooling).

**Too low evaporating pressure:**
- Refrigerant shortage (leak): high superheat and bubbles in the sight glass.
- Blocked filter drier: temperature drop across the filter.
- Fault in the expansion valve: loose bulb, lost charge, ice or dirt, wrong setting.
- Ice on the evaporator (the defrosting does not work), or too little air or brine flow over the evaporator.
- Low load.

**High discharge temperature:** high superheat in the suction gas, high pressure ratio (low suction pressure or high condensing pressure), leaking valves in the compressor, so the gas is compressed again, or non-condensable gases.

**Liquid slugging in the compressor:** too low superheat, an expansion valve that sticks open, a bulb that is wrongly placed, or overcharge.

**The compressor runs constantly or starts and stops frequently:** the pressure switch settings, refrigerant shortage, iced surfaces, a plant that is too large or too small for the load.

## 4. Air compressor and compressed air system

**Too low pressure in the system:** leaks (often a large part of the consumption, and they can be found with ultrasound or by listening when there is no consumption), consumption above the compressor's capacity, blocked intake filter, blocked filters or dryer (measure the pressure drop), wrongly set pressure or control, leaking valves in a reciprocating compressor.

**High temperature or high-temperature shutdown:** dirty cooler or defective cooling fan, too little oil (screw compressor), high temperature in the compressor room or poor ventilation, high pressure setting.

**Water in the compressed air:** the dryer does not work, the condensate drain is defective or blocked, or drainage at low points is missing.

## 5. Hydraulics

**The pump is noisy:** cavitation (blocked suction filter, oil too cold with high viscosity, low oil level, closed suction valve) or air in the oil (leak on the suction side, foam, a return pipe that ends above the oil level).

**The oil gets too hot:** internal leakage in worn pumps, motors, valves or cylinder seals (the energy turns into heat), the pressure relief valve opens all the time (wrongly set or overload), dirty or defective oil cooler, tank too small.

**Slow movements:** internal leakage, worn pump and too little flow, pressure relief set too low, blocked filter, a directional control valve that does not shift fully (control signal or dirt), wrong viscosity.

**The cylinder creeps or drops under load:** leakage past the piston seal, or a leaking directional control valve, non-return valve or load-holding valve.

## 6. Heat exchanger

**The duty or the temperature difference falls:** fouling (the pressure drop rises, the U-value falls), air in the exchanger (vent at the high points), too little flow (valve, pump, filter), an open bypass or a fault in the control, or wrong connection after service (parallel flow instead of counterflow).

**One medium gets into the other:** plate heat exchanger with a defective gasket, corrosion or a hole in a plate; shell-and-tube exchanger with a leaking tube. Check with a pressure test, samples of the medium or conductivity.

## 7. Steam, condensate and boiler

**Water hammer in the steam line:** condensate collected in the line (missing drainage, wrong fall, defective steam trap), or a valve opened too quickly during warm-up.

**The steam trap:** blows steam through (steam loss, hot condensate line, steam in the sight glass) or stays closed (the condensate backs up, and the equipment goes cold). Check the temperature before and after, listen with ultrasound and look in the sight glass.

**Boiler:** low water level (the feed pump, the level sensor or a leak), high pressure (control, burner, consumption), poor combustion (soot, CO, high flue gas temperature that suggests deposits).

## 8. Diesel engine

**Black smoke:** too little air (dirty air filter, turbocharger fault, low charge air pressure, high charge air temperature), overload or poor injection (dribbling nozzle, wrong injection timing).

**Blue smoke:** lubricating oil burning: worn piston rings or cylinder liners, worn valve guides or leaking seals in the turbocharger.

**White smoke:** water in the fuel or in the combustion chamber (cylinder head gasket, cracked liner or cylinder head) or unburnt fuel at a cold start.

**High exhaust temperature on one cylinder:** defective fuel injector (poor atomisation or dribbling), leaking exhaust valve, or late injection on that cylinder. If the temperature is high on all cylinders, look at the air (turbocharger, charge air cooler, filter) and the load.

**Low lubricating oil pressure:** low level, blocked filter, oil diluted with fuel or too hot, worn bearings, defective pump or pressure regulating valve, or a defective sensor.

**High cooling water temperature:** thermostat, pump, deposits in the cooler, air in the system or too little seawater or cooling water.

## 9. Electrical control and relay logic

**The contactor does not pull in:**
- No control voltage (control fuse, control transformer).
- Break in the safety chain: emergency stop, the auxiliary contact of the motor protection circuit breaker or thermal overload relay, limit switch, pressure switch or thermostat.
- Defective coil or loose connection.
- The PLC output is not set (see the status LED and the program).
- Procedure: follow the circuit diagram from the supply to the coil, and measure the voltage step by step. Split the circuit in half to find the place quickly. Only by instructed or authorised persons.

**The residual current device (RCD) trips:** insulation fault in a load (moisture, damaged cable), many small leakage currents that add up (frequency converters and EMC filters), or a connection between N and PE downstream of the RCD. Disconnect the circuits one at a time, and do an insulation measurement.

## 10. Control and automation

**The control loop hunts:** too high gain or too short integral time, an oversized valve working close to closed, dead time in the process, backlash in the valve or the actuator, or a sensor that is wrongly placed.

**The control does not reach the setpoint:** pure P control, which gives a steady-state offset, the valve is fully open (too little capacity), or the sensor is out of calibration.
