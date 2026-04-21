# Lost & Found — Digital Notice Board
### Product Requirements Document (PRD) · v1.0

---

| | |
|---|---|
| **Project Name** | Lost & Found Digital Notice Board |
| **Version** | v1.0 |
| **Status** | Draft — Awaiting Review |
| **Created** | April 2025 |
| **Platform** | Web Application (Appwrite Backend) |

---

## 1. Product Overview

The Lost & Found Digital Notice Board is a web-based platform that enables users to report, discover, and claim lost items in a shared community space (e.g. a campus, office, or residential complex). It replaces physical notice boards with a dynamic, searchable, and real-time digital experience backed by Appwrite as the database and storage layer.

### Problem Statement

> Physical lost-and-found boards are inefficient — items go unnoticed, notices fade, and there is no structured way to search or claim items. A digital solution with real-time updates and image support dramatically increases the chance of reuniting owners with their belongings.

### Goals & Success Metrics

| Goal | Description | Target |
|------|-------------|--------|
| Discoverability | Users can find their lost item quickly | Search response < 500ms |
| Reporting ease | Submitting a lost item takes under 2 minutes | Avg. form completion < 2 min |
| Claim accuracy | Claimed items are removed from the board instantly | Status update latency < 1s |
| Image support | Visual context helps identification | Upload success rate > 99% |
| Mobile-friendly | Works on phones and tablets | Mobile usability score > 90/100 |

---

## 2. Scope

- Item Reporting Form (create lost item entry)
- Public Notice Board (grid view of all lost items)
- Live Search with Appwrite database queries
- Claim Button to update item status
- Optional image upload per item
- Appwrite database & storage integration

---

## 3. Feature Specifications

### 3.1 Report Item Form

Allows any user to submit a lost item entry. On submission, the record is written to the Appwrite database with a default status of `Lost`.

#### Form Fields

| Field | Description | Type | Required |
|-------|-------------|------|----------|
| Item Name | Short descriptive name of the item | Text input | Yes |
| Location Found | Where the item was found / last seen | Text input | Yes |
| Contact Email | Email address for the finder/reporter | Email input | Yes |
| Image | Optional photo of the item | File upload (image) | No |

#### Acceptance Criteria

- All required fields must be validated before submission.
- Contact Email field must follow a valid email format.
- Image uploads must be limited to JPG, PNG, WEBP and a maximum of 5 MB.
- On successful submission, the item immediately appears on the board with `status = "Lost"`.
- A success toast/notification is shown to the user after submission.
- Form resets to empty after successful submission.

---

### 3.2 The Notice Board

Displays all items with a status of `Lost` in a responsive grid layout. Each card surfaces the essential information and the Claim action.

#### Card Contents

- Item image (or a placeholder icon if none was uploaded)
- Item Name (prominent)
- Location Found
- Contact Email
- Date reported
- Status badge (`Lost` — yellow · `Claimed` — green)
- Claim Button (visible only on `Lost` items)

#### Acceptance Criteria

- Board fetches only items with `status = "Lost"` on initial load.
- Grid is responsive: 1 column on mobile, 2 on tablet, 3 on desktop.
- Empty state message shown when no items exist.
- Items are sorted by most recently reported first.

---

### 3.3 Search API

Provides real-time filtering of the board based on keyword input. Queries are sent to Appwrite and results replace the current board view.

#### Behaviour

- Search bar is prominently placed above the board grid.
- Debounce of 300ms is applied so queries are not fired on every keystroke.
- Query uses Appwrite's full-text or `contains` search on the `item_name` field.
- Results are limited to items with `status = "Lost"`.
- When the search bar is cleared, the full board is restored.
- "No results found" empty state is shown for zero matches.

#### Example Flow

```
User types "Keys"
  → 300ms debounce fires
  → App queries Appwrite: item_name contains "Keys" AND status = "Lost"
  → Board re-renders showing only matching cards
```

---

### 3.4 Claim Button

Each `Lost` item card includes a Claim button. Clicking it updates the item record in Appwrite from `Lost` to `Claimed` and immediately removes the card from the main board view.

#### Acceptance Criteria

- Claim button is visible only on items with `status = "Lost"`.
- On click, a confirmation prompt is shown: *"Are you sure you want to claim this item?"*
- On confirmation, the Appwrite document is updated: `status → "Claimed"`.
- The card is removed from the board view within 1 second of the database update.
- If the update fails, an error toast is shown and the card remains.
- The action is irreversible from the UI (no undo).

---

## 4. Routes

### Frontend Routes

| Route | Page | Description |
|-------|------|-------------|
| `/` | Home / Notice Board | Displays the full grid of all `Lost` items with search bar |
| `/report` | Report Item Form | Form to submit a new lost item |
| `/item/:id` | Item Detail | Full detail view of a single item card |

