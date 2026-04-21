# Lost & Found — Digital Notice Board

### Product Requirements Document (PRD) · v2.0

---

| | |
|---|---|
| **Project Name** | LnF Portal — Lost & Found Digital Notice Board |
| **Version** | v2.0 |
| **Status** | Implemented |
| **Updated** | April 2026 |
| **Platform** | Single-Page Web Application (React + Appwrite) |
| **Developer** | Priyanshu Pratik |

---

## 1. Product Overview

LnF Portal is a single-page web application that lets students in a shared community space (campus, hostel, office) report lost items and claim found ones. There is no traditional routing — the entire experience lives on one page, with a sticky report form on the left and a live notice board on the right.

The backend is entirely handled by **Appwrite Cloud** — no custom server. All database reads/writes and file storage go through the Appwrite Web SDK directly from the browser.

### Problem Statement

Physical lost-and-found boards are inefficient — notices fade, items go unnoticed, and there is no structured way to search or claim anything. LnF replaces this with a real-time digital board backed by Appwrite's live subscriptions, so the board updates the moment a new item is posted or claimed — for every user, without a page refresh.

---

## 2. Architecture

### Stack

| Layer | Technology | Version |
|---|---|---|
| Frontend Framework | React | 19 |
| Build Tool | Vite | 8 |
| Styling | Tailwind CSS | 4 |
| Backend / DB / Storage | Appwrite Cloud | SDK v24 |
| Formatting | Prettier | 3 |

### Single-Page Layout

The app has **no router**. Everything renders on a single page (`/`) with this layout:

```
┌─────────────────────────────────────────────────────┐
│  Navbar (sticky, logo + search bar)                 │
├───────────────────┬─────────────────────────────────┤
│                   │  Tab: LOST ITEMS | REUNITED      │
│   ReportForm      │                                  │
│   (sticky,        │  NoticeBoard                     │
│    col-span-4)    │  (live grid, col-span-8)         │
│                   │                                  │
├───────────────────┴─────────────────────────────────┤
│  Footer                                             │
└─────────────────────────────────────────────────────┘
```

On mobile, the layout stacks vertically (form on top, board below).

---

## 3. Features

### 3.1 Report Item Form (`ReportForm.jsx`)

Sticky sidebar form that lets any user post a lost item. On submit it first uploads the image to Appwrite Storage, then creates a document in the database. If the database write fails after a successful upload, the orphaned image is automatically deleted (cleanup on failure).

#### Fields

