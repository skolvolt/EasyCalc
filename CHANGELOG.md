# Changelog

All notable changes to EasyCalc. Newest first.

## 0.5.0

**Two disciplines: AV and Electronic Security.** The start page now asks which kind of project you're creating. **Audio Visual** is everything EasyCalc already did, now in green; **Electronic Security** keeps the original blue. The choice is saved with the project, so opening one puts the app back in its colours — right down to the animation on the start page. Every existing project is AV.

**Several projects open at once.** Open one, go back to the start page, open another, and a tab strip appears at the top of every page. Each tab is coloured by its own discipline, so an AV and a Security project are never confused. Switching saves your work first, even with autosave off.

**Electronic Security** is under construction — it says so on every page — but the bones are in:

- New Security projects start empty: no equipment list, no system types, no rooms.
- **System Types** replaces Rooms & Types, and **Room No.** reads **ID**.
- Two dropdown rows above the matrix, each with its own editable list of choices.
- **Set as default** saves your system type list as the starting point for new Security projects — names only, never the quantities you entered afterwards.

**Sections and subcategories are now yours to arrange.** On the Equipment Schedule you can add and delete sections, and add, rename, delete and **drag** subcategories — a subcategory's rows travel with it, prices and quantities included.

**Labour & Materials is one list.** The eight categories were eight separate tables, each repeating the column headers and its own toolbar. They're now headings inside a single table, so the page reads top to bottom instead of in blocks.

**Every delete asks first.** Deleting a section, subcategory, system type, room, line, logo or floorplan now says what's about to go — "and its 59 rows, 59 of them have a cost or quantities entered" — and all of it is undoable with Ctrl+Z. A blank row you just added still goes without a prompt.

## 🐛 Fixed

**Clicking a slanted system type name barely worked.** Only a thin strip near the bottom of each block responded. The blocks are slanted but their boxes are rectangles, and each was covering its neighbour and swallowing the clicks — of 600 points tested across the header, 49 reached a block. Now every point on a block does, and drag-to-reorder still works.

**Type names can be shown upright** instead of slanted, with a button on that row.

**Subcategory rows were nearly invisible in light mode** against a normal row. They're a touch darker now.

## 0.4.9

**Slanted room type titles.** On Rooms & Types the type names now run up the page at 45°, in their own band above the header. Far more of the matrix fits on screen without scrolling, and you can read every title in full instead of guessing from the first few letters. Level, Area and Room No. shrank to fit their own headings while they were at it.

**Ctrl+click to total scattered cells.** Hold Ctrl (Cmd on a Mac) and click any cells you like — they don't have to be next to each other — and the summary box at the bottom right counts and totals them. Ctrl+click a cell again to drop it from the tally; a plain click or Escape clears the lot. Copy, paste and delete still work on rectangles only.

**Fixed: reordering a room type often did nothing.** Grabbing a column's ⠿ handle worked maybe one try in five — the handle sits close enough to the column edge that the column-resize grab zone was swallowing the click. The resize zone now leaves handles and buttons alone.

**Fixed: the + button for adding a room** was wider than the column it sits in.

## 0.4.8

**Notes formatting.** The toolbar gains the things it was missing:

- **Font** — ten typefaces that ship with Windows and macOS, so exports render what you picked.
- **Size in pixels** — 9px to 40px, instead of the browser's seven vague sizes.
- **Text colour and highlight** — a traditional swatch palette, plus **Custom…** for a full colour picker and a hex box.
- **Indent and outdent.**

**Fixed: the image transform handles were offset from the image.** If you'd zoomed the app in or out (Ctrl+scroll), the resize frame sat away from the picture and resizing tracked the wrong distance. It now lines up exactly at any zoom level.

**Fixed: colouring text de-selected it.** Choosing a colour cleared the selection before it could be applied. Selecting text and colouring it now works as expected — the same problem affected the Font and paragraph Style dropdowns.

**Images keep their distance.** Text no longer runs hard against the edge of a picture; there's a character's width of space around it, in the app and in exports.

## 0.4.7

**Images in notes are now editable.** Paste a picture into any Notes field and it can be sized, placed and moved — previously it landed at whatever size it happened to be and stayed there.

- **Resize from any corner or edge** — eight grab points, and the proportions stay locked however you drag.
- **Move it anywhere in the text.** Grab the middle of an image and drag; the text reflows around it as you go, and it hugs whichever side you drop it nearest.
- **Wrap left / Wrap right / No wrap**, plus buttons to place the image left, centred or right.
- **Text alignment** — left, centre, right and justify, using the usual line-style icons.
- **Reset size** returns an image to its original dimensions.

Everything you set carries through to the **PDF and print exports** exactly as it looks on screen.

**Removed the separate floorplan upload.** Images belong in the notes now, where they can actually be positioned. Rooms that already have a floorplan keep printing it and gain a **Remove floorplan** button, so nothing is stranded.

## 0.4.6

