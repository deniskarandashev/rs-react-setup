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

## 2026-12-09 — Saved-locations reducer choice

- **Did:** Student chose `useReducer` for the saved-locations collection; no implementation code was changed.
- **Options considered:** `useState` or `useReducer`; considered consistency of add/remove/refetch and per-item lifecycle updates, plus isolated testability. Reading: `docs/hooks.md` → Basic Hooks (`useState`) and Advanced Hooks (`useReducer`).
- **Decision & justification:** Student chose `useReducer`: “очевидно что useReducer - мы накапливаем сущности”.
- **Concepts explained:** A reducer centralizes state transitions behind typed actions.
- **TODO:** Decide how weather success becomes a saved-location action and when that update is triggered.

## 2026-12-09 — Save successful searches automatically

- **Did:** Student chose to save a location after a successful search; no implementation code was changed.
- **Options considered:** Save automatically after success or save only after an explicit user action; considered whether any successful lookup should change the saved list, user control, duplicate prevention, and where the update is initiated. Reading: `docs/TASK.md` → Feature 4 and `docs/hooks.md` → Basic Hooks (`useEffect`).
- **Decision & justification:** Student chose automatic saving: “успешный поиск говорит о том что запрос корректный - незачем сохранять некорректные данные”.
- **Concepts explained:** A reducer action must carry the domain data needed to update the saved-location collection.
- **TODO:** Sketch where geocoding and weather data are combined into a complete `SavedLocation` and how success triggers one reducer action outside render.

## 2026-12-09 — Deferring the uniqueness rule

- **Did:** Identified repeated dispatch during render as the source of unbounded saved-list growth; no implementation code was changed.
- **Options considered:** Define duplicates by normalized city name, city plus country, or city plus units; criteria include whether same-name cities and different units should be separate. No uniqueness rule was selected.
- **Decision & justification:** Deferred by student — first explain how the render-update loop causes memory growth; revisit the uniqueness rule afterward.
- **Concepts explained:** A state update during render can restart rendering; random IDs make each repeated add appear new.
- **TODO:** Decide the stable business key for uniqueness and sketch the successful-search data flow before implementation.

## 2026-12-11 — Preventing removed locations from returning

- **Did:** Moved auto-save out of the `SearchResults` render body into an effect, guarded by the successful request ID, and added a regression test that searches, removes the saved location, and verifies the empty state remains.
- **Options considered:** Implemented the selected one-time success effect; alternatives were saving from request-completion handling or requiring explicit user action.
- **Decision & justification:** Student chose the one-time success effect; justification remains owed as recorded above.
- **Concepts explained:** Effects run after rendering; a ref stores which request was already saved without causing another render, so deleting the location does not replay the same save.
- **TODO:** `pnpm test -- src/App.test.tsx` and `git diff --check` pass. Build and lint remain blocked by existing unused imports in `src/App.tsx`; lint also reports inline-comment warnings in `src/types/weather.ts`. `pnpm format` reports pre-existing formatting issues in other modified files.

## 2026-12-11 — Feature 4 temperature shape clarification

- **Did:** Student updated the Feature 4 example in `docs/TASK.md` from `weather.tempC` to `weather.temp`, aligning the task shape with the selected raw API value and per-location `units`. The coordinator clarified in chat that the interface was an example and could be modified.
- **Options considered:** Keep the example's Celsius-specific field and normalize cached values, or retain the raw API temperature and make the field unit-neutral. The student selected the latter; `units` identifies the temperature's unit.
- **Decision & justification:** Student chose the raw value with a unit-neutral field because it is universal and avoids frontend conversion logic.
- **Concepts explained:** The `tempC` name implies Celsius; `temp` paired with `units` represents the raw measurement without that mismatch.
- **TODO:** The data-shape discrepancy is resolved between `docs/TASK.md` and `SavedLocation`; add a focused Refetch behavior test before considering the feature verified.

## 2026-12-11 — Feature 5 localStorage persistence

- **Did:** Added the reusable `useLocalStorage` hook and connected the saved-locations state in `App` to it. The hook reads the initial value from localStorage and writes state changes back. `pnpm test`, `pnpm build`, `pnpm lint`, and targeted formatting checks pass.
- **Options considered:** Inline persistence or a reusable custom hook; Feature 5 explicitly requires the reusable `useLocalStorage` hook. Reading: `docs/TASK.md` → Feature 5; `docs/hooks.md` → Custom Hooks.
- **Decision & justification:** No discretionary implementation choice: the task requires a custom hook for persistence, so `useLocalStorage` was implemented and used by `App`.
- **Concepts explained:** A lazy state initializer reads persisted data on mount; an effect synchronizes later state changes to localStorage.
- **TODO:** The suite currently has only the starter heading smoke test; add a hook/persistence test and verify restoration after reload as part of Feature 8.

## 2026-12-11 — Feature 7 Error Boundary placement

- **Did:** Reviewed the Error Boundary, fallback, logging, and test trigger. The boundary mechanics are present, but the current `App` places the boundary only around `TestComponent`; no source code was changed.
- **Options considered:** Keep the boundary around only the demo widget or place it around the main UI subtree together with the test trigger. Criteria: which render failures should be contained and which UI subtree should remain independent. Reading: `docs/README.md` → Error Boundary design.
- **Decision & justification:** Student chose the main UI subtree: “Error Boundary should catch unexpected errors during rendering of React components that can make the corresponding part of the interface unusable. The chosen subtree should be independent.”
- **Concepts explained:** An Error Boundary only catches render errors in its descendants; components outside its subtree are not protected by it.
- **TODO:** Adjust the boundary placement in `App`; the Feature 7 files currently fail targeted Oxfmt checks. Add a behavior test for the fallback and test trigger under Feature 8.

## 2026-12-11 — Feature 7 independent error-boundary areas

- **Did:** Rechecked the updated `App`: the test demo and primary application UI now sit inside separate Error Boundary instances.
- **Options considered:** Use one shared boundary for the main UI and demo, or keep separate boundaries so errors in each functional area are isolated.
- **Decision & justification:** Student chose separate boundaries because “we will consider these two different functional areas.”
- **Concepts explained:** Separate boundaries contain failures to their respective subtrees; a demo error need not replace the main application UI.
- **TODO:** The current placement matches the selected design. `pnpm test`, `pnpm build`, and `pnpm lint` pass; targeted Oxfmt checks still fail. Add an automated fallback/trigger test under Feature 8.

## 2026-12-12 — Feature 8 unit and coverage tests

- **Did:** Added behavior tests for the app, Error Boundary, saved locations/refetch, search form, `useLocalStorage`, `useWeather`, error utilities, reducer, and weather API. All external weather requests are mocked. `pnpm build`, `pnpm format`, `pnpm coverage`, and `pnpm lint` pass.
- **Options considered:** Vitest mocks or MSW for network isolation; tests use Vitest mocks for the weather API and fetch boundary.
- **Decision & justification:** No additional student design decision was made in this verification update; the tests follow the existing Feature 8 requirements and selected stack.
- **Concepts explained:** Behavior tests assert user-visible outcomes and state transitions; service tests isolate and validate API request/response behavior.
- **TODO:** 40 tests pass across 9 files. Coverage: statements 93.15%, branches 89.67%, functions 100%, lines 96.53%. Oxlint exits successfully but reports `max-lines-per-function` warnings in `useWeather.test.ts`, `weatherApi.test.ts`, and `SavedLocations.test.tsx`; consider splitting these tests.
