Use `structuredClone` for a deep copy; it handles nested objects, arrays, `Map`, `Set` and `Date`.

It cannot copy:

- functions
- DOM nodes
- class prototypes (you get a plain object back)

Next: replace the `JSON.parse(JSON.stringify(x))` call in `src/state.js`.
