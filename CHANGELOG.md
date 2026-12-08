# Decision log — Weather Dashboard (Task 1)

## 2026-12-08 — Feature 1 baseline verification

- **Did:** Verified the existing Vite + React + TypeScript setup, Oxlint and Oxfmt configuration, and Husky pre-commit hook. `verify:harness`, `lint`, `format`, `build`, and `test` passed; no implementation files were changed.
- **Options considered:** None; this was a verification of the preconfigured starter, not a design decision.
- **Decision & justification:** No student design decision was made. Feature 1 was already configured in the starter and passed verification.
- **Concepts explained:** Existing project setup can be verified without reimplementing it.
- **TODO:** Begin Feature 2 after the student sketches component and state ownership.

## 2026-12-08 — Feature 2 search form state ownership

- **Did:** Chose the component/state boundary for the search form; no source code was changed.
- **Options considered:** Keep the draft city and units in `SearchBar` and send them to `App` on submit, or keep them in `App` and pass values and handlers to `SearchBar`; considered which parts need the draft values before submission.
- **Decision & justification:** Student chose to keep the state in `SearchBar`: “Until the search begins, these values are needed only by SearchBar.”
- **Concepts explained:** `useState` owns the React state; controlled inputs display state through `value` and update it through `onChange`. A form can pass its submitted values to a parent without exposing every keystroke.
- **TODO:** Implement the controlled search form in `src/components/SearchBar.tsx`, then connect it to the app layout and results area.
