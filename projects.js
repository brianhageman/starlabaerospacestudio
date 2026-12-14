/* STARLAB Aerospace Studio: curriculum content.
   Every step: lesson (HTML), starter + solution (Python), hints, and a hidden test.
   Tests run in the same namespace as the student's code and use expect()/near()/fn() from PRELUDE. */
window.PRELUDE = String.raw`
import math, json
class CheckFailed(Exception):
    pass
def expect(cond, msg):
    if not cond:
        raise CheckFailed(msg)
def near(a, b, tol=0.01):
    try:
        if b == 0:
            return abs(a) <= tol
        return abs(a - b) <= tol * abs(b)
    except Exception:
        return False
def fn(name):
    f = globals().get(name)
    expect(callable(f), "I can't find a function called " + name + "(). Check the spelling on your def line.")
    return f
def var(name):
    expect(name in globals(), "I can't find a variable called " + name + ". Did you set it at the top level (not inside a function)?")
    return globals()[name]
`;

window.PROJECTS = [
/* ───────────────────────── 0 PREFLIGHT ───────────────────────── */
{
  id: 'preflight', patch: 'PREFLIGHT', num: 0, file: 'preflight.py', title: 'Preflight: Python for engineers',
  short: 'Learn just enough Python to fly', time: '45 minutes', level: 'No experience needed',
  color: '#5b6cff', icon: 'check',
  brief: `Every project in this studio is written in Python, the language NASA, SpaceX and most engineering teams use for analysis. You don't need any experience. In four short steps you'll learn variables, functions, the math module and loops, which is everything the missions need.`,
  ap: 'Units and significant figures; weight W = mg.',
  reqs: [
    ['REQ-0.1', 'Store numbers in named variables and print results with units'],
    ['REQ-0.2', 'Package a calculation as a reusable function'],
    ['REQ-0.3', 'Repeat a calculation over a list of inputs with a loop'],
  ],
  story: { title: 'Apollo 11, 1969', text: `Three minutes before landing, the Apollo Guidance Computer flashed "1202" alarms: it was overloaded. Margaret Hamilton's team had written the software to drop low-priority jobs and keep the landing jobs running, so the crew could land. Good code is designed for the moment things go wrong.` },
  steps: [
    { title: 'Variables and print', phase: 'Model',
      lesson: `<p>A <b>variable</b> is a name that holds a value. In Python you create one with <code>=</code>:</p>
<pre>mass_kg = 1200      # a number
name = "Starlab-1" # text goes in quotes</pre>
<p>Lines starting with <code>#</code> are <b>comments</b>. Python ignores them; engineers use them to explain units.</p>
<p>To show a result, use <code>print()</code>. An <b>f-string</b> (a string with an <code>f</code> in front) lets you put variables inside curly braces:</p>
<pre>print(f"{name} has a mass of {mass_kg} kg")</pre>
<p><b>Your task:</b> a small rocket has a mass of 1200 kg. Calculate its weight on Earth, <i>W = mg</i>, with g = 9.81 m/s², and store it in a variable called <code>weight_N</code>. Then print it.</p>`,
      starter: String.raw`# Preflight step 1: variables
mass_kg = 1200      # rocket mass in kilograms
g = 9.81            # gravity in m/s^2

# TODO: calculate the weight in newtons (W = m * g)
weight_N = 0

print(f"Weight: {weight_N} N")
`,
      hints: ['Multiplication in Python is the star symbol: <code>*</code>.', 'Replace the 0 with a calculation that uses the two variables above it.', 'The line should read <code>weight_N = mass_kg * g</code>.'],
      test: String.raw`
w = var('weight_N')
expect(isinstance(w, (int, float)), "weight_N should be a number.")
expect(w != 0, "weight_N is still 0. Replace the 0 with mass_kg * g.")
expect(near(w, 11772), f"weight_N is {w}, but 1200 kg x 9.81 m/s^2 = 11772 N. Check your formula.")
`},
    { title: 'Functions', phase: 'Model',
      lesson: `<p>A <b>function</b> is a calculation you can reuse. You <i>define</i> it once with <code>def</code>, then <i>call</i> it as many times as you like:</p>
<pre>def double(x):
    return x * 2

print(double(21))   # prints 42</pre>
<p>Two rules trip up beginners: the line after <code>def</code> ends with a colon, and everything inside the function is <b>indented</b> 4 spaces. <code>return</code> sends the answer back.</p>
<p><b>Your task:</b> write <code>weight(mass_kg, g)</code> that returns weight in newtons. The starter calls it for Earth and Mars so you can see why landing on Mars is easier on the legs.</p>`,
      starter: String.raw`# Preflight step 2: functions
def weight(mass_kg, g):
    # TODO: return the weight in newtons
    return 0

print(f"On Earth: {weight(1200, 9.81):.0f} N")
print(f"On Mars:  {weight(1200, 3.71):.0f} N")
`,
      hints: ['Inside the function you can use the names <code>mass_kg</code> and <code>g</code> that came in.', 'Change <code>return 0</code> to return the product of the two inputs.', '<code>return mass_kg * g</code>'],
      test: String.raw`
f = fn('weight')
expect(near(f(1200, 9.81), 11772), f"weight(1200, 9.81) returned {f(1200, 9.81)}; expected 11772.")
expect(near(f(10, 3.71), 37.1), "weight(10, 3.71) should be 37.1. Make sure you use the inputs, not fixed numbers.")
`},
    { title: 'The math module', phase: 'Model',
      lesson: `<p>Python's <code>math</code> module has the functions on your calculator: <code>math.sqrt()</code>, <code>math.exp()</code>, <code>math.log()</code> (natural log, ln), <code>math.sin()</code> (radians!), and the constant <code>math.pi</code>. Use <code>**</code> for powers: <code>3**2</code> is 9.</p>
<p>The speed needed to circle a planet just above its surface is</p>
<div class="eq">v = √(G·M / r)</div>
<p><b>Your task:</b> write <code>orbit_speed(M, r)</code> returning that speed in m/s. With Earth's mass (5.972×10²⁴ kg) and radius (6.371×10⁶ m) you'll get about 7.9 km/s, the <b>first cosmic velocity</b>. Don't confuse it with <b>escape velocity</b>, 11.2 km/s, which is the speed to leave Earth for good rather than circle it. Escape velocity is √(2GM/r), exactly √2 times bigger. In Python, 5.972×10²⁴ is written <code>5.972e24</code>.</p>`,
      starter: String.raw`import math

G = 6.674e-11          # gravitational constant
M_EARTH = 5.972e24     # kg
R_EARTH = 6.371e6      # m

def orbit_speed(M, r):
    # TODO: return sqrt(G * M / r)
    return 0

v = orbit_speed(M_EARTH, R_EARTH)
print(f"Orbit speed: {v:.0f} m/s = {v * 3.6:.0f} km/h")
print(f"Escape speed (x sqrt 2): {v * math.sqrt(2):.0f} m/s")
`,
      hints: ['Use <code>math.sqrt( ... )</code> around the fraction.', 'The fraction is <code>G * M / r</code>; G is already defined above the function.', '<code>return math.sqrt(G * M / r)</code>'],
      test: String.raw`
f = fn('orbit_speed')
v = f(5.972e24, 6.371e6)
expect(near(v, 7909, 0.005), f"orbit_speed for Earth returned {v:.1f} m/s; expected about 7909 m/s. Did you take the square root?")
expect(near(f(6.39e23, 3.39e6), 3546, 0.01), "Check your function with other inputs: it should work for Mars too.")
`},
    { title: 'Loops and lists', phase: 'Model',
      lesson: `<p>Engineers rarely calculate one number. They sweep a range. A <b>list</b> holds many values, and a <b>for loop</b> runs the same code for each one:</p>
<pre>heights = [0, 5000, 10000]
for h in heights:
    print(h)</pre>
<p>To build a new list, start empty and <code>.append()</code> to it inside the loop.</p>
<p>Air gets thinner with height. A good model is <span class="eq-inline">ρ = 1.225 · e^(−h / 8500)</span> kg/m³.</p>
<p><b>Your task:</b> fill the list <code>densities</code> with the air density at every altitude in <code>altitudes</code>. Notice how fast the air disappears; this is why rockets are only in the thick air for about a minute.</p>`,
      starter: String.raw`import math

altitudes = [0, 10000, 20000, 30000, 50000, 80000]   # metres
densities = []

for h in altitudes:
    # TODO: calculate rho for this altitude and append it to densities
    pass

for h, rho in zip(altitudes, densities):
    print(f"{h/1000:5.0f} km   {rho:.5f} kg/m^3")
`,
      hints: ['Inside the loop, first compute <code>rho = 1.225 * math.exp(-h / 8500)</code>.', 'Then add it to the list with <code>densities.append(rho)</code>. You can delete <code>pass</code>.', 'Both lines must be indented under the <code>for</code>.'],
      test: String.raw`
d = var('densities')
expect(isinstance(d, list), "densities should be a list.")
expect(len(d) == 6, f"densities has {len(d)} values but there are 6 altitudes. Is your append inside the loop?")
expect(near(d[0], 1.225), "The first density (sea level) should be 1.225.")
expect(near(d[2], 1.225*math.exp(-20000/8500)), "The density at 20 km doesn't match the formula. Check the minus sign in exp(-h / 8500).")
`},
  ],
  bench: null,
},

/* ───────────────────────── 1 STAGING ───────────────────────── */
{
  id: 'staging', patch: 'STAGING', num: 1, file: 'rocket.py', title: 'Split a rocket into stages',
  short: 'Find the lightest way to build a two-stage rocket', time: '1 evening', level: 'Beginner',
  color: '#e8452c', icon: 'rocket',
  brief: `To reach orbit a rocket needs about 9.4 km/s of velocity change (Δv), counting the speed lost to gravity and air. A single stage can't carry its own empty tanks that fast. You'll build the sizing model launch-vehicle engineers use, then test 91 ways to split the job between two stages and find the lightest rocket that delivers a 1,000 kg satellite.`,
  ap: 'Conservation of momentum, impulse, exponential functions.',
  reqs: [
    ['REQ-1.1', 'Deliver a 1,000 kg payload with a total Δv of 9,400 m/s'],
    ['REQ-1.2', 'Stage 1: kerosene engine, exhaust velocity 3,000 m/s, structure 6% of stage'],
    ['REQ-1.3', 'Stage 2: hydrogen engine, exhaust velocity 4,400 m/s, structure 10% of stage'],
    ['REQ-1.4', 'Minimize liftoff mass'],
  ],
  story: { title: 'Saturn V, 1967', text: `The Saturn V weighed about 2,900 tonnes at liftoff, and roughly 85% of that was propellant. Its first stage burned for about 2.5 minutes, then fell into the Atlantic so the upper stages no longer had to carry its empty tanks. Staging is the single biggest reason a rocket can reach orbit at all.` },
  steps: [
    { title: 'The rocket equation', phase: 'Model',
      lesson: `<p>A rocket speeds up by throwing mass backward. Momentum conservation, applied to every bit of exhaust, gives Tsiolkovsky's <b>rocket equation</b>:</p>
<div class="eq">Δv = vₑ · ln(m₀ / m_f)</div>
<p><b>vₑ</b> is exhaust velocity (m/s), <b>m₀</b> the full mass at ignition, <b>m_f</b> the mass when the fuel is gone. The <i>ln</i> is the trap: doubling the fuel does not double the Δv.</p>
<p><b>Your task:</b> write <code>rocket_equation(ve, m0, mf)</code>. Python's natural log is <code>math.log()</code>.</p>`,
      starter: String.raw`import math

def rocket_equation(ve, m0, mf):
    """Delta-v (m/s) from exhaust velocity and the full and empty masses."""
    # TODO
    return 0

print(f"Small rocket: {rocket_equation(3000, 10000, 2000):.0f} m/s")
print(f"Twice the fuel: {rocket_equation(3000, 18000, 2000):.0f} m/s")
`,
      hints: ['The mass ratio is <code>m0 / mf</code>.', 'Take its natural log with <code>math.log(...)</code>, then multiply by <code>ve</code>.', '<code>return ve * math.log(m0 / mf)</code>'],
      test: String.raw`
f = fn('rocket_equation')
expect(near(f(3000, 10000, 2000), 4828.3), f"rocket_equation(3000, 10000, 2000) gave {f(3000,10000,2000):.1f}; expected 4828.3 m/s. Is it math.log (ln), not math.log10?")
expect(near(f(4400, 5000, 1000), 7081.4), "Check the function with different inputs. Are you using all three arguments?")
`},
    { title: 'Size one stage', phase: 'Model',
      lesson: `<p>Now turn it around: given the Δv a stage must deliver, how heavy must it be? A stage is propellant plus structure (tanks, engines). The <b>structural fraction</b> ε is the share of the stage that is structure.</p>
<p>Let <i>R</i> = e^(Δv / vₑ) be the mass ratio the rocket equation demands. A little algebra gives the stage's own mass <i>S</i> (structure + propellant) for a load it pushes, <i>m_load</i>:</p>
<div class="eq">S = m_load · (R − 1) / (1 − R·ε)</div>
<p>Look at the bottom: if <b>R·ε ≥ 1</b> the stage can't do it at any size. The structure alone is too heavy. Return <code>math.inf</code> (infinity) in that case.</p>
<p><b>Your task:</b> write <code>stage_mass(m_load, dv, ve, eps)</code> returning the <i>total</i> mass at ignition: <code>m_load + S</code>.</p>`,
      starter: String.raw`def stage_mass(m_load, dv, ve, eps):
    """Ignition mass (kg) of one stage pushing m_load through dv."""
    R = math.exp(dv / ve)
    # TODO: if R * eps >= 1, the stage is impossible: return math.inf
    # TODO: otherwise S = m_load * (R - 1) / (1 - R * eps) and return m_load + S
    return 0

print("Single stage to orbit, kerosene:", stage_mass(1000, 9400, 3000, 0.06))
print("Half the job, kerosene:", round(stage_mass(1000, 4700, 3000, 0.06)), "kg")
`,
      hints: ['Use an <code>if</code> statement: <code>if R * eps >= 1:</code> then, indented under it, <code>return math.inf</code>.', 'After the if, compute <code>S = m_load * (R - 1) / (1 - R * eps)</code>.', 'Finish with <code>return m_load + S</code>.'],
      test: String.raw`
f = fn('stage_mass')
r = f(1000, 9400, 3000, 0.06)
expect(r == math.inf, f"A single kerosene stage to orbit should be impossible (math.inf), but you returned {r}. Check the R * eps >= 1 test.")
r = f(1000, 4700, 3000, 0.06)
expect(near(r, 6319.8), f"stage_mass(1000, 4700, 3000, 0.06) gave {r:.1f}; expected about 6319.8 kg.")
expect(near(f(500, 3000, 4400, 0.1), 1109.2), "Try other inputs: stage_mass(500, 3000, 4400, 0.1) should be about 1109.2 kg.")
`},
    { title: 'Stack two stages', phase: 'Model',
      lesson: `<p>Stack the stages from the top down. The upper stage pushes the payload; the lower stage pushes the whole upper stage (payload included).</p>
<p>Call <b>f</b> the share of the 9,400 m/s that the lower stage provides. Then:</p>
<ul><li>upper = stage_mass(PAYLOAD, TOTAL_DV × (1 − f), VE2, EPS2)</li>
<li>liftoff = stage_mass(upper, TOTAL_DV × f, VE1, EPS1)</li></ul>
<p><b>Your task:</b> write <code>two_stage_mass(f)</code> that returns the liftoff mass. The mission constants are given.</p>`,
      starter: String.raw`PAYLOAD = 1000.0     # kg
TOTAL_DV = 9400.0    # m/s
VE1, EPS1 = 3000.0, 0.06   # stage 1: kerosene
VE2, EPS2 = 4400.0, 0.10   # stage 2: hydrogen

def two_stage_mass(f):
    """Liftoff mass when stage 1 provides share f of the total delta-v."""
    # TODO: size the upper stage first, then the lower stage that carries it
    return 0

print(f"50/50 split: {two_stage_mass(0.5):,.0f} kg")
`,
      hints: ['First line: <code>upper = stage_mass(PAYLOAD, TOTAL_DV * (1 - f), VE2, EPS2)</code>', 'The lower stage carries <code>upper</code> as its load and uses VE1, EPS1.', '<code>return stage_mass(upper, TOTAL_DV * f, VE1, EPS1)</code>'],
      test: String.raw`
f = fn('two_stage_mass')
r = f(0.5)
expect(r != 0, "two_stage_mass still returns 0.")
expect(near(r, 23345.7), f"two_stage_mass(0.5) gave {r:,.1f} kg; expected about 23,345.7 kg. Is stage 2 (VE2, EPS2) the one that carries the PAYLOAD?")
expect(near(f(0.3), 20610.8), "two_stage_mass(0.3) should be about 20,610.8 kg.")
`},
    { title: 'Trade study: 91 splits', phase: 'Trade study',
      lesson: `<p>Real design work is a <b>trade study</b>: try every option, keep the best. Sweep f from 0.05 to 0.95 in steps of 0.01 (that's 91 designs), compute each liftoff mass, and remember the lightest.</p>
<p><code>range(5, 96)</code> gives the whole numbers 5…95; divide by 100 to get f.</p>
<p><b>Your task:</b> set <code>BEST_SPLIT</code> and <code>BEST_MASS</code>. Before you run it, predict: will the best split be 50/50? Engineers write predictions down so the result can surprise them.</p>`,
      starter: String.raw`BEST_SPLIT = None
BEST_MASS = math.inf
designs = 0

for i in range(5, 96):
    f = i / 100
    m = two_stage_mass(f)
    designs += 1
    # TODO: if m is lighter than BEST_MASS, save m and f as the new best

print(f"Tested {designs} designs")
print(f"Best: stage 1 gives {BEST_SPLIT:.0%} of the delta-v, liftoff mass {BEST_MASS:,.0f} kg")
`,
      hints: ['Compare with <code>if m &lt; BEST_MASS:</code>', 'Inside the if, two lines: <code>BEST_MASS = m</code> and <code>BEST_SPLIT = f</code>.', 'Both new lines need 8 spaces of indent (inside the for and inside the if).'],
      test: String.raw`
expect(var('BEST_SPLIT') is not None, "BEST_SPLIT is still None. Save f when you find a lighter design.")
expect(abs(BEST_SPLIT - 0.32) < 0.005, f"BEST_SPLIT is {BEST_SPLIT}; the lightest design is at 0.32. Are you keeping the smallest mass (use <)?")
expect(near(BEST_MASS, 20582.2), f"BEST_MASS is {BEST_MASS:,.1f}; expected about 20,582 kg.")
`},
    { title: "Engineering check: prove it and stress it", phase: 'Verify', rigor: true,
      written: "Show your algebra: starting from R = m₀/m_f, m₀ = m_load + S and m_f = m_load + εS, derive S = m_load(R − 1)/(1 − Rε). Then say in one sentence why 1 − Rε ≤ 0 means the stage is impossible.",
      lesson: `<p>A model you can't check is a guess. Real engineers verify every result two independent ways and ask how fragile it is. This step has three parts, and you need all three.</p>
<p><b>1. Derive it (written, below the code).</b> In step 2 you were handed the stage-mass formula. Now derive it yourself using only algebra. Start from three facts: R = m₀ / m_f, m₀ = m_load + S, and m_f = m_load + ε·S. Substitute, then solve for S.</p>
<p><b>2. Round-trip check.</b> Take your best design, work out stage 1's mass when its fuel runs out, and feed the numbers back into the rocket equation. It should give exactly the Δv you asked stage 1 for: TOTAL_DV × BEST_SPLIT. If it doesn't, one of your functions is wrong even though its check passed.</p>
<div class="eq">burnout mass of stage 1 = upper + EPS1 × S1</div>
<p><b>3. Sensitivity.</b> Structure is the number engineers are least sure of early on. If stage 1's structure comes out 10% heavier (EPS1 × 1.1), how much heavier does the whole rocket get, in percent?</p>`,
      starter: String.raw`upper = stage_mass(PAYLOAD, TOTAL_DV * (1 - BEST_SPLIT), VE2, EPS2)
liftoff = stage_mass(upper, TOTAL_DV * BEST_SPLIT, VE1, EPS1)
S1 = liftoff - upper          # stage 1's own mass: structure + propellant

# TODO: burnout1 = the mass left when stage 1's propellant is gone
burnout1 = 0
# TODO: CHECK_DV1 = the rocket equation applied to stage 1
CHECK_DV1 = 0
print(f"Stage 1 should give {TOTAL_DV * BEST_SPLIT:.1f} m/s; the rocket equation says {CHECK_DV1:.1f} m/s")

# TODO: size stage 1 again with EPS1 * 1.1, then the percent change in liftoff mass
SENSITIVITY = 0
print(f"10% heavier stage 1 structure -> liftoff mass up {SENSITIVITY:.1f}%")
`,
      hints: ["Burnout mass is everything above stage 1 plus stage 1's empty structure: <code>upper + EPS1 * S1</code>.", "<code>CHECK_DV1 = rocket_equation(VE1, liftoff, burnout1)</code>. Percent change = (new − old) / old × 100.", "<code>heavy = stage_mass(upper, TOTAL_DV * BEST_SPLIT, VE1, EPS1 * 1.1)</code> then <code>SENSITIVITY = (heavy - liftoff) / liftoff * 100</code>"],
      test: String.raw`
expect(var('CHECK_DV1') != 0, "CHECK_DV1 is still 0.")
expect(near(CHECK_DV1, TOTAL_DV * BEST_SPLIT, 0.0005), f"The round trip gave {CHECK_DV1:.1f} m/s but stage 1 was asked for {TOTAL_DV*BEST_SPLIT:.1f} m/s. Is burnout1 = upper + EPS1 * S1?")
expect(abs(var('SENSITIVITY') - 1.32) < 0.1, f"SENSITIVITY is {SENSITIVITY:.2f}%; expected about 1.3%. Did you change only EPS1, by 10%?")
`},
  ],
  bench: { title: 'Stack and launch', goal: 'Pick a split within 1 percentage point of your optimum and fly it. The rocket must lift off under 21 tonnes.',
    controls: [{ id: 'f', label: 'Stage 1 share of Δv', min: 0.05, max: 0.95, step: 0.01, value: 0.5, fmt: v => Math.round(v*100)+'%' }] },
},

/* ───────────────────────── 2 ASCENT ───────────────────────── */
{
  id: 'ascent', patch: 'ASCENT', num: 2, file: 'ascent.py', title: 'Fly a rocket into orbit',
  short: 'Steer a two-stage rocket through gravity and air', time: '1 weekend', level: 'Intermediate',
  color: '#f29d1c', icon: 'ascent',
  brief: `Orbit is about speed, not height: at 200 km you must be moving sideways at about 7.8 km/s or you fall back. A rocket climbs straight up to get out of the thick air, then tips over to build sideways speed. Tip too early and you crash; too late and you waste fuel fighting gravity. You'll write the physics models, then fly the rocket from Project 1 and tune its pitch program until it stays up.`,
  ap: "Newton's second law in 2D, gravitation, drag, vector components.",
  reqs: [
    ['REQ-2.1', 'Model gravity that weakens with altitude (inverse square)'],
    ['REQ-2.2', 'Model air density and aerodynamic drag'],
    ['REQ-2.3', 'Pitch program: vertical for 10 s, then tilt toward horizontal'],
    ['REQ-2.4', 'Reach an orbit whose lowest point (perigee) is above 120 km'],
  ],
  story: { title: 'Gravity turns', text: `Real launchers fly a "gravity turn": a small pitch kick seconds after liftoff, then gravity itself bends the path over while the rocket points along its velocity. This keeps sideways forces on the thin structure near zero while passing through max-Q, the moment of peak aerodynamic pressure, about a minute into flight.` },
  lib: String.raw`
def fly(pitch_fn, dt=0.5):
    """Flight simulator (provided). Uses YOUR gravity, air_density, drag and pitch_fn."""
    MU = 3.986004418e14; RE = 6371e3
    stages = [dict(prop=13030.0, dry=832.0, thrust=330e3, ve=3000.0),
              dict(prop=6000.0, dry=572.0, thrust=100e3, ve=4400.0)]
    pay = 1000.0
    x, y, vx, vy, t = 0.0, RE, 0.0, 0.0, 0.0
    st = 0; props = [s['prop'] for s in stages]
    path = []; maxq = 0; crashed = False; sep_t = None
    for i in range(6000):
        s = stages[st]
        m = pay + sum(stages[k]['dry'] + props[k] for k in range(st, 2))
        r = math.hypot(x, y); h = r - RE
        if h < -10:
            crashed = True; break
        ux, uy = x / r, y / r; ex, ey = uy, -ux
        th = math.radians(pitch_fn(t))
        T = s['thrust']
        tx = T * (math.cos(th) * ex + math.sin(th) * ux)
        ty = T * (math.cos(th) * ey + math.sin(th) * uy)
        v = math.hypot(vx, vy)
        D = drag(v, h) if v > 0 else 0.0
        q = 0.5 * air_density(h) * v * v; maxq = max(maxq, q)
        dx, dy = (-D * vx / v, -D * vy / v) if v > 0 else (0.0, 0.0)
        g = gravity(h)
        vx += ((tx + dx) / m - g * ux) * dt
        vy += ((ty + dy) / m - g * uy) * dt
        x += vx * dt; y += vy * dt; t += dt
        props[st] -= T / s['ve'] * dt
        if i % 4 == 0:
            path.append([round(t,1), round(x/1e3,2), round(y/1e3,2), round(h/1e3,2), round(v), st, round(100*props[st]/stages[st]['prop'],1)])
        if props[st] <= 0:
            if st == 0:
                st = 1; sep_t = t
            else:
                break
    r = math.hypot(x, y); v = math.hypot(vx, vy)
    if crashed or v == 0:
        return dict(ok=False, crashed=True, t=t, alt=0, v=0, perigee=-6371, apogee=0, maxq=maxq, path=path, sep=sep_t)
    eng = v*v/2 - MU/r; a = -MU/(2*eng); hv = x*vy - y*vx
    e = math.sqrt(max(0.0, 1 + 2*eng*hv*hv/MU**2))
    peri = (a*(1-e) - RE)/1e3; apo = (a*(1+e) - RE)/1e3 if e < 1 else 99999
    return dict(ok=peri >= 120, crashed=False, t=t, alt=(r-RE)/1e3, v=v, perigee=peri, apogee=apo, maxq=maxq, path=path, sep=sep_t)
`,
  steps: [
    { title: 'Gravity that weakens', phase: 'Model',
      lesson: `<p>Gravity follows an inverse-square law. At height <i>h</i> above a planet of radius R:</p>
<div class="eq">g(h) = g₀ · ( R / (R + h) )²</div>
<p>with g₀ = 9.81 m/s² and R = 6,371 km. At the International Space Station (400 km) gravity is still about 89% of surface gravity. Astronauts float because they are <i>falling</i>, not because gravity is gone.</p>
<p><b>Your task:</b> write <code>gravity(h)</code> with h in metres.</p>`,
      starter: String.raw`import math

G0 = 9.81          # m/s^2
R_EARTH = 6371e3   # m

def gravity(h):
    # TODO: inverse-square gravity at altitude h (metres)
    return G0

print(f"Gravity at the ISS (400 km): {gravity(400e3):.2f} m/s^2")
`,
      hints: ['Powers use <code>**</code>, so squaring is <code>** 2</code>.', 'Put the ratio in parentheses before squaring it: <code>(R_EARTH / (R_EARTH + h)) ** 2</code>', '<code>return G0 * (R_EARTH / (R_EARTH + h)) ** 2</code>'],
      test: String.raw`
f = fn('gravity')
expect(near(f(0), 9.81), "gravity(0) should be 9.81 m/s^2 at the surface.")
expect(near(f(400e3), 8.69, 0.005), f"gravity(400 km) gave {f(400e3):.3f}; expected about 8.69. Is the ratio squared?")
`},
    { title: 'Air density', phase: 'Model',
      lesson: `<p>Air pressure halves roughly every 5.9 km of height. We model density with an exponential and a <b>scale height</b> H = 8,500 m:</p>
<div class="eq">ρ(h) = 1.225 · e^(−h / H)</div>
<p>Above about 100 km there's so little air left that we can ignore it (this is roughly where "space" starts).</p>
<p><b>Your task:</b> write <code>air_density(h)</code>.</p>`,
      starter: String.raw`RHO0 = 1.225    # kg/m^3 at sea level
H_SCALE = 8500  # m

def air_density(h):
    # TODO
    return RHO0

for km in (0, 10, 30, 60, 100):
    print(f"{km:4d} km  {air_density(km * 1000):.2e} kg/m^3")
`,
      hints: ['Use <code>math.exp( ... )</code>.', 'The exponent is <code>-h / H_SCALE</code>. Don\'t forget the minus sign.', '<code>return RHO0 * math.exp(-h / H_SCALE)</code>'],
      test: String.raw`
f = fn('air_density')
expect(near(f(0), 1.225), "air_density(0) should be 1.225.")
expect(near(f(10000), 0.3772, 0.01), f"air_density(10 km) gave {f(10000):.4f}; expected about 0.377.")
expect(f(100000) < 1e-5, "At 100 km the density should be tiny. Check the minus sign in the exponent.")
`},
    { title: 'Drag force', phase: 'Model',
      lesson: `<p>Drag grows with the <b>square</b> of speed:</p>
<div class="eq">D = ½ · ρ · v² · C_D · A</div>
<p>Our rocket has a drag coefficient C_D = 0.3 and a frontal area A = 1.77 m² (1.5 m diameter). The product ½ρv² is called <b>dynamic pressure</b>, q. As the rocket climbs, v rises but ρ falls, so q peaks at a moment engineers call <b>max-Q</b>. The structure is designed for it.</p>
<p><b>Your task:</b> write <code>drag(v, h)</code>, returning newtons.</p>`,
      starter: String.raw`CD = 0.3
AREA = 1.77   # m^2

def drag(v, h):
    # TODO: 0.5 * rho * v^2 * CD * AREA, using your air_density(h)
    return 0

print(f"Drag at 300 m/s, 10 km: {drag(300, 10000)/1000:.1f} kN")
`,
      hints: ['Call your own function: <code>air_density(h)</code>.', 'Speed squared is <code>v ** 2</code>.', '<code>return 0.5 * air_density(h) * v ** 2 * CD * AREA</code>'],
      test: String.raw`
f = fn('drag')
expect(near(f(300, 10000), 9014, 0.01), f"drag(300, 10000) gave {f(300,10000):.0f} N; expected about 9,014 N.")
expect(near(f(600, 10000), 4 * f(300, 10000), 0.001), "Doubling the speed should give 4 times the drag. Is v squared?")
`},
    { title: 'Pitch program', phase: 'Model',
      lesson: `<p>The guidance computer tells the rocket which way to point. We measure the <b>pitch angle</b> from horizontal: 90° is straight up, 0° is flat.</p>
<p>Our program: hold 90° until <code>TILT_START</code> (10 s), then tilt at a steady rate until reaching <code>FINAL_ANGLE</code> at <code>TILT_END</code>, then hold that angle. Between the two times the angle is a straight line:</p>
<div class="eq">angle = 90 − (90 − FINAL_ANGLE) · (t − TILT_START) / (TILT_END − TILT_START)</div>
<p><b>Your task:</b> write <code>pitch_angle(t)</code> with three cases (<code>if / elif / else</code>). Then run it: the starter flies the rocket with a guess that doesn't reach orbit. On the Test bench you'll tune it until it does.</p>`,
      starter: String.raw`TILT_START = 10.0    # s
TILT_END = 400.0     # s   (you'll tune this on the test bench)
FINAL_ANGLE = 20.0   # degrees above horizontal

def pitch_angle(t):
    if t < TILT_START:
        return 90.0
    # TODO: elif t < TILT_END: return the straight-line angle
    # TODO: else: return FINAL_ANGLE
    return 90.0

result = fly(pitch_angle)
print(f"Burnout: {result['alt']:.0f} km up, {result['v']:.0f} m/s")
print(f"Perigee {result['perigee']:.0f} km -> {'ORBIT!' if result['ok'] else 'not orbit yet'}")
`,
      hints: ['Replace the last <code>return 90.0</code> with an <code>elif t &lt; TILT_END:</code> block and an <code>else:</code> block.', 'In the elif block: <code>return 90 - (90 - FINAL_ANGLE) * (t - TILT_START) / (TILT_END - TILT_START)</code>', 'In the else block: <code>return FINAL_ANGLE</code>'],
      test: String.raw`
f = fn('pitch_angle')
g = globals()
saved = (g['TILT_START'], g['TILT_END'], g['FINAL_ANGLE'])
try:
    g['TILT_START'], g['TILT_END'], g['FINAL_ANGLE'] = 10.0, 210.0, 10.0
    expect(near(f(5), 90), "Before TILT_START the rocket should point straight up (90).")
    expect(near(f(110), 50), f"Halfway through the tilt (t=110 with TILT_END=210, FINAL=10) the angle should be 50, got {f(110)}.")
    expect(near(f(300), 10), "After TILT_END the angle should stay at FINAL_ANGLE.")
    expect(near(f(210), 10, 0.02), "At exactly TILT_END the angle should equal FINAL_ANGLE.")
finally:
    g['TILT_START'], g['TILT_END'], g['FINAL_ANGLE'] = saved
`},
    { title: "Engineering check: where did the Δv go?", phase: 'Verify', rigor: true,
      written: "Explain, using impulse (J = FΔt = Δp), why thrusting for a long time while partly pointed upward costs Δv to gravity. Quote your LOSSES number, then say which uncertainty, drag or steering, you would spend money reducing and why.",
      lesson: `<p>Your rocket reached orbit, but how efficiently? Engineers keep a <b>Δv budget</b>: what the rocket equation says the vehicle could do in empty space, minus what it actually achieved. The difference is the <b>loss</b> to gravity, drag and steering.</p>
<p><b>1. Ideal Δv.</b> Apply the rocket equation to each stage and add them. The vehicle (inside <code>fly()</code>) is:</p>
<table class="reqs"><tr><td>Payload</td><td>1,000 kg</td></tr><tr><td>Stage 1</td><td>832 kg dry, 13,030 kg propellant, vₑ = 3,000 m/s</td></tr><tr><td>Stage 2</td><td>572 kg dry, 6,000 kg propellant, vₑ = 4,400 m/s</td></tr></table>
<p>Careful: stage 1 also lifts all of stage 2 and the payload.</p>
<p><b>2. Losses.</b> Fly your orbit design (TILT_END = 225 s, FINAL_ANGLE = 0°) and subtract its burnout speed from the ideal.</p>
<p><b>3. Sensitivity: two uncertainties.</b> Rerun with 10% more drag (CD = 0.33), then with the tilt ending 10% later. Record how far each moves the perigee, and put the originals back after each run. Which matters more to a launch team?</p>`,
      starter: String.raw`PAY = 1000.0
DRY1, PROP1, VE1 = 832.0, 13030.0, 3000.0
DRY2, PROP2, VE2 = 572.0, 6000.0, 4400.0

# TODO: full and empty mass for each stage, then the ideal delta-v of the whole rocket
IDEAL_DV = 0

TILT_END, FINAL_ANGLE = 225.0, 0.0
base = fly(pitch_angle)
LOSSES = 0      # TODO
print(f"Ideal {IDEAL_DV:.0f} m/s, achieved {base['v']:.0f} m/s, lost {LOSSES:.0f} m/s")

# TODO: set CD = 0.33, fly again, put CD back to 0.3; PERIGEE_SENS = new perigee - base perigee
PERIGEE_SENS = 0
# TODO: set TILT_END = 225 * 1.1, fly again, put it back; TILT_SENS = new perigee - base perigee
TILT_SENS = 0
print(f"10% more drag: {PERIGEE_SENS:+.0f} km.  Tilt ending 10% later: {TILT_SENS:+.0f} km")
`,
      hints: ["Stage 1 full mass is everything: <code>PAY + DRY1 + PROP1 + DRY2 + PROP2</code>; empty is that minus <code>PROP1</code>. Stage 2 full is <code>PAY + DRY2 + PROP2</code>.", "<code>IDEAL_DV = VE1 * math.log(m0_1 / mf_1) + VE2 * math.log(m0_2 / mf_2)</code> and <code>LOSSES = IDEAL_DV - base['v']</code>.", "<code>CD = 0.33</code>, <code>test = fly(pitch_angle)</code>, <code>CD = 0.3</code>, <code>PERIGEE_SENS = test['perigee'] - base['perigee']</code>; the same pattern for TILT_END."],
      test: String.raw`
expect(near(var('IDEAL_DV'), 9726, 0.002), f"IDEAL_DV is {IDEAL_DV:.0f}; expected about 9,726 m/s. Does stage 1's mass include stage 2 and the payload?")
expect(near(var('LOSSES'), 1908, 0.01), f"LOSSES is {LOSSES:.0f}; expected about 1,908 m/s.")
expect(abs(var('PERIGEE_SENS') - (-1)) < 5, f"PERIGEE_SENS is {PERIGEE_SENS:.0f} km; expected about -1 km. Did you put CD back after?")
expect(near(var('TILT_SENS'), -394, 0.03), f"TILT_SENS is {TILT_SENS:.0f} km; expected about -394 km.")
expect(CD == 0.3 and TILT_END == 225.0, "Put CD and TILT_END back to their original values after each test run.")
`},
  ],
  bench: { title: 'Launch to orbit', goal: 'Tune the pitch program until the perigee is above 120 km. The window is narrow; that is real.',
    controls: [
      { id: 'tilt_end', label: 'Tilt ends at (TILT_END)', min: 100, max: 500, step: 5, value: 400, fmt: v => v+' s' },
      { id: 'final', label: 'Final angle (FINAL_ANGLE)', min: -10, max: 30, step: 1, value: 20, fmt: v => v+'°' }] },
},

/* ───────────────────────── 3 ORBITS ───────────────────────── */
{
  id: 'orbits', patch: 'ORBIT RAISE', num: 3, file: 'orbits.py', title: 'Move a satellite to a higher orbit',
  short: 'Plan the two burns from low orbit to geostationary', time: '1 evening', level: 'Beginner',
  color: '#1e88e5', icon: 'orbit',
  brief: `Communication and weather satellites sit 35,786 km up, where one lap takes one sidereal day (23 h 56 min), so they hover over one spot. Rockets drop them much lower. You'll compute the Hohmann transfer: one burn stretches the circle into an ellipse that touches the high orbit, and a second burn at the top makes it round again.`,
  ap: 'Circular motion, universal gravitation, conservation of energy, Kepler\'s third law.',
  reqs: [
    ['REQ-3.1', 'Start in a circular parking orbit at 300 km'],
    ['REQ-3.2', 'End in a circular geostationary orbit at 35,786 km'],
    ['REQ-3.3', 'Report both burns (Δv) and the coast time between them'],
    ['REQ-3.4', 'Verify the final orbit period equals one sidereal day'],
  ],
  story: { title: 'Walter Hohmann, 1925', text: `A city engineer in Essen, Germany, Hohmann worked out the most fuel-efficient way to move between two circular orbits decades before any satellite existed. His 1925 book on reaching the planets described exactly the two-burn transfer you are about to compute, and it is still how missions to geostationary orbit and Mars are planned.` },
  steps: [
    { title: 'Circular orbit speed', phase: 'Model',
      lesson: `<p>In a circular orbit, gravity supplies exactly the centripetal force: <i>GMm/r² = mv²/r</i>. Solve for v:</p>
<div class="eq">v = √(μ / r)</div>
<p>Engineers lump G·M into one number, <b>μ</b> (mu). For Earth μ = 3.986×10¹⁴ m³/s². Here <i>r</i> is measured from Earth's <b>centre</b>, so add Earth's radius (6,378 km) to the altitude.</p>
<p><b>Your task:</b> write <code>circular_speed(r)</code>.</p>`,
      starter: String.raw`import math

MU = 3.986004418e14   # m^3/s^2
R_EARTH = 6378e3      # m (equatorial)

def circular_speed(r):
    # TODO
    return 0

r_leo = R_EARTH + 300e3
print(f"Speed at 300 km: {circular_speed(r_leo)/1000:.2f} km/s")
`,
      hints: ['You need a square root: <code>math.sqrt</code>.', '<code>return math.sqrt(MU / r)</code>'],
      test: String.raw`
f = fn('circular_speed')
expect(near(f(6678e3), 7725.8, 0.002), f"circular_speed(6678 km) gave {f(6678e3):.1f} m/s; expected about 7,725.8.")
`},
    { title: 'The vis-viva equation', phase: 'Model',
      lesson: `<p>On an <b>ellipse</b> the speed changes: fastest at the low point (perigee), slowest at the high point (apogee). Energy conservation gives the <b>vis-viva</b> equation:</p>
<div class="eq">v = √( μ · (2/r − 1/a) )</div>
<p><i>a</i> is the <b>semi-major axis</b>, half the ellipse's longest width. For a transfer between radii r₁ and r₂, a = (r₁ + r₂)/2. Check: if r = a (a circle), vis-viva gives √(μ/r). It matches.</p>
<p><b>Your task:</b> write <code>vis_viva(r, a)</code>.</p>`,
      starter: String.raw`def vis_viva(r, a):
    # TODO
    return 0

r1 = R_EARTH + 300e3
r2 = R_EARTH + 35786e3
a = (r1 + r2) / 2
print(f"Transfer orbit: {vis_viva(r1, a):.0f} m/s at perigee, {vis_viva(r2, a):.0f} m/s at apogee")
`,
      hints: ['Inside the square root: <code>MU * (2 / r - 1 / a)</code>', '<code>return math.sqrt(MU * (2 / r - 1 / a))</code>'],
      test: String.raw`
f = fn('vis_viva')
expect(near(f(6678e3, 6678e3), 7725.8, 0.002), "vis_viva(r, r) should equal circular speed.")
expect(near(f(6678e3, 24571e3), 10151.6, 0.002), f"Perigee speed on the GEO transfer should be about 10,152 m/s; you got {f(6678e3, 24571e3):.0f}.")
`},
    { title: 'Plan the Hohmann transfer', phase: 'Model',
      lesson: `<p>The mission plan:</p>
<ol><li><b>Burn 1</b> at r₁: speed up from circular speed to the transfer ellipse's perigee speed.</li>
<li><b>Coast</b> half an ellipse: by Kepler's third law, T = 2π√(a³/μ), so half is <b>π√(a³/μ)</b>.</li>
<li><b>Burn 2</b> at r₂: speed up from the ellipse's apogee speed to circular speed at r₂.</li></ol>
<p><b>Your task:</b> write <code>hohmann(alt1_km, alt2_km)</code> that returns three numbers: <code>dv1</code> (m/s), <code>dv2</code> (m/s) and <code>coast_hours</code>. Python returns several values with commas: <code>return dv1, dv2, coast_hours</code>.</p>`,
      starter: String.raw`def hohmann(alt1_km, alt2_km):
    r1 = R_EARTH + alt1_km * 1000
    r2 = R_EARTH + alt2_km * 1000
    a = (r1 + r2) / 2
    # TODO: dv1 = transfer speed at r1 minus circular speed at r1
    # TODO: dv2 = circular speed at r2 minus transfer speed at r2
    # TODO: coast_hours = pi * sqrt(a^3 / MU), converted from seconds to hours
    dv1 = dv2 = coast_hours = 0
    return dv1, dv2, coast_hours

dv1, dv2, hrs = hohmann(300, 35786)
print(f"Burn 1: {dv1/1000:.3f} km/s   Burn 2: {dv2/1000:.3f} km/s   Coast: {hrs:.2f} h")
print(f"Total delta-v: {(dv1 + dv2)/1000:.2f} km/s")
`,
      hints: ['<code>dv1 = vis_viva(r1, a) - circular_speed(r1)</code>', '<code>dv2 = circular_speed(r2) - vis_viva(r2, a)</code>', '<code>coast_hours = math.pi * math.sqrt(a ** 3 / MU) / 3600</code>. Delete the <code>dv1 = dv2 = coast_hours = 0</code> line.'],
      test: String.raw`
f = fn('hohmann')
out = f(300, 35786)
expect(isinstance(out, tuple) and len(out) == 3, "hohmann() should return three values: dv1, dv2, coast_hours.")
d1, d2, h = out
expect(near(d1, 2425.8, 0.003), f"dv1 is {d1:.1f} m/s; expected about 2,425.8 m/s.")
expect(near(d2, 1466.8, 0.003), f"dv2 is {d2:.1f} m/s; expected about 1,466.8 m/s. Is it circular speed minus transfer speed at r2?")
expect(near(h, 5.275, 0.003), f"coast_hours is {h:.3f}; expected about 5.275 h. Did you divide seconds by 3600?")
`},
    { title: 'Verify against a known answer', phase: 'Verify',
      lesson: `<p><b>Verification</b> means checking your model against something you already know is true. We know geostationary orbit takes one <b>sidereal day</b>: 23 h 56 min ≈ 23.93 h (Earth's rotation measured against the stars).</p>
<p><b>Your task:</b> write <code>period_hours(alt_km)</code> for a circular orbit using Kepler's third law, T = 2π√(r³/μ). Then set <code>GEO_PERIOD</code> to its value at 35,786 km. If it isn't 23.93 h, something in your model is wrong, even if the code runs.</p>`,
      starter: String.raw`def period_hours(alt_km):
    r = R_EARTH + alt_km * 1000
    # TODO
    return 0

GEO_PERIOD = period_hours(35786)
print(f"GEO period: {GEO_PERIOD:.3f} h (target 23.934 h)")
print(f"ISS period: {period_hours(420) * 60:.1f} min")
`,
      hints: ['It is the same shape as your coast time, but a full lap (2π) and with r instead of a.', '<code>return 2 * math.pi * math.sqrt(r ** 3 / MU) / 3600</code>'],
      test: String.raw`
f = fn('period_hours')
expect(near(var('GEO_PERIOD'), 23.934, 0.002), f"GEO_PERIOD is {GEO_PERIOD:.3f} h; it should be about 23.934 h.")
expect(near(f(420) * 60, 92.8, 0.01), "The ISS period should be about 93 minutes.")
`},
    { title: "Engineering check: conservation laws", phase: 'Verify', rigor: true,
      written: "Show your algebra: derive v = √(GM/r) for a circular orbit from GMm/r² = mv²/r. Then use energy conservation to explain why the satellite slows down as it coasts up to apogee.",
      lesson: `<p>Your Hohmann numbers matched the answer key, but an answer key is not physics. Real verification asks: does the model obey laws we know are true?</p>
<p><b>1. Derive circular speed (written, below).</b> Start from Newton's second law with gravity as the centripetal force, GMm/r² = mv²/r, and solve for v.</p>
<p><b>2. Energy is conserved.</b> Away from the engines, the energy per kilogram on the transfer orbit, E = v²/2 − μ/r, must be the same at perigee and apogee.</p>
<p><b>3. Kepler's second law.</b> At perigee and apogee the velocity is perpendicular to the radius, so the speed × distance product, h = v·r, must also match.</p>
<p><b>4. Sensitivity.</b> Engines are never perfect. If burn 1 is 1% short, where does the apogee land? Rearrange vis-viva to find a from the speed: <span class="eq-inline">a = 1 / (2/r − v²/μ)</span>. Then apogee = 2a − r₁.</p>`,
      starter: String.raw`r1 = R_EARTH + 300e3
r2 = R_EARTH + 35786e3
a = (r1 + r2) / 2
vp = vis_viva(r1, a)
va = vis_viva(r2, a)

ENERGY_P = 0   # TODO: energy per kg at perigee
ENERGY_A = 0   # TODO: energy per kg at apogee
H_P = 0        # TODO: speed x distance at perigee
H_A = 0        # TODO: speed x distance at apogee
print(f"Energy: {ENERGY_P:.0f} vs {ENERGY_A:.0f} J/kg    h: {H_P:.4e} vs {H_A:.4e}")

dv1, dv2, hrs = hohmann(300, 35786)
v_short = circular_speed(r1) + 0.99 * dv1
# TODO: a_short from the rearranged vis-viva, then how far below r2 the apogee lands, in km
APOGEE_MISS_KM = 0
print(f"A burn 1% short lands {APOGEE_MISS_KM:,.0f} km below GEO")
`,
      hints: ["<code>ENERGY_P = vp ** 2 / 2 - MU / r1</code>, and the same at apogee with va and r2.", "<code>H_P = vp * r1</code>, <code>H_A = va * r2</code>.", "<code>a_short = 1 / (2 / r1 - v_short ** 2 / MU)</code> then <code>APOGEE_MISS_KM = (r2 - (2 * a_short - r1)) / 1000</code>"],
      test: String.raw`
expect(var('ENERGY_P') != 0, "ENERGY_P is still 0.")
expect(near(ENERGY_P, ENERGY_A, 1e-6), "Energy at perigee and apogee should be identical. Check v**2 / 2 - MU / r.")
expect(near(ENERGY_P, -MU / (2 * a), 1e-6), "The energy should also equal -MU / (2a). Check your signs.")
expect(near(var('H_P'), var('H_A'), 1e-6) and H_P > 1e10, "Speed x distance should be the same at both ends, about 6.78e10.")
expect(near(var('APOGEE_MISS_KM'), 1429, 0.02), f"APOGEE_MISS_KM is {APOGEE_MISS_KM:.0f}; expected about 1,429 km.")
`},
  ],
  bench: { title: 'Fly the transfer', goal: 'Fly the 300 km → 35,786 km mission with your numbers. The satellite must arrive on the target orbit and the period check must pass.',
    controls: [
      { id: 'alt1', label: 'Start altitude', min: 200, max: 2000, step: 50, value: 300, fmt: v => v+' km' },
      { id: 'alt2', label: 'Target altitude', min: 2000, max: 42000, step: 1, value: 35786, fmt: v => v.toLocaleString()+' km' }] },
},

/* ───────────────────────── 4 REENTRY ───────────────────────── */
{
  id: 'reentry', patch: 'REENTRY', num: 4, file: 'reentry.py', title: 'Bring a capsule back to Earth',
  short: 'Find the entry corridor crews can survive', time: '1 evening', level: 'Intermediate',
  color: '#c0392b', icon: 'capsule',
  brief: `A capsule hits the top of the atmosphere at about 27,000 km/h. Air braking slows it down but turns that energy into crushing deceleration and extreme heat. Come in too steep and the g-force can kill the crew; too shallow and the capsule spends longer heating up (and, for a lifting capsule, may skip back out to space). You'll write a time-step simulation of a ballistic capsule and find the safe entry corridor.`,
  ap: "Newton's second law, work-energy, numerical integration (Euler's method).",
  reqs: [
    ['REQ-4.1', 'Entry at 120 km altitude, 7,500 m/s'],
    ['REQ-4.2', 'Ballistic coefficient β = 350 kg/m² (no lift)'],
    ['REQ-4.3', 'Peak deceleration ≤ 12 g for a seated crew'],
    ['REQ-4.4', 'Entry angle ≥ 2° to stay inside the corridor'],
  ],
  story: { title: 'Columbia, 2003', text: `During launch, a piece of foam insulation struck Columbia's left wing and damaged its reinforced carbon-carbon heat shield. Sixteen days later, on reentry, superheated air entered the wing and the orbiter broke apart, killing all seven crew. The heating you'll model is why every square centimetre of a thermal protection system is treated as flight-critical.` },
  steps: [
    { title: 'The atmosphere, again', phase: 'Model',
      lesson: `<p>Reentry engineers use a slightly different scale height for the upper atmosphere, <b>H = 7,200 m</b>:</p>
<div class="eq">ρ(h) = 1.225 · e^(−h / 7200)</div>
<p><b>Your task:</b> write <code>density(h)</code>. (You've done this before. Reusing proven pieces is good engineering.)</p>`,
      starter: String.raw`import math

G0 = 9.81
R_EARTH = 6371e3

def density(h):
    # TODO
    return 0

print(f"Density at 60 km: {density(60e3):.2e} kg/m^3")
`,
      hints: ['Same as Project 2 but with 7200.', '<code>return 1.225 * math.exp(-h / 7200)</code>'],
      test: String.raw`
f = fn('density')
expect(near(f(0), 1.225), "density(0) should be 1.225.")
expect(near(f(60e3), 1.225*math.exp(-60e3/7200), 0.005), "density(60 km) is off. Is the scale height 7200?")
`},
    { title: 'Braking and heating', phase: 'Model',
      lesson: `<p>Drag deceleration is drag divided by mass. Engineers fold mass, drag coefficient and area into the <b>ballistic coefficient</b> β = m / (C_D·A). A heavy, small capsule (high β) dives deeper before slowing.</p>
<div class="eq">a_drag = ½ · ρ · v² / β</div>
<p>Heating at the nose follows the <b>Sutton-Graves</b> relation, where R_n is the nose radius (2 m for our capsule):</p>
<div class="eq">q̇ = 1.74×10⁻⁴ · √(ρ / R_n) · v³ &nbsp;&nbsp;(W/m²)</div>
<p>Notice the <b>v³</b>. Going 10% faster means 33% more heating.</p>
<p><b>Your task:</b> write both functions.</p>`,
      starter: String.raw`R_NOSE = 2.0   # m

def drag_decel(v, h, beta):
    # TODO: deceleration in m/s^2
    return 0

def heat_flux(v, h):
    # TODO: Sutton-Graves, in W/m^2
    return 0

print(f"At 60 km, 7 km/s: {drag_decel(7000, 60e3, 350)/G0:.1f} g, {heat_flux(7000, 60e3)/1e6:.2f} MW/m^2")
`,
      hints: ['<code>return 0.5 * density(h) * v ** 2 / beta</code>', 'For heating: <code>math.sqrt(density(h) / R_NOSE)</code> times <code>v ** 3</code> times 1.74e-4.', '<code>return 1.74e-4 * math.sqrt(density(h) / R_NOSE) * v ** 3</code>'],
      test: String.raw`
f = fn('drag_decel'); q = fn('heat_flux')
ref = 0.5 * 1.225*math.exp(-60e3/7200) * 7000**2 / 350
expect(near(f(7000, 60e3, 350), ref, 0.005), f"drag_decel(7000, 60 km, 350) gave {f(7000,60e3,350):.2f}; expected {ref:.2f} m/s^2.")
refq = 1.74e-4 * math.sqrt(1.225*math.exp(-60e3/7200)/2.0) * 7000**3
expect(near(q(7000, 60e3), refq, 0.005), f"heat_flux(7000, 60 km) gave {q(7000,60e3):.0f}; expected {refq:.0f} W/m^2. Is v cubed?")
`},
    { title: 'Step through time', phase: 'Model',
      lesson: `<p>There's no simple formula for the whole descent, so we <b>simulate</b>: cut time into small slices (dt = 0.05 s) and in each slice update speed, flight angle and height. It's the kinematics you already know, v<sub>new</sub> = v<sub>old</sub> + a·Δt, repeated thousands of times. This is <b>Euler's method</b>, the heart of every flight simulator.</p>
<p>γ (gamma) is the flight path angle, negative when descending. Each step:</p>
<ul><li><b>Speed:</b> Δv = (−a_drag − g·sin γ)·Δt &nbsp;<i>(drag slows it; the downhill part of gravity speeds it up)</i></li>
<li><b>Angle:</b> Δγ = (−g·cos γ / v + v·cos γ / (R + h))·Δt &nbsp;<i>(gravity bends the path down; Earth's curve "falls away")</i></li>
<li><b>Height:</b> Δh = v·sin γ·Δt &nbsp;<i>(the vertical component of velocity)</i></li></ul>
<p><b>Your task:</b> fill in the three update lines. The loop is already written and stops when the capsule slows to parachute speed or reaches the ground.</p>`,
      starter: String.raw`def simulate(gamma_deg, beta=350, v0=7500.0, h0=120e3, dt=0.05):
    v = v0
    gamma = math.radians(-abs(gamma_deg))
    h = h0
    t = 0.0
    max_g = peak_heat = heat_load = 0.0
    track = []
    for step in range(200000):
        a = drag_decel(v, h, beta)
        g = G0 * (R_EARTH / (R_EARTH + h)) ** 2
        # TODO: update v, gamma and h for this time step, e.g.  v = v + (rate) * dt
        t += dt
        max_g = max(max_g, a / G0)
        q = heat_flux(v, h)
        peak_heat = max(peak_heat, q)
        heat_load += q * dt
        if step % 20 == 0:
            track.append([round(t, 1), round(h / 1000, 2), round(v), round(a / G0, 2), round(q / 1e6, 3)])
        if h <= 0 or v < 150:
            break
    return dict(max_g=max_g, peak_heat=peak_heat, heat_load=heat_load, time=t, track=track)

r = simulate(6)
print(f"6 deg entry: {r['max_g']:.1f} g peak, {r['peak_heat']/1e6:.2f} MW/m^2 peak, {r['time']:.0f} s")
`,
      hints: ['Speed: <code>v = v + (-a - g * math.sin(gamma)) * dt</code>', 'Angle: <code>gamma = gamma + (-g * math.cos(gamma) / v + v * math.cos(gamma) / (R_EARTH + h)) * dt</code>', 'Height: <code>h = h + v * math.sin(gamma) * dt</code>. All three go where the TODO is, indented 8 spaces.'],
      test: String.raw`
f = fn('simulate')
r = f(20)
expect(r['time'] < 3000, "The simulation ran to the step limit without landing. Is h being updated?")
expect(near(r['max_g'], 52.6, 0.03), f"A 20 deg entry should peak near 52.6 g; you got {r['max_g']:.1f} g. Check the signs in your update lines.")
r6 = f(6)
expect(near(r6['max_g'], 18.1, 0.03), f"A 6 deg entry should peak near 18.1 g; you got {r6['max_g']:.1f} g.")
`},
    { title: 'Map the corridor', phase: 'Trade study',
      lesson: `<p>Sweep entry angles from 1° to 30° and record peak g and total heat load for each. You'll see the trade-off that shapes every capsule:</p>
<ul><li>Steep: short, violent, high peak heating.</li><li>Shallow: gentle, but a long soak that puts more total heat into the shield.</li></ul>
<p><b>Your task:</b> loop over the angles, and set <code>STEEPEST_SAFE</code> to the largest angle whose peak deceleration is ≤ 12 g.</p>`,
      starter: String.raw`STEEPEST_SAFE = None
print(" angle   peak g   heat load (MJ/m^2)")
for angle in range(1, 31):
    r = simulate(angle)
    print(f"{angle:5d}   {r['max_g']:6.1f}   {r['heat_load']/1e6:8.0f}")
    # TODO: if this angle keeps max_g <= 12, remember it in STEEPEST_SAFE

print("Steepest safe entry:", STEEPEST_SAFE, "degrees")
`,
      hints: ['Use <code>if r[\'max_g\'] &lt;= 12:</code>', 'Inside the if: <code>STEEPEST_SAFE = angle</code>. Because the loop goes up, the last one saved is the steepest.'],
      test: String.raw`
expect(var('STEEPEST_SAFE') == 3, f"STEEPEST_SAFE is {STEEPEST_SAFE}; with a 12 g limit it should be 3 degrees.")
`},
    { title: "Engineering check: trust but verify", phase: 'Verify', rigor: true,
      written: "Your simulation and the Allen–Eggers formula differ by about 5%. Name two things the simulation includes that the hand formula leaves out. Then explain why β changes where the peak happens but barely changes how big it is.",
      lesson: `<p>A simulation can run perfectly and still be wrong. Three checks every simulation engineer runs:</p>
<p><b>1. Compare with a hand formula.</b> In 1953, NASA engineers Allen and Eggers found an algebra formula for the peak deceleration of a ballistic capsule (in g's), where e ≈ 2.718:</p>
<div class="eq">n_max = V² · sin γ / (2 · e · g · H)</div>
<p>Compute it for 20° and compare with your simulation. A few percent apart is good. Ten times apart means a bug.</p>
<p><b>2. Time-step test.</b> Euler's method is an approximation. Rerun at half the time step (dt = 0.025). If the answer barely changes, your step is small enough.</p>
<p><b>3. Sensitivity.</b> Make the capsule 10% denser (β = 385) and rerun the 3° entry. Look at the hand formula first and predict the result: β doesn't appear in it.</p>`,
      starter: String.raw`V0, H_SCALE = 7500.0, 7200.0

# TODO: the Allen-Eggers peak g for a 20 degree entry (math.e is e; use math.radians for the angle)
HAND_G_20 = 0
SIM_G_20 = simulate(20)['max_g']
PERCENT_DIFF = 0   # TODO: (sim - hand) / hand * 100
print(f"Hand formula {HAND_G_20:.1f} g, simulation {SIM_G_20:.1f} g, difference {PERCENT_DIFF:.1f}%")

# TODO: rerun 20 degrees with dt=0.025; DT_CHANGE = percent change in peak g
DT_CHANGE = 0
print(f"Halving the time step changes peak g by {DT_CHANGE:.2f}%")

# TODO: BETA_SENS = peak g at 3 deg with beta=385 minus peak g at 3 deg with beta=350
BETA_SENS = 0
print(f"10% higher beta changes peak g by {BETA_SENS:+.2f} g")
`,
      hints: ["<code>HAND_G_20 = V0 ** 2 * math.sin(math.radians(20)) / (2 * math.e * G0 * H_SCALE)</code>", "<code>fine = simulate(20, dt=0.025)['max_g']</code> then <code>DT_CHANGE = abs(fine - SIM_G_20) / SIM_G_20 * 100</code>", "<code>BETA_SENS = simulate(3, beta=385)['max_g'] - simulate(3)['max_g']</code>"],
      test: String.raw`
expect(near(var('HAND_G_20'), 50.1, 0.01), f"HAND_G_20 is {HAND_G_20:.2f}; expected about 50.1 g. The formula already gives g's: don't divide by g again.")
expect(abs(var('PERCENT_DIFF') - 5.0) < 0.5, f"PERCENT_DIFF is {PERCENT_DIFF:.2f}; expected about 5%.")
expect(0 < var('DT_CHANGE') < 1, f"DT_CHANGE is {DT_CHANGE}; it should be a small positive percent (about 0.1%).")
expect(abs(var('BETA_SENS')) < 0.3 and BETA_SENS != 0, f"BETA_SENS is {BETA_SENS}; expected a tiny change of about +0.02 g.")
`},
  ],
  bench: { title: 'Entry corridor', goal: 'Fly an entry that keeps peak deceleration at or below 12 g with an entry angle of at least 2°.',
    controls: [
      { id: 'angle', label: 'Entry angle', min: 1, max: 30, step: 0.5, value: 20, fmt: v => v+'°' },
      { id: 'beta', label: 'Ballistic coefficient β', min: 150, max: 700, step: 10, value: 350, fmt: v => v+' kg/m²' }] },
},

/* ───────────────────────── 5 NOZZLE ───────────────────────── */
{
  id: 'nozzle', patch: 'NOZZLE', num: 5, file: 'nozzle.py', title: 'Design a rocket engine nozzle',
  short: 'Shape the bell for sea level or for space', time: '1 evening', level: 'Beginner',
  color: '#8e44ad', icon: 'nozzle',
  brief: `The bell on a rocket engine turns hot, slow gas into a fast jet. Its shape, set by the area ratio ε (exit area ÷ throat area), decides how far the gas expands. The best bell has the exhaust leave at the same pressure as the surrounding air, which is why sea-level engines have short bells and vacuum engines have huge ones. You'll model the flow and design a sea-level engine.`,
  ap: 'Pressure and force, conservation of energy, ideal gas law.',
  reqs: [
    ['REQ-5.1', 'Chamber: 7 MPa, 3,500 K, γ = 1.2, throat area 0.05 m²'],
    ['REQ-5.2', 'Compute thrust at any area ratio and outside pressure'],
    ['REQ-5.3', 'Sea-level engine: maximize thrust at 101.3 kPa'],
    ['REQ-5.4', 'No flow separation at sea level (exit pressure ≥ 40% of ambient)'],
  ],
  story: { title: 'Two Merlins', text: `SpaceX flies nearly the same engine twice on Falcon 9. The sea-level Merlin 1D has an area ratio of about 16:1. The upper-stage Merlin Vacuum has about 165:1 and a nozzle extension so large it would be destroyed by flow separation if fired at sea level. Same chamber, different bells, each matched to where it works.` },
  steps: [
    { title: 'Area ratio and Mach number', phase: 'Model',
      lesson: `<p>In a nozzle, gas reaches the speed of sound (Mach 1) exactly at the narrowest point, the <b>throat</b>. After that, a <i>widening</i> channel makes supersonic gas go faster. The area ratio needed for Mach number M is:</p>
<div class="eq">A/A* = (1/M) · [ (2/(γ+1)) · (1 + (γ−1)/2 · M²) ] ^ ((γ+1) / (2(γ−1)))</div>
<p>γ (gamma) = 1.2 is the ratio of specific heats for hot rocket exhaust.</p>
<p><b>Your task:</b> write <code>area_ratio(M)</code>. Long formulas are easier in pieces, so the starter splits it into <code>base</code> and <code>power</code>.</p>`,
      starter: String.raw`import math

GAMMA = 1.2
P_CHAMBER = 7e6      # Pa
T_CHAMBER = 3500     # K
R_GAS = 8314 / 22    # J/(kg K), exhaust molar mass 22 g/mol
A_THROAT = 0.05      # m^2

def area_ratio(M):
    g = GAMMA
    base = 0     # TODO: (2 / (g + 1)) * (1 + (g - 1) / 2 * M ** 2)
    power = 0    # TODO: (g + 1) / (2 * (g - 1))
    return (1 / M) * base ** power

print(f"Mach 3 needs an area ratio of {area_ratio(3):.2f}")
`,
      hints: ['Copy the expressions from the comments into place of the zeros.', 'Check: <code>area_ratio(1)</code> should be exactly 1 (the throat).'],
      test: String.raw`
f = fn('area_ratio')
expect(near(f(1.0), 1.0, 0.001), f"area_ratio(1) should be 1 (that's the throat); got {f(1.0)}.")
expect(near(f(2.0), 1.8837, 0.002), f"area_ratio(2) gave {f(2.0):.4f}; expected 1.8837.")
`},
    { title: 'Find the exit Mach number', phase: 'Model',
      lesson: `<p>We know ε and want M, but the formula goes the other way and can't be rearranged. Engineers solve it with <b>bisection</b>: guess the middle of a range, check, and throw away the half that can't contain the answer. 60 halvings pin it to 15+ digits.</p>
<p>If <code>area_ratio(mid)</code> is <i>smaller</i> than the target ε, the answer must be a higher Mach number, so move <code>lo</code> up. Otherwise move <code>hi</code> down.</p>
<p><b>Your task:</b> write the decision inside the loop.</p>`,
      starter: String.raw`def exit_mach(eps):
    lo, hi = 1.0, 20.0
    for i in range(60):
        mid = (lo + hi) / 2
        # TODO: if area_ratio(mid) < eps, the answer is above mid: lo = mid
        #       else: hi = mid
    return (lo + hi) / 2

print(f"Area ratio 10 -> Mach {exit_mach(10):.3f}")
`,
      hints: ['You need an <code>if</code> / <code>else</code> inside the loop, indented 8 spaces.', '<code>if area_ratio(mid) &lt; eps:</code> then <code>lo = mid</code>; <code>else:</code> then <code>hi = mid</code>.'],
      test: String.raw`
f = fn('exit_mach')
expect(near(f(10), 3.2783, 0.002), f"exit_mach(10) gave {f(10):.4f}; expected about 3.278. Are lo and hi swapped?")
expect(near(area_ratio(f(40)), 40, 0.001), "exit_mach(40) should give a Mach number whose area ratio is 40.")
`},
    { title: 'Exit pressure and speed', phase: 'Model',
      lesson: `<p>As gas speeds up it gets colder and its pressure drops (energy conservation: thermal energy becomes kinetic energy). For isentropic flow:</p>
<div class="eq">p_e = p_c · (1 + (γ−1)/2 · M²) ^ (−γ/(γ−1))</div>
<div class="eq">v_e = √( 2γ/(γ−1) · R · T_c · [1 − (p_e/p_c)^((γ−1)/γ)] )</div>
<p><b>Your task:</b> write <code>exit_pressure(M)</code> and <code>exit_velocity(pe)</code>.</p>`,
      starter: String.raw`def exit_pressure(M):
    g = GAMMA
    # TODO
    return 0

def exit_velocity(pe):
    g = GAMMA
    # TODO
    return 0

M = exit_mach(10)
pe = exit_pressure(M)
print(f"eps = 10: exit pressure {pe/1000:.1f} kPa, exhaust {exit_velocity(pe):.0f} m/s")
`,
      hints: ['<code>return P_CHAMBER * (1 + (g - 1) / 2 * M ** 2) ** (-g / (g - 1))</code>', '<code>return math.sqrt(2 * g / (g - 1) * R_GAS * T_CHAMBER * (1 - (pe / P_CHAMBER) ** ((g - 1) / g)))</code>', 'Watch the parentheses around the exponents; Python needs them.'],
      test: String.raw`
P = fn('exit_pressure'); V = fn('exit_velocity')
pe = P(exit_mach(10))
expect(near(pe, 87761, 0.005), f"Exit pressure at eps=10 is {pe:.0f} Pa; expected about 87,760 Pa.")
expect(near(V(pe), 2867.4, 0.003), f"Exit velocity is {V(pe):.0f} m/s; expected about 2,867 m/s.")
`},
    { title: 'Thrust and the best bell', phase: 'Trade study',
      lesson: `<p>Thrust has two parts: the momentum of the jet, plus a pressure term on the exit area A_e = ε·A*:</p>
<div class="eq">F = ṁ · v_e + (p_e − p_a) · A_e</div>
<p>If the exhaust leaves above outside pressure (p_e &gt; p_a, <b>under-expanded</b>), you wasted expansion. If below (<b>over-expanded</b>), outside air pushes back on the bell. The mass flow ṁ is fixed by the throat; the function <code>mass_flow()</code> is given.</p>
<p><b>Your task:</b> write <code>thrust(eps, pa)</code>, then sweep ε from 2 to 199 at sea level (101,325 Pa) and set <code>BEST_SEA_LEVEL_EPS</code>. Look at the exit pressure of your best design. What do you notice?</p>`,
      starter: String.raw`def mass_flow():
    g = GAMMA
    return A_THROAT * P_CHAMBER / math.sqrt(T_CHAMBER) * math.sqrt(g / R_GAS) * ((g + 1) / 2) ** (-(g + 1) / (2 * (g - 1)))

def thrust(eps, pa):
    M = exit_mach(eps)
    pe = exit_pressure(M)
    ve = exit_velocity(pe)
    # TODO: return mass_flow() * ve + (pe - pa) * eps * A_THROAT
    return 0

SEA_LEVEL = 101325
BEST_SEA_LEVEL_EPS = None
best_F = 0
for eps in range(2, 200):
    F = thrust(eps, SEA_LEVEL)
    # TODO: keep the eps with the largest thrust

print(f"Best sea-level area ratio: {BEST_SEA_LEVEL_EPS}  ({best_F/1000:.0f} kN)")
print(f"In vacuum the same engine makes {thrust(BEST_SEA_LEVEL_EPS, 0)/1000:.0f} kN")
`,
      hints: ['Copy the formula from the comment into the return line.', 'In the loop: <code>if F &gt; best_F:</code> then save <code>best_F = F</code> and <code>BEST_SEA_LEVEL_EPS = eps</code>.'],
      test: String.raw`
f = fn('thrust')
expect(near(f(8, 101325), 559100, 0.005), f"thrust(8, sea level) gave {f(8,101325)/1000:.1f} kN; expected about 559 kN.")
expect(near(f(80, 0), 678000, 0.005), "Vacuum thrust at eps=80 should be about 678 kN.")
expect(var('BEST_SEA_LEVEL_EPS') == 9, f"BEST_SEA_LEVEL_EPS is {BEST_SEA_LEVEL_EPS}; the best sea-level bell is eps = 9.")
`},
    { title: "Engineering check: where the thrust comes from", phase: 'Verify', rigor: true,
      written: "Use Newton's second and third laws to explain how throwing exhaust backward pushes the rocket forward. Then explain, with your PRES_40 number, why a too-big bell loses thrust at sea level.",
      lesson: `<p>Thrust has two parts, and splitting them shows why bell size matters:</p>
<div class="eq">F = ṁ·vₑ (momentum) + (pₑ − pₐ)·Aₑ (pressure)</div>
<p>The momentum term is Newton's second law: each second the engine throws ṁ kilograms backward at vₑ, so it pushes on the gas with force ṁvₑ, and by Newton's third law the gas pushes back on the engine.</p>
<p><b>1. Split the thrust</b> for your best bell (ε = 9) and the big bell (ε = 40) at sea level. Which part changes sign?</p>
<p><b>2. The design rule.</b> Check that your best bell's exit pressure is within 1% of air pressure. That's the "ideal expansion" rule, now verified by your own numbers.</p>
<p><b>3. Sensitivity.</b> Raise chamber pressure 10% (P_CHAMBER = 7.7e6), find the new best sea-level ε, then put it back.</p>`,
      starter: String.raw`def thrust_parts(eps, pa):
    M = exit_mach(eps)
    pe = exit_pressure(M)
    momentum = 0   # TODO
    pressure = 0   # TODO
    return momentum, pressure, pe

MOM_9, PRES_9, pe9 = thrust_parts(9, SEA_LEVEL)
MOM_40, PRES_40, pe40 = thrust_parts(40, SEA_LEVEL)
PE_RATIO_BEST = 0   # TODO: pe9 / SEA_LEVEL
print(f"eps 9:  momentum {MOM_9/1000:.1f} kN + pressure {PRES_9/1000:.1f} kN")
print(f"eps 40: momentum {MOM_40/1000:.1f} kN + pressure {PRES_40/1000:.1f} kN")

# TODO: P_CHAMBER = 7.7e6, find the eps from 2 to 199 with the most sea-level thrust, then P_CHAMBER = 7e6
BEST_EPS_HIGH_PC = None
print(f"With 10% more chamber pressure the best sea-level eps is {BEST_EPS_HIGH_PC}")
`,
      hints: ["<code>momentum = mass_flow() * exit_velocity(pe)</code> and <code>pressure = (pe - pa) * eps * A_THROAT</code>.", "Reuse your sweep loop from step 4 between the two P_CHAMBER lines, or: <code>BEST_EPS_HIGH_PC = max(range(2, 200), key=lambda e: thrust(e, SEA_LEVEL))</code>", "Don't forget <code>P_CHAMBER = 7e6</code> afterward."],
      test: String.raw`
expect(near(var('MOM_9'), 559700, 0.003), f"MOM_9 is {MOM_9/1000:.1f} kN; expected about 559.7 kN.")
expect(abs(var('PRES_9')) < 2000, "At the ideal bell the pressure term should be almost zero.")
expect(near(var('PRES_40'), -173400, 0.01), f"PRES_40 is {PRES_40/1000:.1f} kN; expected about -173.4 kN (over-expanded: negative).")
expect(near(MOM_40 + PRES_40, thrust(40, SEA_LEVEL), 1e-6), "The two parts should add up to thrust().")
expect(near(var('PE_RATIO_BEST'), 1.0, 0.01), f"PE_RATIO_BEST is {PE_RATIO_BEST:.3f}; it should be within 1% of 1.")
expect(var('BEST_EPS_HIGH_PC') == 10, f"BEST_EPS_HIGH_PC is {BEST_EPS_HIGH_PC}; expected 10.")
expect(P_CHAMBER == 7e6, "Put P_CHAMBER back to 7e6.")
`},
  ],
  bench: { title: 'Hot-fire stand', goal: 'Qualify a sea-level engine: at 0 km altitude, reach at least 99% of the best possible thrust with no flow separation.',
    controls: [
      { id: 'eps', label: 'Area ratio ε', min: 2, max: 150, step: 1, value: 40, fmt: v => v+':1' },
      { id: 'alt', label: 'Test altitude', min: 0, max: 80, step: 1, value: 0, fmt: v => v+' km' }] },
},

/* ───────────────────────── 6 UAV ───────────────────────── */
{
  id: 'uav', patch: 'UAV SIZING', num: 6, file: 'uav_sizing.py', title: 'Design a drone from zero',
  short: 'Size an electric survey aircraft that closes', time: '1 weekend', level: 'Intermediate',
  color: '#16a085', icon: 'plane',
  brief: `The customer wants an electric fixed-wing drone that flies for one hour carrying a 1 kg camera. Everything depends on everything: a bigger battery makes the aircraft heavier, which needs a bigger wing and more power, which needs a bigger battery. You'll build the sizing loop aircraft designers use and iterate until the numbers stop changing (the design "closes").`,
  ap: 'Forces in equilibrium (lift = weight), power = force × velocity, energy.',
  reqs: [
    ['REQ-6.1', 'Payload 1.0 kg camera'],
    ['REQ-6.2', 'Endurance 1.0 hour with 20% battery reserve'],
    ['REQ-6.3', 'Takeoff mass ≤ 5.0 kg (lighter aviation rules)'],
    ['REQ-6.4', 'Wingspan ≤ 2.2 m to fit the transport case'],
  ],
  story: { title: 'Ingenuity, 2021', text: `NASA's Mars helicopter had a mass budget of about 1.8 kg for everything: rotors, batteries, computer, cameras and heaters to survive the −90 °C nights. Every gram added needed more lift, which needed more power and more battery. Its designers closed the loop, and it flew 72 times on another planet.` },
  steps: [
    { title: 'Size the wing', phase: 'Model',
      lesson: `<p>In level flight, lift equals weight. Designers choose a <b>wing loading</b> W/S (newtons of weight per square metre of wing); it sets how fast the plane must fly. From it:</p>
<div class="eq">S = W / (W/S) &nbsp;&nbsp;&nbsp; b = √(AR · S)</div>
<p>S is wing area, b is wingspan, and <b>AR</b> (aspect ratio) is how long and slender the wing is. Gliders have AR ≈ 30; our drone starts at 8.</p>
<p><b>Your task:</b> write <code>wing_size(mass)</code> returning <code>S, b</code>.</p>`,
      starter: String.raw`import math

G = 9.81
RHO = 1.225          # kg/m^3, sea level
WING_LOADING = 90.0  # N/m^2
ASPECT_RATIO = 8.0

def wing_size(mass):
    W = mass * G
    # TODO: S = W / WING_LOADING,  b = sqrt(ASPECT_RATIO * S)
    S = b = 0
    return S, b

S, b = wing_size(4.0)
print(f"A 4 kg drone needs {S:.2f} m^2 of wing and a {b:.2f} m span")
`,
      hints: ['<code>S = W / WING_LOADING</code>', '<code>b = math.sqrt(ASPECT_RATIO * S)</code>. Delete the <code>S = b = 0</code> line.'],
      test: String.raw`
f = fn('wing_size')
S, b = f(4.0)
expect(near(S, 0.436, 0.005), f"Wing area for 4 kg should be about 0.436 m^2; got {S:.3f}.")
expect(near(b, 1.868, 0.005), f"Span for 4 kg should be about 1.87 m; got {b:.3f}.")
`},
    { title: 'Power to stay up', phase: 'Model',
      lesson: `<p>The drag of a wing is C_D = C_D0 + C_L²/(π·e·AR): a fixed part (skin friction) plus <b>induced drag</b> from making lift. Endurance is longest at the lift coefficient where induced drag is 3× the fixed part:</p>
<div class="eq">C_L = √(3·C_D0·π·e·AR) &nbsp;&nbsp; C_D = 4·C_D0</div>
<p>Flight speed comes from lift = weight: V = √(2W / (ρ·S·C_L)). The power the battery must supply is drag × speed divided by the propeller-and-motor efficiency η:</p>
<div class="eq">P = W · V / (C_L / C_D) / η</div>
<p><b>Your task:</b> write <code>cruise_power(mass)</code> in watts.</p>`,
      starter: String.raw`CD0 = 0.05      # fixed drag coefficient
E_OSW = 0.8     # span efficiency
ETA = 0.35      # propeller x motor x controller efficiency

def cruise_power(mass):
    W = mass * G
    S, b = wing_size(mass)
    CL = math.sqrt(3 * CD0 * math.pi * E_OSW * ASPECT_RATIO)
    CD = 4 * CD0
    # TODO: V from lift = weight, then P
    V = 0
    P = 0
    return P

print(f"A 4 kg drone needs {cruise_power(4.0):.0f} W to cruise")
`,
      hints: ['<code>V = math.sqrt(2 * W / (RHO * S * CL))</code>', '<code>P = W * V / (CL / CD) / ETA</code>'],
      test: String.raw`
f = fn('cruise_power')
expect(near(f(4.0), 118.8, 0.01), f"cruise_power(4.0) gave {f(4.0):.1f} W; expected about 119 W.")
`},
    { title: 'Battery mass', phase: 'Model',
      lesson: `<p>Energy = power × time. Lithium batteries store about <b>150 Wh per kg</b> once packaged. Professional designs carry a <b>20% reserve</b> so the aircraft can land safely if a headwind picks up.</p>
<div class="eq">m_battery = P · hours · 1.2 / 150</div>
<p><b>Your task:</b> write <code>battery_mass(P, hours)</code>.</p>`,
      starter: String.raw`SPECIFIC_ENERGY = 150   # Wh/kg
RESERVE = 1.2

def battery_mass(P, hours):
    # TODO
    return 0

print(f"115 W for 1 hour needs {battery_mass(115, 1.0):.2f} kg of battery")
`,
      hints: ['<code>return P * hours * RESERVE / SPECIFIC_ENERGY</code>'],
      test: String.raw`
f = fn('battery_mass')
expect(near(f(115, 1.0), 0.92), f"battery_mass(115, 1) gave {f(115,1.0)}; expected 0.92 kg.")
expect(near(f(100, 2.0), 1.6), "Check that the battery grows with the flight time.")
`},
    { title: 'Close the design loop', phase: 'Trade study',
      lesson: `<p>Now the loop. Guess a mass, compute everything, add up the new mass, and repeat with that as the next guess:</p>
<div class="eq">new mass = payload + avionics + structure + motor + battery</div>
<ul><li>avionics (autopilot, GPS, radio): 0.5 kg</li><li>structure: 42% of the aircraft's mass</li><li>motor and controller: 1.5 × cruise power ÷ 4,000 W/kg</li></ul>
<p>When the change is under 1 gram, the design has <b>closed</b>. If the mass runs past 200 kg, the design has <b>diverged</b>: no aircraft can meet the requirement. That happens too, and knowing it early saves companies millions.</p>
<p><b>Your task:</b> finish <code>size_uav()</code>. Then try 2 hours of endurance and watch what happens.</p>`,
      starter: String.raw`def size_uav(payload=1.0, hours=1.0, guess=3.0):
    m = guess
    history = [m]
    for i in range(100):
        P = cruise_power(m)
        # TODO: new_m = payload + 0.5 + 0.42 * m + 1.5 * P / 4000 + battery_mass(P, hours)
        new_m = m
        history.append(new_m)
        if abs(new_m - m) < 0.001:
            S, b = wing_size(new_m)
            return dict(closed=True, mass=new_m, span=b, area=S, power=cruise_power(new_m), battery=battery_mass(cruise_power(new_m), hours), iterations=i + 1, history=history)
        if new_m > 200:
            break
        # TODO: use new_m as the next guess
    return dict(closed=False, mass=math.inf, iterations=i + 1, history=history)

d = size_uav()
print(f"Closed in {d['iterations']} iterations: {d['mass']:.2f} kg, {d['span']:.2f} m span, {d['power']:.0f} W")
print("2 hours:", "closed" if size_uav(hours=2)['closed'] else "diverged", f"{size_uav(hours=2)['mass']:.1f} kg")
`,
      hints: ['Replace <code>new_m = m</code> with the full sum from the comment.', 'At the bottom of the loop (8 spaces in), add <code>m = new_m</code> so the next pass starts from the new estimate.', 'If it says 1 iteration and 3.00 kg, you haven\'t replaced <code>new_m = m</code> yet.'],
      test: String.raw`
f = fn('size_uav')
d = f()
expect(d['closed'], "The 1-hour design didn't close. Did you add m = new_m at the end of the loop?")
expect(near(d['mass'], 4.53, 0.01), f"The 1-hour design should close near 4.53 kg; you got {d['mass']:.2f} kg.")
expect(near(d['span'], 1.99, 0.01), f"Span should be about 1.99 m; got {d['span']:.2f}.")
expect(d['iterations'] > 5, "It closed suspiciously fast. Is new_m really recomputed from m each time?")
`},
    { title: "Engineering check: solve the loop by hand", phase: 'Verify', rigor: true,
      written: "Show your algebra: solve m = 1.5 + k·m for m. Then explain in plain words why the mass \"snowballs\" as k gets close to 1, and why 2 hours closes at 16 kg but 2.5 hours never closes.",
      lesson: `<p>Your loop found the answer by repeating a guess 17 times. Because wing loading is fixed, cruise speed doesn't depend on mass, so cruise power is simply proportional to mass: P = p·m, where p = <code>cruise_power(1.0)</code> watts per kilogram.</p>
<p>That makes every term in the new-mass equation either a constant or a constant times m:</p>
<div class="eq">m = 1.5 + k·m &nbsp;&nbsp; where &nbsp; k = 0.42 + 1.5p/4000 + 1.2p·hours/150</div>
<p><b>1. Derive (written, below).</b> Solve m = 1.5 + k·m for m with algebra. What happens as k approaches 1?</p>
<p><b>2. Verify.</b> Compute k and your closed-form mass, and compare with the loop. Then find <code>MAX_HOURS</code>: the endurance where k = 1 and no aircraft can close.</p>
<p><b>3. Physics check.</b> At cruise, is lift really equal to weight? Compute ½ρV²SC_L ÷ mg.</p>`,
      starter: String.raw`p = cruise_power(1.0)          # watts per kg of aircraft
K = 0                          # TODO: 0.42 + 1.5 * p / 4000 + battery_mass(p, 1.0)
CLOSED_FORM_MASS = 0           # TODO: solve m = 1.5 + K*m
ITERATED_MASS = size_uav()['mass']
print(f"k = {K:.3f}: closed form {CLOSED_FORM_MASS:.3f} kg vs loop {ITERATED_MASS:.3f} kg")

MAX_HOURS = 0                  # TODO: the hours that make K = 1
print(f"No design closes beyond {MAX_HOURS:.2f} hours")

m = ITERATED_MASS
S, b = wing_size(m)
CL = math.sqrt(3 * CD0 * math.pi * E_OSW * ASPECT_RATIO)
V = math.sqrt(2 * m * G / (RHO * S * CL))
LIFT_OVER_WEIGHT = 0           # TODO: 0.5 * RHO * V**2 * S * CL divided by the weight
print(f"Lift / weight at cruise = {LIFT_OVER_WEIGHT:.4f}")
`,
      hints: ["From m = 1.5 + k·m: m − k·m = 1.5, so <code>CLOSED_FORM_MASS = 1.5 / (1 - K)</code>.", "Set k = 1 and solve for hours: <code>MAX_HOURS = (1 - 0.42 - 1.5 * p / 4000) * SPECIFIC_ENERGY / (RESERVE * p)</code>", "<code>LIFT_OVER_WEIGHT = 0.5 * RHO * V ** 2 * S * CL / (m * G)</code>"],
      test: String.raw`
expect(near(var('K'), 0.669, 0.005), f"K is {K:.4f}; expected about 0.669.")
expect(near(var('CLOSED_FORM_MASS'), ITERATED_MASS, 0.002), f"Your closed-form mass {CLOSED_FORM_MASS:.3f} kg should match the loop's {ITERATED_MASS:.3f} kg.")
expect(near(var('MAX_HOURS'), 2.39, 0.01), f"MAX_HOURS is {MAX_HOURS:.3f}; expected about 2.39 h.")
expect(near(var('LIFT_OVER_WEIGHT'), 1.0, 0.001), f"LIFT_OVER_WEIGHT is {LIFT_OVER_WEIGHT:.4f}; it should be 1.")
`},
  ],
  bench: { title: 'Design review flight', goal: 'Meet every requirement: 1 kg payload, 1 hour, takeoff mass ≤ 5.0 kg and span ≤ 2.2 m. Then try to shrink the span below 1.8 m.',
    controls: [
      { id: 'payload', label: 'Payload', min: 0.5, max: 2.5, step: 0.1, value: 1.0, fmt: v => v.toFixed(1)+' kg' },
      { id: 'hours', label: 'Endurance', min: 0.5, max: 2.5, step: 0.1, value: 1.0, fmt: v => v.toFixed(1)+' h' },
      { id: 'ws', label: 'Wing loading W/S', min: 50, max: 160, step: 5, value: 90, fmt: v => v+' N/m²' },
      { id: 'ar', label: 'Aspect ratio', min: 4, max: 16, step: 0.5, value: 8, fmt: v => v.toFixed(1) }] },
},

/* ───────────────────────── 7 AUTOPILOT ───────────────────────── */
{
  id: 'autopilot', patch: 'AUTOPILOT', num: 7, file: 'autopilot.py', title: 'Build an autopilot',
  short: 'Write and tune a PID altitude-hold controller', time: '1 weekend', level: 'Advanced',
  color: '#2c3e9e', icon: 'dial',
  brief: `An autopilot measures where the aircraft is, compares it with where it should be, and moves the controls to fix the difference, 20 times a second. You'll build the PID controller at the heart of drones, rockets and airliners, discover why each of its three terms exists, and tune it to climb 100 m fast without overshooting, even in a steady downdraft.`,
  ap: 'Kinematics, rates of change, feedback and equilibrium.',
  reqs: [
    ['REQ-7.1', 'Command a 100 m altitude change'],
    ['REQ-7.2', 'Settle within ±2 m in under 15 s'],
    ['REQ-7.3', 'Overshoot less than 5 m'],
    ['REQ-7.4', 'Zero steady-state error despite a 1.5 m/s downdraft'],
    ['REQ-7.5', 'Pitch command limited to ±15° (anti-windup required)'],
  ],
  story: { title: '737 MAX, 2018–2019', text: `The MCAS flight-control software on the Boeing 737 MAX pushed the nose down based on a single angle-of-attack sensor. When that sensor failed, the system repeatedly commanded nose-down trim that the pilots of Lion Air 610 and Ethiopian 302 could not overcome. A controller is only as good as the sensor feeding it and the limits placed on its authority.` },
  lib: String.raw`
def fly_autopilot(target=100.0, seconds=60.0, dt=0.05, sink=1.5, gust=False):
    """Aircraft simulator (provided). Calls YOUR pid(error, dt) 20 times per second."""
    reset()
    h = 0.0; vz = 0.0; pitch = 0.0
    ts = []; hs = []; cmds = []
    for i in range(int(seconds / dt)):
        t = i * dt
        error = target - h
        cmd = pid(error, dt)
        cmd = max(-15.0, min(15.0, cmd))
        pitch += (cmd - pitch) / 0.5 * dt
        w = -4.0 if (gust and 30 <= t < 33) else 0.0
        vz += (60.0 * math.sin(math.radians(pitch)) - sink + w - vz) / 2.0 * dt
        h += vz * dt
        if i % 4 == 0:
            ts.append(round(t, 2)); hs.append(round(h, 2)); cmds.append(round(cmd, 2))
    hs_full = hs
    overshoot = max(hs_full) - target
    settle = None
    for k in range(len(hs_full)):
        if all(abs(x - target) <= 2 for x in hs_full[k:]):
            settle = ts[k]; break
    final_err = abs(hs_full[-1] - target)
    ok = settle is not None and settle <= 15 and overshoot < 5 and final_err < 0.5
    return dict(ok=ok, overshoot=overshoot, settle=settle, final_error=final_err, t=ts, h=hs, cmd=cmds)
`,
  steps: [
    { title: 'Proportional control', phase: 'Model',
      lesson: `<p>The simplest controller pushes harder the further off you are:</p>
<div class="eq">command = Kp · error</div>
<p>Error is target minus measured altitude, in metres; the command is a pitch angle in degrees. Kp = 0.2 means "pitch up 2° for every 10 m too low."</p>
<p>The controller keeps a little <b>memory</b> between calls (you'll need it soon), stored in a dictionary called <code>mem</code>. <code>reset()</code> clears it before each flight.</p>
<p><b>Your task:</b> write the P controller and run it. The plane is in a steady 1.5 m/s downdraft. Watch the final error: P alone never quite gets there.</p>`,
      starter: String.raw`import math

KP = 0.2
KI = 0.0
KD = 0.0
LIMIT = 15.0   # degrees of pitch

mem = {"integral": 0.0, "prev_error": None}

def reset():
    mem["integral"] = 0.0
    mem["prev_error"] = None

def pid(error, dt):
    # TODO: return KP times the error
    return 0

r = fly_autopilot()
print(f"Final altitude error: {r['final_error']:.2f} m   overshoot: {r['overshoot']:.1f} m")
`,
      hints: ['<code>return KP * error</code>'],
      test: String.raw`
f = fn('pid'); reset()
expect(near(f(10, 0.05), KP * 10), f"pid(10, 0.05) should return KP x 10 = {KP*10}; got {f(10, 0.05)}.")
r = fly_autopilot()
expect(r['final_error'] > 1, "With only P control the downdraft should leave a steady error. Keep KI and KD at 0 for now.")
`},
    { title: 'Integral: kill the steady error', phase: 'Model',
      lesson: `<p>The downdraft needs a small constant nose-up pitch to cancel it. P can only make a command when there's an error, so it settles with the plane a bit low. The <b>integral</b> term is a running total of error × time (the name comes from calculus, but here it's just a sum you add to every step). While any error remains, it keeps growing and pushing, until the error is gone:</p>
<div class="eq">integral = integral + error · dt &nbsp;&nbsp;&nbsp; command = Kp·e + Ki·integral</div>
<p><b>Your task:</b> add the integral term using <code>mem["integral"]</code>. The starter sets KI = 0.01.</p>`,
      starter: String.raw`KI = 0.01

def pid(error, dt):
    # TODO: add error * dt to mem["integral"]
    # TODO: return KP * error + KI * mem["integral"]
    return KP * error

r = fly_autopilot()
print(f"Final error: {r['final_error']:.2f} m   overshoot: {r['overshoot']:.1f} m")
`,
      hints: ['<code>mem["integral"] += error * dt</code> (the <code>+=</code> means "add to").', '<code>return KP * error + KI * mem["integral"]</code>'],
      test: String.raw`
f = fn('pid'); reset()
a = f(10, 0.1); b = f(10, 0.1)
expect(b > a, "Calling pid twice with the same error should give a bigger command the second time: the integral grows.")
expect(near(b - a, KI * 10 * 0.1, 0.01), "The integral should increase by error x dt each call.")
`},
    { title: 'Derivative: add damping', phase: 'Model',
      lesson: `<p>The integral fixed the steady error but made the plane overshoot: it arrives with stored-up push. The <b>derivative</b> term looks at how fast the error is changing and brakes early, like easing off the gas before a stop sign. Despite the calculus-sounding name, it's just a rate, the same idea as average velocity, Δx/Δt:</p>
<div class="eq">derivative = (error − prev_error) / dt</div>
<p>On the very first call there's no previous error, so use 0. Save the current error in <code>mem["prev_error"]</code> for next time.</p>
<p><b>Your task:</b> add the D term.</p>`,
      starter: String.raw`KD = 0.4

def pid(error, dt):
    mem["integral"] += error * dt
    # TODO: derivative = 0 if mem["prev_error"] is None, otherwise (error - mem["prev_error"]) / dt
    derivative = 0
    # TODO: remember this error for next time
    return KP * error + KI * mem["integral"] + KD * derivative

r = fly_autopilot()
print(f"Overshoot: {r['overshoot']:.1f} m   settled at: {r['settle']} s")
`,
      hints: ['Use <code>if mem["prev_error"] is None:</code> / <code>else:</code> to pick the derivative.', 'In the else: <code>derivative = (error - mem["prev_error"]) / dt</code>', 'Before the return: <code>mem["prev_error"] = error</code>'],
      test: String.raw`
f = fn('pid'); reset()
g = globals(); saved = (g['KP'], g['KI'], g['KD'])
try:
    g['KP'], g['KI'], g['KD'] = 0.0, 0.0, 1.0
    first = f(10, 0.1)
    expect(abs(first) < 1e-9, "On the first call the derivative should be 0 (no previous error).")
    second = f(8, 0.1)
    expect(near(second, -20, 0.01), f"Error went 10 -> 8 in 0.1 s, so the derivative is -20; with KD=1 pid should return -20, got {second}.")
finally:
    g['KP'], g['KI'], g['KD'] = saved
`},
    { title: 'Anti-windup', phase: 'Model',
      lesson: `<p>The elevator can only pitch the plane ±15°. During a big climb the command is stuck at the limit, but the integral keeps piling up error that the plane can't act on yet. When it finally arrives, that "wound-up" integral drives a big overshoot. This is <b>integrator windup</b>, and real autopilots must guard against it.</p>
<p>The fix: compute the output; if it's beyond the limit, <b>undo</b> this step's integration.</p>
<p><b>Your task:</b> add anti-windup. Then head to the Test bench to tune KP, KI and KD against the spec.</p>`,
      starter: String.raw`def pid(error, dt):
    mem["integral"] += error * dt
    if mem["prev_error"] is None:
        derivative = 0
    else:
        derivative = (error - mem["prev_error"]) / dt
    mem["prev_error"] = error
    out = KP * error + KI * mem["integral"] + KD * derivative
    # TODO: if abs(out) > LIMIT, take error * dt back out of the integral
    return out

r = fly_autopilot()
print(f"Overshoot: {r['overshoot']:.1f} m   settled at: {r['settle']} s   meets spec: {r['ok']}")
`,
      hints: ['<code>if abs(out) &gt; LIMIT:</code>', 'Inside it: <code>mem["integral"] -= error * dt</code>'],
      test: String.raw`
f = fn('pid'); reset()
for k in range(200):
    f(100, 0.05)
expect(abs(mem["integral"]) < 1e-6, f"While the command is saturated (error 100 m) the integral should stay at 0, but it reached {mem['integral']:.1f}.")
reset()
f(1, 0.05)
expect(mem["integral"] > 0, "When the command is not saturated, the integral should still grow.")
`},
    { title: "Engineering check: predict, then measure", phase: 'Verify', rigor: true,
      written: "Explain, using your predicted trim pitch, why a P-only controller must settle below the target in a downdraft. Then explain why your autopilot takes longer than MIN_CLIMB_TIME to settle.",
      lesson: `<p>A good engineer predicts a result before measuring it, so the measurement can prove them wrong. Use your tuned gains (KP = 0.5, KI = 0.01, KD = 0.6).</p>
<p><b>1. Predict the trim pitch.</b> Once the plane holds altitude, its climb rate is zero, so the upward part of its velocity must cancel the 1.5 m/s downdraft: <span class="eq-inline">60·sin θ = 1.5</span>. Solve for θ in degrees.</p>
<p><b>2. Measure it.</b> Fly the autopilot and read the last pitch command. When the error is zero, the P and D terms are zero, so the I term alone holds the nose up. Your prediction and the measurement should agree.</p>
<p><b>3. A speed limit.</b> At the 15° pitch limit, what's the fastest the plane can climb? So what's the least time any autopilot could take to climb 100 m? Compare with your settle time.</p>`,
      starter: String.raw`KP, KI, KD = 0.5, 0.01, 0.6

PREDICTED_PITCH = 0    # TODO: solve 60 * sin(theta) = 1.5 for theta, in degrees (math.asin, math.degrees)
r = fly_autopilot()
MEASURED_PITCH = 0     # TODO: the last value in r['cmd']
print(f"Predicted {PREDICTED_PITCH:.2f} deg, measured {MEASURED_PITCH:.2f} deg")

MAX_CLIMB_RATE = 0     # TODO: 60 m/s at 15 degrees, minus the 1.5 m/s downdraft
MIN_CLIMB_TIME = 0     # TODO: 100 m at that rate
print(f"Fastest climb {MAX_CLIMB_RATE:.1f} m/s -> at least {MIN_CLIMB_TIME:.1f} s; yours settled at {r['settle']} s")
`,
      hints: ["<code>PREDICTED_PITCH = math.degrees(math.asin(1.5 / 60))</code>", "<code>MEASURED_PITCH = r['cmd'][-1]</code> (index -1 is the last item of a list).", "<code>MAX_CLIMB_RATE = 60 * math.sin(math.radians(15)) - 1.5</code> and <code>MIN_CLIMB_TIME = 100 / MAX_CLIMB_RATE</code>"],
      test: String.raw`
expect(near(var('PREDICTED_PITCH'), 1.4325, 0.002), f"PREDICTED_PITCH is {PREDICTED_PITCH:.4f}; expected about 1.43 degrees.")
expect(near(var('MEASURED_PITCH'), PREDICTED_PITCH, 0.05), f"MEASURED_PITCH is {MEASURED_PITCH:.3f}; with gains 0.5 / 0.01 / 0.6 it should settle near your prediction.")
expect(near(var('MIN_CLIMB_TIME'), 7.13, 0.01), f"MIN_CLIMB_TIME is {MIN_CLIMB_TIME:.2f} s; expected about 7.1 s.")
`},
  ],
  bench: { title: 'Flight test', goal: 'Tune the gains until a 100 m climb settles within ±2 m in under 15 s, overshoots less than 5 m and ends with no steady error.',
    controls: [
      { id: 'kp', label: 'KP', min: 0, max: 1, step: 0.01, value: 0.2, fmt: v => v.toFixed(2) },
      { id: 'ki', label: 'KI', min: 0, max: 0.1, step: 0.001, value: 0.01, fmt: v => v.toFixed(3) },
      { id: 'kd', label: 'KD', min: 0, max: 1.5, step: 0.05, value: 0.4, fmt: v => v.toFixed(2) },
      { id: 'gust', label: 'Gust at 30 s', type: 'toggle', value: 0 }] },
},
];

