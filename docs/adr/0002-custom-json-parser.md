# A custom JSON parser instead of JSON.parse

We need three things `JSON.parse` cannot give us: the exact line and column of the first syntax error, detection of duplicate keys with their paths, and lossless display of numbers beyond 2^53. We therefore parse every Document with a strict recursive-descent parser that produces an AST carrying source positions, and we format from that AST. Number nodes keep their original lexeme, so formatting never rounds a value through IEEE-754.

Consequences: the parser is project code and must be tested and maintained; no code path may round-trip a Document through `JSON.parse` or `JSON.stringify`; very large Documents (over roughly 25 MB) are rejected rather than risking an unresponsive tab.
