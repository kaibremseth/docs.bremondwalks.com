## Inline Status Toggle for Planned Tours on Dashboard

Add a compact inline status switcher on each planned tour card in the Dashboard's "On the horizon" section. When an admin changes the status, it saves immediately via the same backend as the edit page, invalidates the tour cache, and the card smoothly moves to its new section (e.g., Planned → Completed).

### User-visible changes
- On the Dashboard, each upcoming tour card gets a small inline status dropdown for admins
- Choose between Planned / Completed / Pending Details
- Saving shows a subtle loading state; on success the tours list refreshes and toast confirms
- The card disappears from upcoming and reappears in completed when marked done — stats update automatically

### Files to change

#### 1. Server function — `src/lib/tours.functions.ts`
Add `updateTourStatus` server function:
- Input: `{ id: string, status: "Planned" | "Completed" | "Pending Details" }`
- Admin-gated via `ensureAdmin`
- Only updates the `status` column on the matching tour row
- Returns `{ success: true }`

#### 2. TourCard component — `src/components/TourCard.tsx`
- Add optional prop: `onStatusChange?: (id: string, status: TourStatus) => void`
- Add optional prop: `statusChanging?: boolean` (for loading spinner)
- For admin users, add a compact inline `<Select>` in the top-right action area (next to edit/delete buttons)
- The Select shows the current status and lets the admin pick a new one
- While `statusChanging` is true, disable the Select and show a tiny spinner
- Keep all existing card layout and mobile responsiveness intact

#### 3. Dashboard page — `src/routes/_app/index.tsx`
- Import `updateTourStatus` from `src/lib/tours.functions.ts`
- Wrap it with `useServerFn`
- Create a `useMutation` that calls `updateTourStatus` with `{ id, status }`
- On `onSuccess`: invalidate `["tours"]` query and show toast success (e.g. "Status updated")
- On `onError`: show toast error
- Pass the mutation function and `isPending` to each `TourCard` in the `upcoming.map()` section

#### 4. Translations — `src/i18n/translations.ts`
Add EN + NO keys:
- `"tour.status.updated"` = "Status updated"
- `"tour.status.change"` = "Change status"

### Design details
- Compact Select: `h-7`, `text-[10px] uppercase tracking-[0.15em]`, glass-strong backdrop, rounded-full
- Positioned in the existing top-right action cluster alongside edit/delete buttons
- On mobile: buttons shrink or wrap gracefully (existing flex gap-2 handles this)
- Loading state: a tiny `Loader2` spinner replacing the chevron icon

### Out of scope
- Status change on the "Next Destination" featured card (only on upcoming tour cards)
- Status change on Upcoming or Completed list pages (only Dashboard)
- Animations for card exit/entry (handled naturally by React re-render + existing `animate-fade-up`)