/* Bench code: run in the project namespace with the student's functions; must print one JSON line. */
window.BENCH = {
  staging: p => String.raw`
f = ${p.f}
upper = stage_mass(PAYLOAD, TOTAL_DV * (1 - f), VE2, EPS2)
total = two_stage_mass(f)
sweep = []
for i in range(5, 96):
    m = two_stage_mass(i / 100)
    sweep.append([i / 100, None if m == math.inf else round(m)])
fin = [s for s in sweep if s[1] is not None]
best = min(fin, key=lambda s: s[1]) if fin else [None, None]
print(json.dumps(dict(f=f, upper=None if upper == math.inf else upper, total=None if total == math.inf else total, sweep=sweep, best=best)))
`,
  ascent: p => String.raw`
TILT_END = float(${p.tilt_end}); FINAL_ANGLE = float(${p.final})
r = fly(pitch_angle)
print(json.dumps(r))
`,
  orbits: p => String.raw`
d1, d2, hrs = hohmann(${p.alt1}, ${p.alt2})
ref = hohmann(300, 35786)
print(json.dumps(dict(dv1=d1, dv2=d2, hours=hrs, v1=circular_speed(R_EARTH + ${p.alt1}*1000), v2=circular_speed(R_EARTH + ${p.alt2}*1000), period=period_hours(${p.alt2}), geo=period_hours(35786), ref=ref)))
`,
  reentry: p => String.raw`
r = simulate(${p.angle}, beta=${p.beta})
print(json.dumps(r))
`,
  nozzle: p => String.raw`
pa = 101325 * math.exp(-${p.alt} * 1000 / 8500)
eps = ${p.eps}
M = exit_mach(eps); pe = exit_pressure(M); F = thrust(eps, pa)
sl = [[e, thrust(e, 101325)] for e in range(2, 151)]
vac = [[e, thrust(e, 0)] for e in range(2, 151)]
bestsl = max(t for e, t in sl)
print(json.dumps(dict(eps=eps, pa=pa, M=M, pe=pe, F=F, F_sl=thrust(eps, 101325), pe_ratio_sl=pe/101325, isp=F / mass_flow() / 9.80665, mdot=mass_flow(), best_sl=bestsl, sl=sl, vac=vac)))
`,
  uav: p => String.raw`
WING_LOADING = float(${p.ws}); ASPECT_RATIO = float(${p.ar})
d = size_uav(payload=${p.payload}, hours=${p.hours})
if d['closed']:
    S, b = wing_size(d['mass'])
    CL = math.sqrt(3 * CD0 * math.pi * E_OSW * ASPECT_RATIO)
    d['speed'] = math.sqrt(2 * d['mass'] * G / (RHO * S * CL))
d['history'] = [min(x, 250) for x in d['history']]
if d['mass'] == math.inf: d['mass'] = None
print(json.dumps(d))
WING_LOADING = 90.0; ASPECT_RATIO = 8.0
`,
  autopilot: p => String.raw`
KP, KI, KD = ${p.kp}, ${p.ki}, ${p.kd}
r = fly_autopilot(gust=${p.gust ? 'True' : 'False'})
print(json.dumps(r))
`,
};
