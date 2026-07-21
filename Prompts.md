# Development record

The project started as a starter kanban board, so the main task was to replace that demo experience with a production-style vinyl wishlist manager. The app was rebuilt around a single, clear parent state model that keeps records, search, filters, validation, and notifications in React state.

The component structure stays intentionally simple. The main app component owns the data and passes callbacks down through props to the form, search/filter area, and record cards. That keeps the flow easy to review while still demonstrating proper prop drilling.

State flows as follows:
- The form collects user input and validates it before a record is created.
- A new record is added to the parent state and immediately reflected in the dashboard statistics and card list.
- Search and filter state are maintained separately and combined in a memoized view for the record list.
- Records are loaded from localStorage when the app starts and saved whenever the wishlist changes.

Validation is handled inline with clear feedback for missing fields and invalid release years. The interface uses accessibility-friendly labels, aria-invalid, and aria-live regions for notifications.

The app also includes edge-case handling for corrupted storage, empty search results, empty filter results, and initial loading so the experience never appears broken or blank.
