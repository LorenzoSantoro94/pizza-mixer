// @ts-nocheck
import {readFileSync, createWriteStream} from 'fs';
import {combinations} from 'simple-statistics';
import _ from 'lodash';

let plates;
run();

function run() {
  const set = JSON.parse(readFileSync('set.json'));
  plates = set.plates;
  const gear = set.gear;
  const ws = createWriteStream('table.csv');

  for (const {name, type, baseWeight, slots} of gear) {
    writeTable(ws, name, baseWeight, calc(type === 'barbell', baseWeight, slots));
  }

  ws.close();
}

function readSet() {
}

function calc(isBilancere, base, slots) {
  const rawCombos = [];
  let availablePizze = plates;
  if (isBilancere) {
    availablePizze = availablePizze.concat(plates);
  }

  for (let len = 1; len <= slots; len++) {
    rawCombos.push(
      combinations(availablePizze, len)
        // First element is total weight
        .map(set => [base + _.sum(set) * 2].concat(set.toSorted((a, b) => b - a)))
    );
  }

  // Clean up dupes
  const cleanCombos = [];
  for (const sets of Object.values(_.groupBy(_.flatten(rawCombos), '0'))) {
    // Keep the shortest combination
    cleanCombos.push(_.minBy(sets, 'length'));
  }

  return _.sortBy(cleanCombos, '0');
}

function writeTable(ws, title, base, combos) {
  // Header
  ws.write(title);
  ws.write(',');
  ws.write(base.toString());
  ws.write('\n');

  // Body
  for (const set of combos) {
    ws.write(set.shift().toString());
    ws.write(',,');
    ws.write(set.join(','));
    ws.write('\n');
  }

  ws.write('\n');
}
