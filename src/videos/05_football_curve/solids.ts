// Football-curve solids for the checkers: goal posts/bar, net frame, wall blocks, bench, crates.
// Boxes are [x0, x1, y0, y1, z0, z1, name]. The net panels are wireframe (see-through), so they
// are excluded from LOGIC_SOLIDS (nobody stands in them) but kept in SOLIDS for camera checks.
type Box = [number, number, number, number, number, number, string];
const POST_R = 0.1;
const goal: Box[] = [
  [-3.66 - POST_R, -3.66 + POST_R, 0, 2.44, -14.1, -13.9, 'goal post L'],
  [3.66 - POST_R, 3.66 + POST_R, 0, 2.44, -14.1, -13.9, 'goal post R'],
  [-3.66, 3.66, 2.44 - POST_R, 2.44 + POST_R, -14.1, -13.9, 'crossbar'],
  [-3.66 - 0.06, -3.66 + 0.06, 0, 2.44, -15.35, -14.0, 'net frame L'],
  [3.66 - 0.06, 3.66 + 0.06, 0, 2.44, -15.35, -14.0, 'net frame R'],
  [-3.66, 3.66, 2.38, 2.5, -15.35, -14.0, 'net top frame'],
  [-3.66, 3.66, 0, 2.44, -15.45, -15.25, 'net back'],
];
const blocks: Box[] = [-1.95, -0.65, 0.65, 1.95].map((x) => [x - 0.55, x + 0.55, 0, 1.1, -7.3, -6.8, 'wall block'] as Box);
const dressing: Box[] = [
  [-5.25, -3.95, 0, 0.9, 2.0, 3.2, 'bench'],
  [3.95, 4.85, 0, 0.72, 1.35, 2.25, 'crates'],
];
export const SOLIDS: Box[] = [...goal, ...blocks, ...dressing];
export const LOGIC_SOLIDS: Box[] = SOLIDS.filter((b) => !b[6].startsWith('net'));
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
