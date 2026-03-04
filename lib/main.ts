import { Token } from "./types";

function tokenize(text: string): Token[] {
  const tokens: Token[] = [];
  let inString = false;
  let escapeNext = false;
  let buf = "";

  for (let i = 0; i < text.length; i++) {
    const char = text[i];

    if (inString) {
      if (escapeNext) {
        buf += char;
        escapeNext = false;
      } else if (char === "\\") {
        escapeNext = true;
      } else if (char === '"') {
        tokens.push(buf);
        buf = "";
        inString = false;
      } else {
        buf += char;
      }
    } else {
      if (char === '"') {
        inString = true;
      } else if (char === "{" || char === "}") {
        tokens.push(char);
      }
    }
  }

  if (inString) {
    throw new Error("Syntax error: Unbalanced quotation marks");
  }

  return tokens;
}

export function deserialize(text: string | Buffer): any {
  if (Buffer.isBuffer(text)) {
    text = text.toString("utf8");
  }
  const tokens = tokenize(text as string);
  let pos = 0;

  function parseObject(): any {
    const obj: any = {};

    while (pos < tokens.length) {
      if (tokens[pos] === "}") {
        pos++; // consume }
        return obj;
      }

      const key = tokens[pos];
      pos++; // consume key

      let value: any;
      if (tokens[pos] === "{") {
        pos++; // consume {
        value = parseObject();
      } else {
        value = tokens[pos];
        pos++; // consume string value
      }

      obj[key] = value;
    }

    return obj;
  }

  // Root is just an object without the enclosing {}
  return parseObject();
}
