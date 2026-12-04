import { generalCommands } from './commands/general.js';
import { journeyCommands } from './commands/journey_guide.js';
import { roteCommands } from './commands/rote.js';
import { twCommands } from './commands/tw.js';

export const commands = [
  ...generalCommands,
  ...journeyCommands,
  ...roteCommands,
  ...twCommands,
];