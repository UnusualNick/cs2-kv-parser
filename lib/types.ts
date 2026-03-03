type ArrayStartToken = "{";

type ArrayEndToken = "}";

type StringToken = string;

type Token = ArrayStartToken | ArrayEndToken | StringToken;

export { Token };
