// n8n data table nodes. Tables are found by name, so an import needs no setup.

import { node } from './nodes.js';

const TYPE = 'n8n-nodes-base.dataTable';
const VERSION = 1.1;

const byName = (table) => ({ __rl: true, mode: 'name', value: table.name });

/** Maps columns to fields of an object expression. */
function mapping(table, row, columns = Object.keys(table.columns)) {
  return {
    mappingMode: 'defineBelow',
    value: Object.fromEntries(columns.map((column) => [column, `={{ ${row}.${column} }}`])),
    matchingColumns: [],
    schema: columns.map((column) => ({
      id: column,
      displayName: column,
      type: table.columns[column],
      required: false,
      defaultMatch: false,
      display: true,
      readOnly: false,
      removed: false,
    })),
  };
}

const matching = (column, row) => ({
  matchType: 'allConditions',
  filters: { conditions: [{ keyName: column, condition: 'eq', keyValue: `={{ ${row}.${column} }}` }] },
});

/** Does nothing if the table already exists. */
export function createTable(name, table, position) {
  const column = Object.entries(table.columns).map(([key, type]) => ({ name: key, type }));
  const parameters = {
    resource: 'table',
    operation: 'create',
    tableName: table.name,
    columns: { column },
    options: { createIfNotExists: true },
  };
  return node(name, TYPE, VERSION, position, parameters);
}

/** All rows. A missing or empty table gives one empty item, so the workflow goes on. */
export function getRows(name, table, position) {
  const parameters = { resource: 'row', operation: 'get', dataTableId: byName(table), returnAll: true };
  return node(name, TYPE, VERSION, position, parameters, {
    alwaysOutputData: true,
    executeOnce: true,
    onError: 'continueRegularOutput',
  });
}

export function addRow(name, table, row, position, { stopOnError = false } = {}) {
  const parameters = {
    resource: 'row',
    operation: 'insert',
    dataTableId: byName(table),
    columns: mapping(table, row),
    options: {},
  };
  return node(
    name,
    TYPE,
    VERSION,
    position,
    parameters,
    stopOnError ? {} : { onError: 'continueRegularOutput' },
  );
}

/** Adds the row, or updates the one with the same `match` column. */
export function saveRow(name, table, { match, row }, position) {
  const parameters = {
    resource: 'row',
    operation: 'upsert',
    dataTableId: byName(table),
    ...matching(match, row),
    columns: mapping(table, row),
    options: {},
  };
  return node(name, TYPE, VERSION, position, parameters);
}

export function updateRow(name, table, { match, row, columns }, position) {
  const parameters = {
    resource: 'row',
    operation: 'update',
    dataTableId: byName(table),
    ...matching(match, row),
    columns: mapping(table, row, columns),
    options: {},
  };
  return node(name, TYPE, VERSION, position, parameters);
}
