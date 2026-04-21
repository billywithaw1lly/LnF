# LnF Portal — Lost & Found Notice Board

A single-page web app for students to report lost items and claim found ones. Built with **React + Vite** on the frontend and **Appwrite Cloud** handling the database, file storage, and real-time updates — no custom backend server.

---

## How It Works

Everything lives on one page. The report form sits on the left; the live notice board is on the right. When someone posts a new item or a claim goes through, the board updates instantly for everyone connected — powered by Appwrite Realtime subscriptions.

**Claiming an item is a two-step flow** — you enter your enrollment number first (validated client-side), then the owner's contact number is revealed. You're expected to physically retrieve the item before hitting "Confirm Item Returned", which marks it as claimed and removes it from the board.

---

## Features

- **Report a lost item** — name, location, description, phone number, and a required photo
- **Live notice board** — auto-refreshes for all users via Appwrite Realtime, no page reload needed
- **Search** — filters items by name with a 300ms debounce, queried server-side via Appwrite
- **Two tabs** — *Lost Items* (active) and *Reunited (Last 15 days)* (claimed items from the past 15 days)
- **Two-step claim flow** — enrollment validation → contact reveal → confirm return
- **Orphan cleanup** — if the database write fails after an image upload, the image is automatically deleted

---

## Tech Stack

| | |
|---|---|
| Framework | React 19 |
| Build Tool | Vite 8 |
| Styling | Tailwind CSS 4 |
| Backend / DB / Storage | Appwrite Cloud (SDK v24) |
| Formatter | Prettier |

---

## Project Structure

```
client/
├── public/
│   ├── logo.png          # Navbar logo
│   ├── favicon.svg
│   └── default.png       # Fallback image for cards
└── src/
    ├── App.jsx            # Root — layout, tab state, search state
    ├── main.jsx
    ├── index.css
    ├── components/
    │   ├── Navbar.jsx     # Sticky top bar with logo + search input
    │   ├── ReportForm.jsx # Sticky sidebar form to post a lost item
    │   ├── NoticeBoard.jsx# Live grid, handles fetching + realtime sub
    │   ├── ItemCard.jsx   # Single card with claim button or reunited badge
    │   ├── ClaimModal.jsx # Two-step claim: enroll verify → contact reveal
    │   └── Footer.jsx
    └── lib/
        ├── appwrite.js    # Appwrite client, databases, storage, config
        └── validation.js  # Enrollment number format validation
```

---

## Getting Started

### 1. Clone and install

```bash
git clone https://github.com/billywithaw1lly/LnF.git
cd LnF/client
npm install
```

### 2. Set up Appwrite

You need an [Appwrite Cloud](https://cloud.appwrite.io) project with:

- A **Database** with a collection called `lost_items`
- A **Storage bucket** for item photos (set max file size to 5 MB)

#### Collection schema (`lost_items`)

| Attribute | Type | Required |
|---|---|---|
| `itemName` | String | Yes |
| `locationLost` | String | Yes |
| `description` | String | No |
| `contactNumber` | String | Yes |
| `status` | String (`Lost` / `Claimed`) | Yes |
| `image_url` | String | Yes |
| `claimedBy` | String | No |

> Index `itemName` so `Query.contains()` works efficiently.

### 3. Configure environment variables

Create a `.env` file inside the `client/` folder:

```env
VITE_APPWRITE_ENDPOINT=https://cloud.appwrite.io/v1
VITE_APPWRITE_PROJECT_ID=your_project_id
VITE_APPWRITE_DB_ID=your_database_id
VITE_APPWRITE_COLLECTION_ID=your_collection_id
VITE_APPWRITE_BUCKET_ID=your_bucket_id
```

Then wire these up in `src/lib/appwrite.js`:

```js
export const APPWRITE_CONFIG = {
  endpoint:     import.meta.env.VITE_APPWRITE_ENDPOINT,
  projectId:    import.meta.env.VITE_APPWRITE_PROJECT_ID,
  dbId:         import.meta.env.VITE_APPWRITE_DB_ID,
  collectionId: import.meta.env.VITE_APPWRITE_COLLECTION_ID,
  bucketId:     import.meta.env.VITE_APPWRITE_BUCKET_ID,
};
```

### 4. Run locally

```bash
npm run dev
```

App runs at `http://localhost:5173`.

---

## Deployment (Vercel)

Since this is a no-router SPA and `client/` is a subdirectory of the repo:

1. Go to [vercel.com](https://vercel.com) → **Add New Project** → import this repo
2. Set **Root Directory** to `client`
3. Vercel auto-detects Vite — build settings will be:
   - Build Command: `npm run build`
   - Output Directory: `dist`
4. Add your five `VITE_*` environment variables under **Settings → Environment Variables**
5. Deploy

> Netlify works the same way — set base directory to `client`, same build command and output directory.

---

## Appwrite Permissions

Make sure your collection and bucket have the right permissions set in the Appwrite console:

- **Collection** — allow `create`, `read`, `update` for `Any` (or authenticated users once you add auth)
- **Bucket** — allow `create`, `read` for `Any`

Without these, uploads and document writes will fail silently with a permissions error.

---

## Known Limitations

- No authentication — anyone can post or claim any item
- Footer navigation links are placeholder (`href="#"`)
- No pagination — all items load in a single query
- Enrollment validation runs client-side only

---

Developed by **Priyanshu Pratik**