### API Routes (Appwrite Backend)

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/items` | Fetch all items with `status = "Lost"` |
| `GET` | `/items?search=<query>` | Fetch filtered items matching the search keyword |
| `GET` | `/items/:id` | Fetch a single item by ID |
| `POST` | `/items` | Create a new lost item entry |
| `PATCH` | `/items/:id/claim` | Update item status from `Lost` → `Claimed` |
| `POST` | `/items/:id/image` | Upload an image and attach URL to the item record |

> **Note:** All routes are handled via the Appwrite SDK on the client side. There is no custom REST server — the above represents logical operations mapped to Appwrite Database and Storage calls.

---

## 5. Data Model

**Appwrite Collection:** `lost_items`

| Field | Description | Type | Required |
|-------|-------------|------|----------|
| `item_id` | Auto-generated unique identifier | String (auto) | Yes |
| `item_name` | Name of the lost item | String | Yes |
| `location_found` | Location where item was found | String | Yes |
| `contact_email` | Reporter's email address | String (email) | Yes |
| `image_url` | Appwrite Storage file URL | String (nullable) | No |
| `status` | Current item status | Enum: `Lost` \| `Claimed` | Yes |
| `created_at` | Timestamp of report creation | DateTime (auto) | Yes |

---

## 6. User Flows

### 6.1 Reporting a Lost Item

1. User opens the app and navigates to `/report`.
2. User fills in Item Name, Location Found, and Contact Email.
3. User optionally uploads an image.
4. User submits the form.
5. App creates a new document in Appwrite with `status = "Lost"`.
6. User is redirected to `/` and sees the new card on the board.

### 6.2 Searching for an Item

1. User types a keyword into the search bar on `/`.
2. After 300ms, app queries Appwrite database.
3. Board updates to show only matching `Lost` items.
4. User clears the search bar to see all items again.

### 6.3 Claiming an Item

1. User locates their item card on the board at `/`.
2. User clicks the **Claim** button on the card.
3. Confirmation dialog is displayed.
4. User confirms, triggering an Appwrite document update.
5. Card disappears from the board view.

---

## 7. Technical Specifications

### Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React.js / Next.js |
| Backend / DB | Appwrite (Database, Storage, API) |
| Styling | Tailwind CSS |
| State Management | React `useState` / `useEffect` |
| Hosting | Vercel / Netlify |

### Appwrite Integration Notes

- Use Appwrite Web SDK for all database and storage operations.
- Database queries must use Appwrite `Query` helpers (not raw SQL).
- File uploads go to an Appwrite Storage bucket; store the returned file URL in the item document.
- `status = "Lost"` filter must be applied on every board fetch.
- Index the `item_name` field in Appwrite for efficient search queries.

---

## 8. Non-Functional Requirements

| Requirement | Description | Target |
|-------------|-------------|--------|
| Performance | Board initial load time | < 2s |
| Search latency | Time from query to results | < 500ms |
| Availability | App uptime | > 99.5% |
| Mobile Support | Responsive down to 375px width | All modern browsers |
| Image size limit | Max upload per image | 5 MB |
| Accessibility | WCAG 2.1 AA compliance | Level AA |

---

## 9. Milestones & Timeline

| Milestone | Description | Due |
|-----------|-------------|-----|
| M1 — Setup | Appwrite project, collections, and storage bucket configured | Week 1 |
| M2 — Report Form | Form UI + Appwrite document creation working | Week 2 |
| M3 — Board | Grid view fetching and displaying `Lost` items | Week 2 |
| M4 — Search | Search bar with Appwrite query integration | Week 3 |
| M5 — Claim | Claim button + status update + board refresh | Week 3 |
| M6 — QA | End-to-end testing, bug fixes, responsive checks | Week 4 |
| M7 — Deploy | Production deployment and final review | Week 4 |

---

## 10. Risks & Mitigations

| Risk | Description | Mitigation |
|------|-------------|------------|
| No auth | Anyone can claim any item without verification | Phase 2: add email OTP or login |
| Image abuse | Large or inappropriate images uploaded | Enforce 5 MB limit + type validation |
| Search performance | Slow queries on large datasets | Add Appwrite index on `item_name` field |
| Duplicate claims | Multiple users click Claim simultaneously | Optimistic UI + Appwrite atomic update |

---

## 11. Glossary

| Term | Definition |
|------|------------|
| **Lost** | Default status assigned to all newly reported items |
| **Claimed** | Status assigned when an owner confirms an item is theirs |
| **Notice Board** | The main grid view displaying all active (`Lost`) items |
| **Appwrite** | Open-source backend-as-a-service used for DB and file storage |
| **Debounce** | A technique to delay query execution until the user stops typing |
| **PRD** | Product Requirements Document — this document |

---

*End of Document — Lost & Found Digital Notice Board PRD v1.0*