**Fixed: category contingency now works on every category.** Setting a contingency on **Installation** — or any labour category — did nothing to the totals. Labour prices had the contingency baked in at the moment you typed a mark-up, so the stored price kept whichever contingency was set that day and later changes to the field had no effect. Contingency is now applied when the numbers are calculated, exactly as it already worked for Equipment, so changing it re-prices everything live.

> ⚠️ **If a project already has a contingency set above 0**, its labour prices contain that percentage twice over — once baked in, once applied — and will read higher when you open it in this version. Set the contingency back to 0 and re-enter it to correct those rows. Projects with every contingency at 0 (the default) are unaffected.

Contingency also now matches categories whose names carry stray spacing (`"Installation "` from an imported list), which previously missed entirely while revenue was still attributed to it.

**New: pages remember where you were.** Leave **Quotes & Invoices** on the Room Invoice tab with a room selected, go to the Dashboard and come back — it returns exactly as you left it. Same for the Equipment Schedule's section filter, search, hidden columns and collapsed sections. Resets when you open a different project.

**Equipment Schedule — frozen columns**
- **Section and subcategory titles stay in view** when scrolling sideways instead of sliding off to the left.
- **No more see-through gaps.** Scrolling sideways showed thin slivers of the moving rows through the column lines of the frozen block, and a wider strip down its left edge.
- **Column resize handles are easier to grab** — the grab zone no longer vanishes exactly on the dividing line.

## 0.4.5

**New: selection totals.** Select two or more cells in any grid and a small panel appears at the bottom right showing **how many cells are selected and what they add up to**. Money columns total in the project's currency; quantities and other numbers total as plain figures. Works on read-only tables like Procurement too.

**Fixed**: selecting text *inside* a table cell showed no blue highlight — you could select and copy, but nothing appeared selected. Normal fields outside tables were unaffected. Introduced in 0.4.2 alongside the copy/paste work.

**Fixed**: the taskbar and window icon showed the Microsoft Edge logo instead of the EasyCalc icon.

## 0.4.4

**Fixed**: clicking into a cell on the Equipment Schedule (or any spreadsheet grid) left the field focused but with **no typing cursor**, so you couldn't type into it. Releasing the mouse button was clearing the text cursor the click had just placed. Affected every grid field; normal fields were unaffected. Cell selection, drag-select and copy are unchanged.

## 0.4.3

