# 05: Repair near-JSON

**What to build:** When a Document fails to parse because of comments, single-quoted strings, unquoted keys, or trailing commas, a Repair action rewrites it into strict JSON, reports exactly which kinds of fixes were applied, and re-validates. It never edits text inside string values beyond quote conversion and never invents missing values.

**Blocked by:** 02

**Status:** done

- [x] Repair removes `//` and `/* */` comments outside strings
- [x] Repair converts single-quoted strings to double-quoted strings with correct escaping
- [x] Repair quotes bare object keys and removes commas before `}` or `]`
- [x] Repair reports the fix kinds applied and the viewer re-parses the result
- [x] Unfixable input still shows the error and the applied fixes
- [x] Unit tests cover each fix kind, tricky string contents, and unfixable cases
