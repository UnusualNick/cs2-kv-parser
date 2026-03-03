import { Token } from "./types";

function tokenize(line: string): Token[] {
  const tokens: Token[] = [];
  const preparedLine = line.trim();
  if (preparedLine.length === 0) {
    return tokens;
  }

  if (preparedLine === "{") {
    tokens.push("{");
    return tokens;
  }
  if (preparedLine === "}") {
    tokens.push("}");
    return tokens;
  }
  let quotationCounter = 0;
  let buf = "";
  for (const char of preparedLine) {
    if (char === '"') {
      if (quotationCounter++ === 2) {
        tokens.push(buf);
        buf = "";
        quotationCounter = 0;
      }
    } else {
      buf += char;
    }
  }
  if (quotationCounter % 2 === 1) {
    throw new Error("Syntax error: Unbalanced quotation marks");
  }
  return tokens;
}