**Fixed**: selecting text in a normal field (Dashboard's Project Details or Branding sections, for example) would highlight fine while dragging, then lose the selection the instant you let go of the mouse button — making it impossible to copy or paste there. That's fixed; unrelated to the spreadsheet-grid copy work in 0.4.2, which is untouched.

## 0.4.2

**Rooms & Invoices**
- **Room Summary got a Level column.** Previously, if a room had no Room No. or Area entered, its Level value leaked into the "Rooms" column instead — that fallback is gone, and Level now shows properly in its own column (app, PDF, Excel).
- **Room invoices/BoMs**: the room's title and info now always render first on the page — notes and the floorplan image no longer appear above it.
- **Long printed tables no longer leave a blank page.** A table too long to fit on one page was being pushed onto a fresh page entirely (leaving the previous page blank underneath its heading) instead of simply flowing across pages at row boundaries — fixed for every export.

**Procurement**
- **Export PDF / Export Excel** buttons, matching the on-screen list plus per-supplier totals.

**Copy / paste**
- **Selecting cells and pressing Ctrl+C now actually reaches the clipboard** — copy silently did nothing before (the browser never saw a real selection to copy), on every grid, including a single unselected cell.
- Copy now writes **both plain text and a real HTML table**, so pasting into Excel, Word, or email lands as an actual formatted table, not raw tab-separated text.
- Copying now also works on **read-only tables** like Procurement, not just editable grids.
- **Right-click no longer clears your selection** before the menu opens, and **click-and-drag selects in one motion again** (a regression introduced while fixing the above).

## 0.4.1

**Labour & Materials**
- **Quantities now scale by room count**, exactly like the Equipment Schedule: a number entered against a system type is treated as *per room* and multiplied by how many rooms of that type exist. A `1` against a type used by 13 rooms now totals **13**. Types with **no rooms assigned no longer add to any total**. This also fixes a case where the Dashboard total and the Room Summary total could disagree.
- **Commissioning section:** the category **dropdowns are gone** — those cells are now normal editable cells like every other column.

**Room Matrix (PDF)**
- In **workbook exports** the matrix now prints at the **top of the first page**, under the title.
- **Column headers are rotated vertical**, so every system-type column is uniform and only as wide as the number it holds.
- The matrix **scales to fit the page** — no columns fall off the edge, whichever project you export.

**Documents**
- A document keeps the **same title with or without prices** (no more separate "Room Schedule" / "Bill of Materials" wording).

## 0.4.0

**Equipment Schedule**
- **Column filters:** a **Filters** dropdown shows/hides any column (except system types); hidden columns are skipped by keyboard navigation and copy.
- **Cell highlighting:** red / yellow / green / blue buttons colour the borders of the selected cells, rows or columns; a **Clear** button (selection) and a two-stage **Clear all**. Highlights save with the project and are separate from error cells.
- **Editable vs calculated:** Cost and Mark-up are editable; **Sell, Margin and Qty are now calculated (read-only)**. New **Mark-up + Contingency %** column. Description / Part # / Brand / Supplier are editable on every row.
- **Whole-number percentages** in all editable percent fields.
- **Per-section “+ Add row”** in each section header.
- **Show only affected rows** when there's a missing-type error (see below).

**Reordering** — drag a row's **⠿** handle to reorder within its section (Schedule, Labour & Materials, and Rooms), with a translucent ghost-row that follows the cursor and drops exactly where you release. **Click** the handle to select the whole row.

**Missing-type warnings** — a value entered against a system type that no room uses shows in **red and pulses**, with a matching pulsing warning at the top-right (only on the page that has the error) and a **Show affected rows** filter.

**Rooms & Types**
- **Duplicate a type** with the **D** button — copies its equipment/labour allocations and per-room quantities.
- Drag room rows to reorder; the drag handle sits in its own column.

**Quotes & Invoices**
- **Export Workbook** (and a **no-prices** variant) now lives on the **Room Summary** tab — one PDF with the room summary first, then every room invoice + its notes, and an optional **room matrix** page (checkbox).
- **Room Summary:** a **Remove room numbers** option (preview + exports).
- **Room Invoice:** bill-of-materials buttons — **BOM - no $ (per room)** and **BOM w/$**.
- **Quote expiry** is now configurable on the Dashboard.
- **Negative / discount line items** are retained in all quotes, invoices and exports.
- **Room-matrix exports** now use uniform cell sizes.

**Procurement**
- **Per-supplier totals** shown in their own table (kept out of the item selection); grand-total row styled like the header.
- **Fixed a crash** on catalogues containing numeric part numbers.

**Pricelist matching** now picks the **cheapest ex-GST price** across all price columns (trade / premium / special / etc.), reports which column it came from, and shows a cross-check reminder.

**Interface**
- **Sidebar** redesigned: uniform monochrome icons on the left of each button, grouped by purpose (Save now / Save As / Save as web file together, etc.); Autosave matches the button font.
- **Notes page** scrolls internally so its bottom stays in view.
- **Start page:** app-style dark/light toggle icon, a slightly darker light-mode background with matching animation, and a row-hover highlight on the recent-projects list.
- **Install as an app:** a web manifest lets you install EasyCalc from Edge/Chrome so it runs in its own window with its **own taskbar icon** (no browser chrome).

## 0.3.2
- **Rooms page redesigned as a single clean matrix** — system types across the top (rename inline, drag **⠿** to reorder, **−** to remove, **+** to add), rooms down the side with a row-number gutter and a **COUNT** totals row. The old System Types panel and list view are gone; the matrix PDF/Excel export is retained.

## 0.3.1
- The **client-logo backdrop** in the sidebar now **auto-contrasts** with the logo — a mostly-dark logo gets a white backdrop, a mostly-light logo a dark one — for best visibility.

## 0.3.0
- **Rooms — multiple system types per room:** assign several types with their own quantities to a single room (list view).
- **Rooms — Matrix view:** a spreadsheet-style chart (rooms × system types) for quickly assigning quantities, with copy/paste and a per-type totals row.
- **Export the room matrix** to **PDF** (landscape) and **Excel** for on-site use — includes your letterhead and project/client details, with **no pricing or quote validity**.
- **File dialogs** (open / save / import) now always open **in front** of the app instead of hiding behind it.
- **UI zoom** no longer pushes the sidebar's bottom buttons off-screen — the sidebar stays one window tall and its nav scrolls if it runs out of room.

## 0.2.6
- **Import any list type on both pages:** the Equipment Schedule and Labour & Materials **Import list** buttons now accept **spreadsheets** (`.xlsx`/`.csv`), **JSON exports**, and previous **`.qmproj` projects**.

## 0.2.5
- **Import / Export lists:** Labour & Materials now has an **Import** button (load a list from an export **or a previous `.qmproj` project**) and an **Export** button. The Equipment Schedule gains an **Export** button too.

## 0.2.4
- **Labour & Materials:** added **Clear all** and **Set as default** buttons (matching the Equipment Schedule), so you can build your own default L&M list for new projects.
- Fixed the Installation category on the Labour & Materials page.
- **Fresh installs now start empty** — no pre-filled Equipment or Labour & Materials data. Build or import your own lists and use **Set as default** to reuse them.
- The current app **version is shown at the bottom of the start page**.
- Release notes now ship with the app (this file) and live in the repo.

## 0.2.3
- Fixed installer error *"code 193 / not a valid Win32 application"* after install — the launcher now starts correctly. This also fixes the in-place update relaunch.

## 0.2.2
- Updates now install and **reload in place** instead of getting stuck on "Updating".
- **Warns before closing** a window with unsaved project changes.

## 0.2.1
- Native **Open/Save file dialogs** — no more typing file paths; fixed the start-page "open" button.
- **Editable GST** field on the dashboard.
- **Delete/Backspace** clears all selected cells at once.

## 0.2.0
- Runs **headless in its own app window**; **in-app update** checks; macOS build support.

## 0.1.0
- Initial release.
