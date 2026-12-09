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
- **TODO:** Implement the controlled search form in `src/components/SearchBar/SearchBar.tsx`, then connect it to the app layout and results area.

## 2026-12-08 — Feature 2 search results and units selector

- **Did:** Added `SearchResults` and connected it to the submitted search request in `App`; the results area currently displays the city and units as placeholder content. No weather request is implemented yet.
- **Options considered:** Use a radio group or a `<select>` for the metric/imperial choice; considered fit beside the Search button and compactness.
- **Decision & justification:** Student chose `<select>` because it is more compact.
- **Concepts explained:** `SearchBar` keeps draft form state; `App` stores the submitted request and passes it to `SearchResults`.
- **TODO:** Use the shared `Units` type in `SearchResults` instead of `string`; make `pnpm format` pass; finish and verify the clear layout required by Feature 2. Weather fetching belongs to Feature 3.

## 2026-12-08 — Feature 2 typing and formatting follow-up

- **Did:** Tightened `SearchResults` to accept the exported `SearchRequest` type, whose `units` field uses the shared `Units` union, and formatted the component. `pnpm lint`, `pnpm build`, `pnpm format`, and `pnpm test` pass; the test suite currently has one smoke test.
- **Options considered:** None; this follow-up resolves the type and formatting items from the previous Feature 2 entry.
- **Decision & justification:** No new design decision; the previously logged state ownership and `<select>` choices remain.
- **Concepts explained:** A shared request type carries the `Units` constraint across the component boundary.
- **TODO:** Finish and verify the clear layout required by Feature 2. Weather fetching belongs to Feature 3; behavior-focused component tests belong to the testing work in Feature 8.

## 2026-12-08 — Feature 3 weather-fetching approach

- **Did:** Chose Open-Meteo as the weather API, a custom hook for the request lifecycle, `AbortController` for cleanup, and MSW to isolate network requests in tests. No Feature 3 source code has been written yet.
- **Options considered:** Open-Meteo, another key-free API, or a local mock; fetch logic inline in `App` or in a custom hook; abort obsolete requests or ignore stale responses; Vitest request mocks or MSW. Criteria included avoiding credentials/backend setup, exercising real geocoding and HTTP requests, separating reusable request logic from UI, and stopping unnecessary work after a new search.
- **Decision & justification:** Student chose Open-Meteo because it avoids registration, API keys, and a backend while exercising coordinates and HTTP; MSW will isolate network requests in tests. A custom hook keeps request logic separate, reusable, and easier to test. `AbortController` cancels requests made obsolete by a later search or effect cleanup.
- **Concepts explained:** A custom hook can encapsulate stateful request logic; an effect cleanup function can abort its in-flight request; MSW intercepts network traffic for tests.
- **TODO:** Define the weather hook's input and returned state before implementing Feature 3.

## 2026-12-09 — Feature 3 weather fetching and error handling

- **Did:** Implemented Open-Meteo geocoding and current-weather requests through `useWeather`, including selected units, loading state, abort cleanup, response validation, and categorized user-facing errors. `pnpm lint`, `pnpm format`, `pnpm build`, and `pnpm test` pass; the test suite still contains only the starter smoke test.
- **Options considered:** Followed the previously logged choices: Open-Meteo, a custom hook, `AbortController`, and distinct user-facing error categories.
- **Decision & justification:** The student's previously recorded Feature 3 decisions remain unchanged; no new design decision was made in this implementation checkpoint.
- **Concepts explained:** Network failures are normalized at the fetch boundary; the error mapper converts typed failures into UI-safe messages; aborted obsolete requests are ignored.
- **TODO:** Add request and error behavior tests with MSW under Feature 8.
