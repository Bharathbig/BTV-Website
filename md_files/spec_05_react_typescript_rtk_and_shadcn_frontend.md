# Spec 05: React + TypeScript + Redux Toolkit (RTK Query) + shadcn/ui Frontend (with Telugu Phonetic Typing & BLOB Image Upload)

## Objective

Create a production-grade React + TypeScript frontend inside `frontend/` featuring:

1. **Bilingual Telugu + English Editor (`TeluguTransliterateEditor`):** Allows reporters to toggle between **Telugu Phonetic Typing** (typing `"gajuwaka lo nedu"` + pressing `Space` automatically converts to `"గాజువాక లో నేడు"` with a floating suggestion popover) and **English Typing**, applied to the Title, Summary, and TipTap Rich-Text Editor.

2. **Database BLOB Image Uploader:** Allows reporters to upload a Cover Image file (`<input type="file" accept="image/*" />`) and insert inline article images directly into TipTap via `POST /api/v1/media/upload`, rendering them from `/api/v1/public/images/{id}`.

3. **Three Role-Based Portals:** Public News Reader Portal, Reporter Studio, and Editor Command Center.

---

## 1. Frontend Scaffolding, Fonts & Dependencies (`frontend/`)

* In `frontend/index.html`, load Google Fonts **`Noto Sans Telugu`** and **`Inter`** so Telugu script renders with crisp newspaper typography.

* Install core packages:

  * `@reduxjs/toolkit`, `react-redux`, `react-router-dom`

  * `tailwindcss`, `postcss`, `autoprefixer`, `lucide-react`, `clsx`, `tailwind-merge`, `class-variance-authority`

  * `@tiptap/react`, `@tiptap/starter-kit`, `@tiptap/extension-link`, `@tiptap/extension-image`

  * `react-hook-form`, `zod`, `@hookform/resolvers`, `sonner`, `date-fns`

* Implement reusable **shadcn/ui** components in `src/components/ui/`:

  * `button.tsx`, `input.tsx`, `textarea.tsx`, `badge.tsx`, `card.tsx`, `dialog.tsx`, `tabs.tsx`, `select.tsx`, `table.tsx`, `sheet.tsx`, `switch.tsx`, `skeleton.tsx`.

---

## 2. Telugu Phonetic Transliteration Engine (`src/utils/teluguTransliterator.ts` & `src/components/editor/`)

Build a dedicated, fault-tolerant Telugu typing helper (`src/utils/teluguTransliterator.ts`) that works both online and offline:

1. **Primary Phonetic Transliteration Hook (`transliterateWordToTelugu(romanWord: string)`):**

   * Calls Google Input Tools Transliteration endpoint (`https://inputtools.google.com/request?text=${encodeURIComponent(word)}&itc=te-t-i0-und&num=5&cp=0&cs=1&ie=utf-8&oe=utf-8`) to return up to 5 accurate Telugu candidate suggestions when the reporter types in English script and presses `Space` or selects from the candidate dropdown.

   * Includes a **built-in offline RTS (Roman-to-Telugu Script) phonetic mapping fallback** for common Telugu vowels (`a, aa, i, ee, u, oo, e, ai, o, au, am, aha`), consonants (`ka, kha, ga, gha, cha, ja, ta, da, na, pa, ba, ma, ya, ra, la, va, sa, sha, ha, ksha`), gunintalu (vowel signs), and common Telugu news vocabulary so Telugu typing works even if offline.

2. **Language Mode Switcher in Reporter Studio (`TypingMode`: `'te'` | `'en'`):**

   * Prominent toggle button in the Reporter Editor header (`"తెలుగు టైపింగ్ (Telugu Phonetic)"` vs `"English"`), plus keyboard shortcut `Ctrl + M` to toggle languages on the fly.

   * When `'te'` mode is active:

     * **Title & Summary Inputs (`TeluguPhoneticInput` / `TeluguPhoneticTextarea`):** Pressing `Space` transliterates the current Roman word into Telugu script and shows a floating suggestion pill bar with top candidate words.

     * **TipTap Rich-Text Editor (`TeluguTipTapEditor.tsx`):** Intercepts `Space` keydown in the ProseMirror editor when Telugu mode is active, replaces the preceding Roman word with the primary Telugu script word, and includes a **Virtual Telugu Aksharamala / Gunintalu Quick-Picker Popover** in the toolbar for special characters.

---

## 3. BLOB Image Upload Integration (`src/components/editor/ImageBlobUploader.tsx`)

1. **RTK Query Mutation (`uploadImageBlob`):**

   * Sends `FormData` (`file`) to `POST /api/v1/media/upload`.

   * Returns `{ imageId: string, imageUrl: string, fileName: string, size: number }`.

2. **Cover Image Uploader:**

   * Drag-and-drop or click-to-upload zone in the Reporter Editor (`JPEG, PNG, WebP up to 5MB`).

   * Uploads immediately to PostgreSQL BLOB storage (`POST /api/v1/media/upload`), stores `coverImageId` in the article form state, and displays a live preview from `http://localhost:8080/api/v1/public/images/${coverImageId}`.

3. **Inline TipTap Image Upload Button:**

   * Toolbar button `"Insert Image (చిత్రం జోడించు)"` opens a file picker, uploads the image BLOB to `/api/v1/media/upload`, and inserts `<img src="http://localhost:8080/api/v1/public/images/${imageId}" />` directly into the TipTap article body.

---

## 4. Pages & Views (`src/pages/`)

1. **Navigation & Bilingual Toggle (`src/components/layout/Navbar.tsx`):**

   * Displays Locality selector dropdown (showing both English & Telugu names, e.g., `Visakhapatnam - Gajuwaka (విశాఖపట్నం - గాజువాక)`), Search input (supports Telugu & English queries), Category bar, and Role links (`Reporter Studio`, `Editor Desk`).

2. **Public Reader Views (`HomePage.tsx` & `ArticleReadPage.tsx`):**

   * Renders article cards with BLOB cover images (`http://localhost:8080${article.coverImageUrl}`), language badge (`తెలుగు` / `EN`), breaking news banner, and `font-telugu` (`Noto Sans Telugu`) styling with comfortable line-height (`leading-relaxed`) for Telugu script legibility.

3. **Reporter Workspace (`ReporterDashboardPage.tsx` & `ArticleEditorPage.tsx`):**

   * Filterable tabs (`All`, `Drafts`, `Pending Review`, `Changes Requested`, `Published`).

   * Displays Editor rejection feedback (`rejectionReason`) and workflow audit logs when `status === 'CHANGES_REQUESTED'`.

4. **Editor Command Center (`EditorQueuePage.tsx`):**

   * Split-view Review Drawer displaying the full Telugu/English article, BLOB cover image, inline images, audit trail, `"Approve & Publish"` (with `"Breaking News"` toggle), and `"Request Changes"` modal.

## Verification Step

Run `cd frontend && npm install && npm run build` to verify zero TypeScript or Vite bundling errors.