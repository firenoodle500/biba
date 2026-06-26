import xlsx from "xlsx";
import * as fs from "node:fs";

const EXCEL_FILES = [
  "./data/1/Dictionary(Eng-Myan)Wordlist_Part_A.xls",
  "./data/1/Dictionary(Eng-Myan)Wordlist_Part_B.xls",
];

function excelToJson(fileName) {
  const workbook = xlsx.readFile(fileName);
  const sheetName = workbook.SheetNames[0];
  const workSheet = workbook.Sheets[sheetName];

  return xlsx.utils.sheet_to_json(workSheet);
}

const words = new Set();
const dictionaries = new Map();

function addDictionary(values) {
  for (const value of values) {
    const { word, state, def } = value;
    if (!word) continue;
    words.add(word);

    if (!def) continue;

    if (!dictionaries.has(word)) {
      dictionaries.set(word, []);
    }

    dictionaries.get(word).push({ state, def });
  }
}

// main

for (const file of EXCEL_FILES) {
  addDictionary(excelToJson(file));
}

const termStatements = [];
const meaningStatements = [];

let termId = 1;
let meaningId = 1;

for (const word of words) {
  termStatements.push(
    `(${termId}, 'en', '${word.replace(/'/g, "''").replace(/\\/g, "")}')`,
  );

  if (!dictionaries.has(word)) {
    termId++;
    continue;
  }

  const dictionary = dictionaries.get(word);
  for (const dict of dictionary) {
    const state = dict.state.replace(/'/g, "''").replace(/\\/g, "");
    const def = dict.def.replace(/'/g, "''").replace(/\\/g, "");

    meaningStatements.push(
      `(${meaningId}, ${termId}, 'mm', '[${state || '-'}] ${def}')`,
    );

    meaningId++;
  }

  termId++;
}

const chunkSize = 250;

const termStatementChunks = Array.from(
  { length: Math.ceil(termStatements.length / chunkSize) },
  (_, index) => termStatements.slice(index * chunkSize, (index + 1) * chunkSize)
)

const meaningStatementChunks = Array.from(
  { length: Math.ceil(meaningStatements.length / chunkSize) },
  (_, index) => meaningStatements.slice(index * chunkSize, (index + 1) * chunkSize)
)

for (let i = 0; i < termStatementChunks.length; i++) {
  const chunk = termStatementChunks[i]

  fs.appendFileSync(
    `./drizzle/data_0000_terms.sql`,
    `\nINSERT INTO terms (id, lang, word) VALUES\n` + chunk.join(",\n") + `;`,
  );
}

for (let i = 0; i < meaningStatementChunks.length; i++) {
  const chunk = meaningStatementChunks[i]

  fs.appendFileSync(
    `./drizzle/data_0001_meanings.sql`,
    `\nINSERT INTO meanings (id, term_id, lang, definition) VALUES\n` + chunk.join(",\n") + `;`,
  )
}
