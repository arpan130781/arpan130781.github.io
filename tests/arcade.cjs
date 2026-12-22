// Run with node tests/arcade.cjs. Draws no frames and needs no DOM.
const assert = require('node:assert/strict');
const {list} = require('../engine.js');
const game = (id, random = () => .41) => list[id].make(random);
const dt = 1 / 120;
function advance(s, seconds, play = () => {}) {
  for (let i = 0; i < seconds * 120 && !s.done; i++) {
    play(s);
    s.tick(dt);
  }
}
function check(condition, label) {
  assert.ok(condition, label);
  console.log('OK', label);
}

// Readouts must track the running model, including during sensor faults.
const fan = game(1);
fan.input(0);
advance(fan, 1);
check(fan.reading === fan.temp && fan.temp > 35, 'Cooling changes temperature');
const sensor = game(1);
advance(sensor, 15.1, s => {
  if (s.power !== s.load) s.input(s.power < s.load ? 2 : 0);
});
const frozen = sensor.reading;
sensor.input(0);
advance(sensor, .5);
check(sensor.fault && frozen === sensor.reading && sensor.temp !== frozen, 'Frozen primary sensor');
sensor.input(1);
check(sensor.backup && sensor.reading === sensor.temp, 'Backup shows real temperature');

const rotor = game(2);
advance(rotor, 1);
check(!rotor.on && Math.abs(rotor.target) > .5, 'Target moves away from a stationary field');
advance(rotor, 48);
check(rotor.done && !rotor.win, 'Idling loses Phase Chase');

const grid = game(4);
for (let i = 0; i < 3; i++) for (let k = 0; k < 3; k++) grid.input(i);
check(grid.meter === 140 && grid.total === 140, 'All three active bays add to power');
advance(grid, 2.1);
check(grid.lives === 2 && grid.meter === grid.load, 'Sustained overload disconnects bays');
advance(grid, 8);
check(grid.meter === grid.total - 30, 'Faulty meter undercounts');
grid.input(3);
check(grid.meter === grid.total, 'Verification restores the real load');

// Repeatable legal inputs through all three courses including zero-speed docking.
const pilot = game(3);
for (const route of [[0,6,6,6,6,6,3], [0,2,6,5,2,5,3], [1,5,2,6,4,3,1,6,0,4]]) {
  for (const thrust of route) {
    pilot.input(thrust);
    pilot.input(7);
    advance(pilot, .25);
  }
}
check(pilot.win && pilot.level === 3, 'Vector Pilot can be completed');

// Play each real-time game with a simple controller and repeatable random inputs.
let seed = 431;
function random() {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
}
const controllers = {
  0(s) { s.point(108 + 212 * s.route.indexOf(s.target)); },
  1(s) {
    if (s.fault && !s.backup) s.input(1);
    if (s.power !== s.load) s.input(s.power < s.load ? 2 : 0);
  },
  2(s) { s.point(320 + 98 * Math.cos(s.target), 177 + 98 * Math.sin(s.target)); },
  4(s) {
    let free = (120 - s.load) / 10;
    if (s.fault && !s.checked) s.input(3);
    for (const car of s.cars.filter(c => !c.empty).sort((a,b) => a.deadline - b.deadline)) {
      const level = Math.min(3, free);
      if (car.level !== level) s.input(s.cars.indexOf(car));
      free -= level;
    }
  },
  5(s) {
    for (const n of s.notes) if (n.at <= s.t && !n.gone && !n.noise) s.input(n.lane);
  },
  6(s) {
    if (s.flight) return;
    const dx = s.rim - s.x, dy = s.y - s.high;
    const speed = Math.sqrt(450 * dx * dx / (.25 * (dx * Math.sqrt(3) - dy)));
    const distance = speed / 3.8;
    s.point(s.x + distance / 2, s.y - distance * Math.sqrt(3) / 2);
    s.input(4);
  }
};
for (const [i, play] of Object.entries(controllers)) {
  for (let j = 0; j < 10; j++) {
    const s = game(i, random);
    advance(s, 90, play);
    assert.ok(s.win && s.score > 0, list[i].name + ' ' + s.result);
  }
  console.log('OK', list[i].name, '× 10');
}
