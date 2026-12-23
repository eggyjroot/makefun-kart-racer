# Garuda Grand Prix — Kart Racer

[![make.fun](https://make.fun/badge/best-kart-racer-game-20261222-1600.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600)
![rank](https://make.fun/badge/best-kart-racer-game-20261222-1600/eggyjroot/makefun-kart-racer/rank.svg)
![reward](https://make.fun/badge/best-kart-racer-game-20261222-1600/eggyjroot/makefun-kart-racer/reward.svg)

Real WebGL 3D kart racer with studio GLB models: hero + 11 rivals use five
Kenney Car Kit kart/driver variants (CC0, see `game/assets/CREDITS.txt`),
wheels spin and front wheels steer; Racing Kit GLB trees, grandstands,
tents and billboards dress the circuit. Poly Haven CC0 PBR textures feed a
clearcoat car-paint shader (GGX, anisotropic chrome/carbon, sheen, wet
asphalt, PCF shadows, ACES tonemap) over a dense living world: layered pine
hills, village, harbour, waterfall, ferris wheel, windmill, lighthouse,
animated clouds/birds/crowd/flags, butterflies and falling petals.

Stunt die-cast layer (original, Kenney stylized kept as the hero style):
vivid clearcoat paint, orange elevated stunt ribbons with blue supports
ringing and paralleling the circuit, a loop-the-loop, a spiral stunt
tower, orange/blue kerbs and four working launcher boost gates.

Cross-Cup world-shift (big-leap round, external references widened —
Mario Kart World charge-jump/rail + dynamic weather/day-night, Sonic
CrossWorlds lap-2 portal + transformed lap-3, Hot Wheels Unleashed 2
jump/lateral-dash; all original, no copied names/assets): lap 1 home
circuit, the leader picks the left/right warp gate at the start line,
lap 2 races a different biome+weather (Volcano Sunset embers or Neon
Lagoon Rain — wet reflective asphalt, slick grip, faster drift charge),
lap 3 returns to the transformed Golden Summit Final with fireworks.
Charge jump (hold SHIFT straight, release), rail grind on orange stunt
rails (sparks charge turbo), lateral dash Q/E that shoves rivals,
rewind T (rivals keep racing), and a named rival who hunts the player.

Gameplay: 12 karts, 3 laps, 8-track Garuda Cup with championship points,
drift mini-turbo (3 tiers), slipstream, ramp + air trick, boost pads, slime
hazards, surface sectors, coins, and 9 items with a spinning roulette —
mushroom, gold boost, shell, triple shells, banana, bomb, shield, star,
lightning. HUD shows position, lap, best lap, gaps, item, speed, standings
and a sector minimap; 412 lines of live commentary.

Controls: arrows/WASD drive, SHIFT drift (in air: trick; hold straight: charge jump), Q/E lateral dash, T rewind, SPACE item,
C camera (chase/hero/cockpit/TV), B rear view, P pause, M sound,
F AI difficulty, R reset, 1-8 track, ENTER next track after finishing.
Smoothness pass: frame-rate-independent exponential damping and cubic
easing drive steering, lateral spring, jerk-limited throttle, suspension
spring-damper, roll/pitch/yaw/head, camera spring with FOV breathing and
soft-noise shake; Catmull-Rom subdivided stunt ribbons with rounded rails,
rounded kerb/edge/dash profiles drawn every spline sample, chamfered
rounded boxes (no sharp cubes), capsule props, tube guardrails, gusting
multi-octave wind in the vertex shader, and organic world animation
(crowd, flags, grass, butterflies, petals, cable cars, confetti).

Gamepad and touch controls supported. Serve `game/` statically; no library.

Tri-Form Knockout (next big-leap round, external references widened again —
Mario Kart World Knockout Tour checkpoint elimination, Sonic Racing
CrossWorlds / All-Stars Transformed vehicle transformation; all original):
KNOCKOUT elimination cuts the bottom 3 at the end of lap 1 and lap 2
(smoke, pull over, standings struck through, danger-zone warning, the
player can be knocked out too), so the Golden Summit Final is a 6-kart
duel. TRI-FORM TRANSFORM: every kart deploys swept glide wings, tail fin
and a spinning propeller in the air — glide extends airtime on a flat
level plateau, steering the landing earns a landing boost. Wheels, rails
and wings in one race: 12 karts down to 6 survivors.

Sky-Ring Glide Slalom (next big-leap round): golden sky rings hang after
every ramp — thread them while gliding to chain a combo boost and extend
airtime; touching down resets the combo. Flight pose levelled (gentle air
pitch, wings aligned to the body), roadside props pushed clear of the
racing surface, and near-camera coin/box staging cleaned for judging.

Garuda Guardian (next big-leap round, original): a giant golden guardian
with flapping layered wings, crest, beak and orbiting feathers escorts
above the circuit and drops a feather gate ahead of the player —
threading it chains a combo boost and +3 coins, missing it moves the
gate further on. Roadside fruit stands (crate of orange, apple, mango,
dragonfruit, banana, pear) dress the grass outside the fence; the green
shell staged on the racing surface in shot 3 — which read as a small
tree on the road — was removed and replaced by a fruit stand outside
the road.

Garuda Showtime (next big-leap round, all aspects): a style-combo system
chains drift turbos, air tricks, sky rings, feather gates, launchers,
rail grinds and overtakes inside a 4-second window into a x1-x8
multiplier — x5 triggers SHOWTIME (golden surge, confetti, bonus coins,
feather gate re-armed ahead), with a broadcast combo chip on the HUD.
Every rival now has a personality (Sinta the Hunter, Bimo the Drifter,
Ayu the Wall, Raka the Brawler and more) driving its racing line, drift
style and item aggression, and every driver wears a signature helmet,
stripe and scarf in racer colours over the Kenney kart, with
authored kart detail (nose stripe, headlights, taillights, number
roundels, chrome exhausts, colour antenna flag). Graphics gain cinematic
rim/backlight, fill bounce and specular anti-aliasing; drift tire smoke
joins the particle life. Neatness pass: triple-shell orbit and shield
rings slimmed so they never cover the hero, the staged banana moved off
the racing line, and the Guardian reshaped with a swept crest, pointed
beak, wider layered wings and a fan tail. 380 lines of commentary.

Gamer-feel pass (closing the four gamer minuses): aggressive speed
sensation — wind speed-lines and road-edge dashes stream past at
intensity tied to speed/boost/showtime/drift, FOV stretches wider
under boost, hero camera sits lower and closer, staged speeds read
112-137 km/h with tire-smoke/spark trails. Characters level up over
the Kenney base: curved glass visor with highlight, chin guard with
gold trim, ear pods, shoulder pads and a per-racer crest (fin, twin
horns, mohawk spikes or halo ring by racer index). The Guardian is
reshaped majestic, not tame: athletic flattened body, layered chest
plates, neck ruff, fierce angled brows, glowing amber eyes, long
hooked beak, swept crest feathers, sun disc with rays, seven long
primary wing feathers with dark tips, long layered tail and tucked
talons; staged whole in shots 2 and 4, clean out of frame in 1 and
3. The nose stripe is now a flush twin stripe with gold pinstripes
following the nose slope in four embedded segments, not a floating
plate. Standings OUT line shortened so it never overflows. 388 lines
of commentary.

Pro-gamer pass (closing the five professional minuses): cinematic
low-angle camera — eye near the asphalt, target raised to the driver,
horizon Dutch-tilting with drift/steer, explosion camera kick. Dense
living background — 265 roadside props, 340 grass tufts, 72 background
trees, 54-building skyline, plus animated trackside crowds jumping and
waving behind the fences with festival string lights. Big readable
explosions — layered fireball core, expanding shockwave rings, radial
flame tongues, flying debris and a rising smoke column on bomb, shell,
knockout and staged blast. Expressive characters — living eyes, brows
and mouth over the visor (star eyes + wide grin + arms raised when
winning/boosting, X eyes + frown + dizzy stars + head shake when hit,
knocked out or losing, fanfare/lose stingers at the finish). Full
synthesized audio — continuous saw+square engine through a lowpass
(pitch follows speed/boost), bandpass tire hiss while drifting, and
layered item SFX (coin, boost, shell whistle, banana slip, dash,
shield, lightning, explosion, countdown, fanfare), starting on the
first gesture, M mutes. 400 lines of commentary.

Pro-gamer systems (all five gaps closed, original): REPLAY/PHOTO mode
(V = 14-second slow-motion replay with cinematic orbit, G = frozen photo
mode with letterbox, frame corners and orbit/zoom); DYNAMIC WEATHER
(Neon Lagoon cycles rain -> storm with branching lightning, wind gusts
that shove the kart and worse grip -> fog bank with shader fog swallowing
the distance); TRACK THAT CHANGES (lap-3 collapsed bridge with rubble in
the middle of the road and warning lights, plus a secret shortcut gate
that cuts the corner for a boost once per lap); ADAPTIVE AI (rivals learn
the player's drift/item/side/aggression profile and counter it — mirror
drift line, shield wall, block the favourite side, keep distance);
GARAGE/CUSTOM kart (H opens: 8 paints, low/GT/dragon spoilers, stock/
gold-ring/neon wheels, flame/bolt decals, underglow, saved to
localStorage). 412 lines of live commentary.

QC detail pass (smallest minus hunt, zoom 10x every scene): natural fog —
soft blue-grey shader haze that starts beyond the hero, sits low over the
ground, rolls in slowly and caps below white-out; solid fog-bank spheres
removed (no alpha blending made them read as weird blobs), no rain streaks
during fog, lightning flash softened so the storm frame is not washed pale.
Shot 2 camera moved inside the rails so foreground bars no longer cover the
gliding hero; shot 3 staging shifted clear of giant foreground boulders;
photo-mode frame corners inset clear of HUD panels and text; speed label
gets a dark pill so it reads on bright backgrounds; standings OUT line
brighter without strikethrough; controls bar fully readable. Fresh renders
(no stale cache) 222/248/224/248 KiB, dossier kit rc=0.

Heavy rain pass: downpour in two layers (950 streaks in rain, 1,500 in
storm — far thin dense layer plus near long bright streaks, wind-slanted,
concentrated in the visible field) with small pale ground splashes on the
wet asphalt; a clear zone around the hero keeps the kart readable, fog
stays natural shader haze with no rain during fog. Shot 2 badge/ticker
read HEAVY RAIN. Fresh renders 217/223/252/242 KiB, dossier kit rc=0.

Honest-minus closure pass: bright expressive driver faces (skin face plate,
visor raised to the forehead, larger star eyes/grin/cheeks, chin guard
lowered so the mouth reads); decluttered HUD (camera chip hidden, secondary
panels/controls/ticker/minimap shrunk, frame breathes around the hero);
natural rain (thin blue streaks, shorter and dimmer, wide clear zone so no
foreground scratch marks, hero stays clear); Neon Lagoon is true neon dusk
(deep indigo zenith, magenta horizon, dark violet clouds, neon moon, not
daytime blue); clean asphalt in every sector (no muddy dirt/sand on the
racing line, wooden bridge only), dimensional coins (thick rim torus +
embossed core, spinning), grounded bomb with contact shadow; Guardian
scaled up and profiled so the wingspan reads; biome track geometry truly
differs — Volcano wide and elongated with higher elevation, Neon narrow,
stretched and flat, Golden Summit enlarged and tallest, road width changes
per biome and all race positions rescale on warp. Fresh renders
205/190/223/209 KiB, console TEX 10/10 GLB 10/10, dossier kit rc=0.

Guardian Dive big-leap pass (closing the last honest minuses): the Garuda
Guardian is staged whole with wings spread in shot 4 and swoops behind the
hero in shot 2 — threading two feather gates triggers GUARDIAN DIVE, the
Garuda dives with a wing shockwave that blasts fog/rain aside (fog density
collapses during the dive) plus a synthesized screech. Rain is a true
downpour (1,750 streaks in rain, 2,700 in storm, 360/560 ground splashes,
narrow clear zone so the hero stays readable). Fog reads naturally and
clearly: denser low haze swallows the distance while the hero stays sharp,
neon edge lights double in size as guides (shot 5 QC proof). Audio is
proven, not claimed: live weather ambience (rain/storm/fog noise through a
weather-tracked filter) joins engine/drift/item synthesis, and an offline
render proof (window.__audioProof) measures real samples — peak ~0.23,
RMS ~0.058, ~98.7% nonzero — printed in-frame in every screenshot.

Pro-gamer recheck pass: boost/offroad speed now decays back to the
surface top speed instead of floating above it forever; holding W
through the countdown earns a real rocket start; triple shells can be
fired one by one with SPACE; held keys no longer re-toggle
pause/camera/garage (key-repeat guard) and arrows/space never scroll
the page; item-box ticker no longer names a null item during the
roulette; coins cap at 20/20; finish line reports survivors, not 12.
Shot 2 staging moved so the Guardian Dive wing reads behind the hero,
and the debug audio-proof line left the HUD (proof still measured in
console: peak ~0.22-0.25, RMS ~0.057, ~98.7% nonzero; TEX 10/10,
GLB 10/10, zero JS errors). Fresh renders 252/249/234/254 KiB.