| Field | Type | Required | Notes |
|---|---|---|---|
| Item Name | Text | Yes | e.g. "Blue Nike Bottle" |
| Location Lost | Text | Yes | e.g. "Lab 3" or "Canteen" |
| Description | Textarea | No | Specific marks or details |
| Contact Number | Tel | Yes | Phone number for the reporter |
| Photo Reference | File (image/*) | Yes | Uploaded to Appwrite Storage |

#### Behaviour

- All required fields validated before submission.
- Photo is required (enforced via `required` attribute on the file input).
- On success: alert shown, form resets, `activeTab` switches back to `'lost'` via the `onUploadSuccess` callback.
- On failure: if image already uploaded, it is deleted before showing the error. No orphaned files.
- Submit button shows `"Uploading..."` and is disabled during the async operation.

---

### 3.2 Notice Board (`NoticeBoard.jsx`)

Responsive grid that renders all items filtered by the active tab and search term. Uses Appwrite Realtime subscriptions — the board refreshes automatically whenever any document in the collection changes, for all connected users simultaneously.

#### Tabs

| Tab | Filter | Extra Filter |
|---|---|---|
| **LOST ITEMS** | `status = "Lost"` | — |
| **REUNITED (Last 15d)** | `status = "Claimed"` | `$createdAt >= 15 days ago` |

#### Search

- Search input lives in the `Navbar` and passes the term down via props.
- A **300ms debounce** is applied inside `NoticeBoard` before firing the Appwrite query.
- Queries use `Query.contains('itemName', searchTerm)` — filtered server-side.
- Clearing the search restores the full board.

#### Real-time Sync

- `client.subscribe(...)` watches the entire collection for any document event.
- Any create, update, or delete triggers a `fetchItems()` re-fetch.
- Subscription is cleaned up on component unmount.

#### Grid Responsiveness

| Breakpoint | Columns |
|---|---|
| Mobile | 1 |
| Small (sm) | 2 |
| Large (lg) | 3 |

---

### 3.3 Item Card (`ItemCard.jsx`)

Each card in the grid. Shows the item image, status badge, name, location, and description. Behaviour differs by status:

- **Lost** → shows a **"Claim Item"** button that opens the `ClaimModal`.
- **Claimed (Reunited)** → shows a "Reunited With" panel displaying the `claimedBy` enrollment number. No claim button.

Image handling: Falls back to `/default.png` if `image_url` is empty or the image fails to load (via `onError`).

---

### 3.4 Claim Modal (`ClaimModal.jsx`)

A full-screen modal with a backdrop blur. The claim flow is **two-step** to prevent accidental or unauthorized claims:

**Step 1 — Enrollment Verification**
- User enters their enrollment number (e.g. `0801EE221001`).
- Validated against a `validateEnrollment()` function imported from `lib/validation.js`.
- If invalid, an inline error is shown and the user cannot proceed.
- On valid input: contact details are revealed.

**Step 2 — Contact Reveal & Confirm**
- The owner's phone number is shown in a card with a **copy-to-clipboard** button.
- A high-visibility warning instructs the user to physically retrieve the item *before* confirming.
- **"CONFIRM ITEM RETURNED"** button updates the Appwrite document: `status → "Claimed"`, `claimedBy → enrollment`.
- On success: modal closes, `onClaimSuccess` triggers a board refresh.
- On failure: alert shown, card remains on board, modal stays open.

---

### 3.5 Navbar (`Navbar.jsx`)

Sticky top bar (`z-50`) with a frosted glass effect (`backdrop-blur-md`). Contains:
- Logo image (`/logo.png`)
- Search input that calls `onSearch(value)` on every keystroke (debounce is handled downstream in `NoticeBoard`)

---

### 3.6 Footer (`Footer.jsx`)

Dark footer with three columns: brand description, navigation links (currently `href="#"`), and developer credit. Displays current year dynamically.

---

## 4. Data Model

**Appwrite Collection:** `lost_items`

| Field | Type | Required | Notes |
|---|---|---|---|
| `itemName` | String | Yes | Indexed for search |
| `locationLost` | String | Yes | |
| `description` | String | No | |
| `contactNumber` | String | Yes | Phone number |
| `status` | Enum: `Lost` / `Claimed` | Yes | Default: `"Lost"` |
| `image_url` | String | Yes | Full Appwrite Storage view URL |
| `claimedBy` | String | No | Enrollment number, set on claim |
| `$id` | String (auto) | — | Appwrite document ID |
| `$createdAt` | DateTime (auto) | — | Used for sorting and 15-day filter |

> Index `itemName` in Appwrite for `Query.contains()` to work efficiently.

---

## 5. Appwrite Integration

### Services Used

| Service | Purpose |
|---|---|
| **Databases** | Store and query lost item documents |
| **Storage** | Store item photos |
| **Realtime** | Live board updates via `client.subscribe()` |

### Image URL Construction

After a file upload, the view URL is manually constructed:
```
{endpoint}/storage/buckets/{bucketId}/files/{fileId}/view?project={projectId}
```
This URL is stored in `image_url` on the document.

### Environment Configuration (`lib/appwrite.js`)

The app expects the following config to be exported from `lib/appwrite.js`:

```js
export const APPWRITE_CONFIG = {
  endpoint,     // e.g. https://cloud.appwrite.io/v1
  projectId,
  dbId,
  collectionId,
  bucketId,
};
```

These values should be sourced from environment variables prefixed with `VITE_`.

---

## 6. Non-Functional Requirements

| Requirement | Target |
|---|---|
| Initial board load | < 2s |
| Search response (debounced) | < 500ms after 300ms delay |
| Real-time update latency | < 1s (Appwrite Realtime) |
| Mobile support | Responsive down to 375px |
| Image upload limit | 5 MB (enforced in Appwrite bucket settings) |
| Orphaned file cleanup | Automatic on DB write failure |

---

## 7. Known Gaps & Future Work

| Gap | Description | Suggested Fix |
|---|---|---|
| No authentication | Anyone can post or claim any item | Add Appwrite Auth (email OTP or OAuth) |
| No input sanitization | Description/name fields have no max-length | Add `maxLength` attributes + server-side rules |
| Footer links are dead | Nav links point to `#` | Add anchor scroll or page sections |
| No pagination | All items loaded in one query | Add Appwrite cursor-based pagination |
| Enrollment validation is client-side only | `validateEnrollment` runs in the browser | Mirror validation in Appwrite functions |
| No admin panel | No way to delete spam posts | Build a protected admin view |

---

*End of Document — LnF Portal PRD v2.0*