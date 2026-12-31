// SI units. Steering deltas come from the physical sweep of the touch wheel.
export const controls = { turn: 0, pedal: 1, held: false };
export const rest = {
  sideSpeed: 0,
  thrust: 0,
  pitch: 0,
  roll: 0,
  pitchRate: 0,
  rollRate: 0,
  steerRate: 0,
};
const limit = (n: number, b: number) => Math.max(-b, Math.min(n, b));
export function drive(
  state: typeof rest & { v: number },
  dt: number,
  gas: number,
  brake: boolean,
  slow: boolean,
  mass: number,
  grip: number,
  sport = false,
) {
  const v = state.v,
    speed = Math.abs(v),
    top = (sport ? 38 : 20) / 3.6;
  const drag = 0.24 + 0.036 * speed + 0.008 * speed * speed;
  const opposite = gas * v < 0;
  const force =
    gas && !opposite && !brake
      ? Math.sign(gas) *
        Math.max(
          0,
          2.45 * Math.sqrt(Math.abs(gas)) -
            (1.13 * speed) / top -
            (2.1 * (1 - Math.abs(gas)) * speed) / top,
        )
      : 0;
  state.thrust += (force - state.thrust) * (1 - Math.exp(-dt * 9));
  const stopping = brake ? 6.2 : opposite ? 3.9 : drag;
  if (brake || opposite || !gas) {
    state.thrust = 0;
    return (
      Math.sign(v) *
      Math.max(
        0,
        speed -
          dt * stopping * (brake || opposite ? grip / (1 + 0.38 * mass) : 1),
      )
    );
  }
  if (slow) {
    state.thrust = 0;
    return (
      v +
      limit((gas * 0.68) / (1 + mass * 0.45) - v, (dt * 2) / (1 + mass * 0.18))
    );
  }
  const motor = (state.thrust * grip * (sport ? 2.45 : 1)) / (1 + 0.42 * mass);
  const next = v + motor * dt;
  return (
    Math.sign(next) * Math.min(top, Math.max(0, Math.abs(next) - drag * dt))
  );
}
// Two damped bending modes of the extended mast. Positive pitch leans back.
export function flex(
  s: typeof rest & { h: number; v: number },
  dt: number,
  mass: number,
  acceleration: number,
  yawRate: number,
  travel: number,
) {
  const extension = Math.min(1, s.h / 5.2);
  const frequency = 12 - 6.7 * extension - 1.1 * mass;
  const compliance = extension * extension * (0.32 + 0.68 * mass);
  const damping = 2 * frequency * (0.46 - 0.31 * extension);
  const lateral = s.v * yawRate + (0.45 * (yawRate - s.steerRate)) / dt;
  s.steerRate = yawRate;
  const road = Math.sin(travel * 7) * Math.abs(s.v) * 0.08;
  const pitchTarget = limit((acceleration + road) * 0.022 * compliance, 0.087);
  const rollTarget = limit(lateral * 0.017 * compliance, 0.09);
  s.pitchRate +=
    dt * ((pitchTarget - s.pitch) * frequency ** 2 - damping * s.pitchRate);
  s.rollRate +=
    dt * ((rollTarget - s.roll) * frequency ** 2 - damping * s.rollRate);
  s.pitch = limit(s.pitch + s.pitchRate * dt, 0.12);
  s.roll = limit(s.roll + s.rollRate * dt, 0.13);
}

// Rear axle lateral velocity (m/s, positive to the right of the cab).
// A braked tyre has less lateral grip. Countersteer restores it faster.
export function slide(
  state: typeof rest & { v: number; d: number },
  dt: number,
  brake: boolean,
  slow: boolean,
  mass: number,
  grip: number,
  sport = false,
) {
  const speed = Math.abs(state.v);
  if (slow || speed < 0.85) {
    state.sideSpeed = 0;
    return;
  }
  const steer = Math.sin(state.d) * Math.sign(state.v);
  const demand = (speed * speed * Math.abs(steer)) / 1.79;
  const threshold =
    grip * (brake ? 1.05 : sport ? 3.7 : 5.25) * (1 + 0.22 * mass);
  const excess = Math.max(0, demand - threshold);
  const counter = steer * state.sideSpeed > 0.025;
  const kick = (excess * (brake ? 3.9 : 1.55)) / (1 + 0.42 * mass);
  const decay = counter ? 7.5 : brake ? 1.4 : (sport ? 1.95 : 2.55) * grip;
  const fade = Math.min(1, (speed - 0.85) / 1.55);
  const target = -Math.sign(steer) * kick * fade;
  state.sideSpeed = limit(
    state.sideSpeed * Math.exp(-dt * decay) +
      (target * (1 - Math.exp(-dt * decay))) / decay,
    speed * (sport ? 0.39 : 0.73) * fade,
  );
  if (Math.abs(state.sideSpeed) < 0.008 && !excess) state.sideSpeed = 0;
}
