# Vinyl Wishlist Manager

A polished React + Vite application for an indie record store to track customer vinyl demand, manage follow-ups, and keep a clear sales pipeline for the team.

## Features

- Dashboard overview with live statistics for total, high priority, contacted, and available records
- Professional form to add vinyl requests with inline validation and accessible error states
- Real-time global search across title, artist, and genre
- Priority and status filters that work together with search
- Status updates, delete actions, and persistence through localStorage
- Accessible empty states and a loading experience for initial data hydration

## Tech stack

- React
- Vite
- JavaScript/JSX
- CSS

## Component structure

- App: owns the main application state and data flow
- Header: displays the tool title and context
- StatsOverview: renders the four dashboard metrics
- AddVinylForm: handles form input, validation, and submission
- SearchAndFilters: manages search and filter controls
- WishlistList: renders the list of matching records
- VinylCard: shows a single record with status controls and delete action
- EmptyState: handles empty results states
- LoadingState: shows the initial loading experience

## State management approach

The app uses React state with simple prop drilling rather than any external state library. The parent component keeps the wishlist records, form state, search term, filters, validation errors, and notifications in local state.

## React concepts used

- useState for form state, records, filters, search term, loading state, and notifications
- useEffect for loading initial records from localStorage and saving changes back to storage
- Props and prop drilling for passing data and callbacks between components

## localStorage persistence

Records are persisted in browser localStorage using the key vinyl-wishlist-manager-records. On startup the app attempts to restore saved records and safely falls back to realistic sample data if storage is missing or invalid.

## Validation

The add form validates required title, artist, and genre values plus a valid release year. Validation errors appear inline and the form blocks submission until the data is valid.

## Input sanitization

User-entered text is sanitized before it is written into state or storage. Dangerous markup and event-handler patterns are removed with a simple text-only sanitizer.

## Accessibility

The interface uses semantic HTML, visible labels, meaningful button names, keyboard-friendly controls, visible focus states, and aria-live notifications for success and error messaging.

## Run locally

1. Install dependencies with npm install
2. Start the development server with npm run dev
3. Open the local Vite URL in your browser

## Build for production

Run npm run build to generate a production build.
