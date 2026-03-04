import * as path from "path";
import { expect, test } from "bun:test";
import { performance } from "perf_hooks";

import * as main from "../lib/main";

const deserialize = main.deserialize;

import * as fs from "fs";

const createDuplicateKeyArray = (arr: any[]) => {
  const res = [...arr] as any;
  res._duplicateKeyBrand = true;
  return res;
};
const deserializeFile = (path: string, encoding?: any): any => {
  return deserialize(fs.readFileSync(path, encoding));
};

const testDeserialize = (kvstring: string, expected: any) => () => {
  const result = deserialize(kvstring);
  expect(result).toEqual(expected);
};

test(
  "deserialize string",
  testDeserialize(`"A" { "B" "C" }`, {
    A: {
      B: "C",
    },
  }),
);

test(
  "deserialize multiline-string",
  testDeserialize(
    `"A" { "B" "C
    D
    E
    F" }`,
    {
      A: {
        B: `C
    D
    E
    F`,
      },
    },
  ),
);

test(
  "deserialize string with escaped quote",
  testDeserialize(`"A" { "B"  "C\\"D" }`, {
    A: {
      B: `C"D`,
    },
  }),
);

test(
  "deserialize array",
  testDeserialize(
    `"A" { "B" {
        "1"    "C"
        "2"    "D"
    } }`,
    {
      A: {
        B: {
          "1": "C",
          "2": "D",
        },
      },
    },
  ),
);

const testFilePath = (fileName: string) =>
  path.join(__dirname, "testcases", fileName);

test("deserialize buffer", () => {
  const filename = testFilePath("basic.kv");
  const result = deserializeFile(filename);
  expect(result).toEqual({ A: { B: "C" } });
});

test("deserialize with BOM", () => {
  const filename = testFilePath("basic-BOM.kv");
  const result = deserializeFile(filename);
  expect(result).toEqual({ A: { B: "C" } });
});

test("deserialize with utf16le", () => {
  const filename = testFilePath("basic-utf16le.kv");
  const result = deserializeFile(filename, "utf16le");
  expect(result).toEqual({ A: { B: "C" } });
});

testDeserializeFile("basic.kv", { A: { B: "C" } });
testDeserializeFile("basic2.kv", { A: { B: "C", D: "E" } });
testDeserializeFile("nested.kv", { A: { B: { C: { D: {} } } } });
testDeserializeFile("comments.kv", { A: { B: { C: { D: "value" } } } });
testDeserializeFile("commentsMultiLine.kv", {
  A: { B: { COMMENT: "/*OR NOT*/" } },
});
testDeserializeFile("commenteof.kv", {});
testDeserializeFile("stringescapes.kv", {
  Test: { A: '3"5', B: "A\\", C: "\\" },
});
testDeserializeFile("multipleroots.kv", {
  root1: { A: "B" },
  root2: { C: "D" },
});
testDeserializeFile("duplicatekeys.kv", {
  root: {
    key1: createDuplicateKeyArray([
      "2",
      { key2: createDuplicateKeyArray(["5", "6"]) },
      { key3: "4" },
    ]),
  },
});
testDeserializeFile("duplicaterootkeys.kv", {
  root: createDuplicateKeyArray([
    { key1: "2", key2: "4" },
    { key1: "3", key2: "5" },
  ]),
});

function testDeserializeFile(fileName: string, expected: any) {
  test(`deserializeFile (${fileName})`, () => {
    const path = testFilePath(fileName);
    const kvobject = deserializeFile(path);

    expect(kvobject).toEqual(expected);
  });
}

testCanParse("vkv/comment_singleline.vdf");
testCanParse("vkv/comment_singleline_wholeline.vdf");
testCanParse("vkv/comment_singleline_singleslash.vdf");
testCanParse("vkv/comment_singleline_singleslash_wholeline.vdf");
testCanParse("vkv/duplicate_keys.vdf");
testCanParse("vkv/duplicate_keys_object.vdf");
testCanParse("vkv/empty.vdf");
testCanParse("vkv/escaped_backslash.vdf");
testCanParse("vkv/escaped_backslash_not_special.vdf");
testCanParse("vkv/escaped_garbage.vdf");
testCanParse("vkv/escaped_quotation_marks.vdf");
testCanParse("vkv/escaped_whitespace.vdf");
testCanParse("vkv/legacydepotdata_subset.vdf");
testCanParse("vkv/list_of_values.vdf");
testCanParse("vkv/list_of_values_empty_key.vdf");
testCanParse("vkv/list_of_values_skipping_keys.vdf");
testCanParse("vkv/nested_object_graph.vdf");
testCanParse("vkv/object_person.vdf");
testCanParse("vkv/object_person_attributes.vdf");
testCanParse("vkv/object_person_mixed_case.vdf");
testCanParse("vkv/serialization_expected.vdf");
testCanParse("vkv/steam_440.vdf");
testCanParse("vkv/top_level_list_of_values.vdf");
testCanParse("vkv/type_guessing.vdf");

function testCanParse(fileName: string) {
  test(`can deserialize (${fileName})`, () => {
    const path = testFilePath(fileName);
    const kvobject = deserializeFile(path);
  });
}

benchmark("benchmark/dota_english.txt");
benchmark("benchmark/items.txt");
benchmark("benchmark/npc_units.txt");
benchmark("benchmark/weapon_ak47.txt");

function benchmark(fileName: string) {
  test(`can deserialize (${fileName})`, () => {
    const path = testFilePath(fileName);

    const start = performance.now();

    const kvobject = deserializeFile(path);

    const duration = performance.now() - start;

    console.log(`Deserializing ${fileName} took ${duration}ms.`);
  });
}
