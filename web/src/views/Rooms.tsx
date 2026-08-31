import { useLayoutEffect, useRef, useState } from 'react';
import { useProject, numFmt, numParse, isEmbedded } from '../state';
import { startRowDrag, endRowDrag } from '../dragGhost';
import { moveByDrop } from '../reorder';
import { selectRow } from '../gridSelection';
import { roomTypeCounts, roomIdLabel } from '@shared/engine';
import NumInput from '../components/NumInput';
import type { Room, MatrixHeadingRow } from '@shared/types';
import { confirmDelete, count } from '../confirmDelete';

/** Default width of a system-type column, in px — matches `col.c-type` in
 *  app.css. Only a starting point: the bands are placed from measured column
 *  positions, so they follow a column that has been resized. */
const MX_COL = 46;
/** Security type columns carry a dropdown, so they are sized to the widest
 *  a 4-letter code plus the select arrow (measured) — see the
 *  .room-matrix.security rule in app.css, which must match this. */
const MX_COL_SECURITY = 68;
/** Everything either side of the type columns: drag, row number, Level, Area,
 *  Room No., and the trailing add/remove column. */
const MX_FIXED_W = 26 + 34 + 86 + 86 + 96 + 42;

export default function Rooms() {
  const { state, update, path, dirty, saveNow, discipline } = useProject();
  const [dragType, setDragType] = useState<number | null>(null);
  /** Which heading row's option list is open in the editor, if any. */
  const [editRow, setEditRow] = useState<number | null>(null);
  // Slanted or upright type names. A display preference rather than project
  // data, so it lives in localStorage and applies to every project.
  const [upright, setUpright] = useState(() => localStorage.getItem('qm-mx-upright') === 'on');
  const toggleUpright = () => setUpright((u) => {
    localStorage.setItem('qm-mx-upright', u ? 'off' : 'on');
    return !u;
  });

  // Where to draw each slanted name block. Measured from the real column
  // boxes rather than assumed, so the blocks stay glued to their columns when
  // one is resized or the panel changes width.
  const tableRef = useRef<HTMLTableElement>(null);
  const [bands, setBands] = useState<{ left: number; width: number }[]>([]);
  const typeCount = state?.room_types.length ?? 0;

  useLayoutEffect(() => {
    const table = tableRef.current;
    if (!table) return;
    const measure = () => {
      const box = table.querySelector<HTMLElement>('.mx-slant-box');
      const ths = [...table.querySelectorAll<HTMLElement>('th.mx-type')];
      if (!box || !ths.length) return;
      // rects are in zoomed pixels; the offsets we write are CSS pixels
      const z = Number(getComputedStyle(document.body).zoom) || 1;
      const origin = box.getBoundingClientRect().left;
      // A block's base is its own column, so the blocks tile across the header
      // exactly as the columns do beneath them.
      setBands(ths.map((th) => {
        const r = th.getBoundingClientRect();
        return { left: (r.left - origin) / z, width: r.width / z };
      }));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(table);
    window.addEventListener('resize', measure);
    return () => { ro.disconnect(); window.removeEventListener('resize', measure); };
  }, [typeCount]);

  if (!state) return null;
  const counts = roomTypeCounts(state);
  const types = state.room_types;

  const addType = () =>
    update((dr) => {
      dr.room_types.push({ idx: dr.room_types.length, name: `SYSTEM TYPE ${dr.room_types.length}`, class: 'Standard' });
    });

  const renameType = (idx: number, name: string) =>
    update((dr) => (dr.room_types[idx].name = name));

  const removeType = (idx: number) => {
    // a type column carries quantities in every room plus equipment and labour
    // allocations — spell out what goes with it
    const t = state.room_types.find((x) => x.idx === idx);
    const inRooms = state.rooms.filter((r) => r.types.some((rt) => rt.type_idx === idx)).length;
    const inLists = [...state.catalogue, ...state.labour_materials]
      .filter((it) => it.allocations[String(idx)] != null).length;
    const parts = [];
    if (inRooms) parts.push(`${count(inRooms, 'room')} use it`);
    if (inLists) parts.push(`${count(inLists, 'line')} allocate to it`);
    if (!confirmDelete(
      `the "${t?.name || 'system type'}" column`,
      parts.length ? `${parts.join(' and ')} — those quantities go too.` : 'Nothing is assigned to it.',
    )) return;
    update((dr) => {
      dr.room_types = dr.room_types.filter((t) => t.idx !== idx);
      dr.room_types.forEach((t, i) => (t.idx = i));
      const remap = (alloc: Record<string, number>) => {
        const out: Record<string, number> = {};
        for (const [k, v] of Object.entries(alloc)) {
          const n = +k;
          if (n === idx) continue;
          out[String(n > idx ? n - 1 : n)] = v;
        }
        return out;
      };
      dr.catalogue.forEach((it) => (it.allocations = remap(it.allocations)));
      dr.labour_materials.forEach((it) => (it.allocations = remap(it.allocations)));
      dr.rooms.forEach(
        (r) =>
          (r.types = r.types
            .filter((rt) => rt.type_idx !== idx)
            .map((rt) => ({ ...rt, type_idx: rt.type_idx > idx ? rt.type_idx - 1 : rt.type_idx }))),
      );
    });
  };

  // Duplicate a type column to its right, copying every value that references it:
  // the equipment/labour allocations and the per-room quantities in that column.
  const duplicateType = (srcIdx: number) =>
    update((dr) => {
      const arr = dr.room_types;
      const srcPos = arr.findIndex((t) => t.idx === srcIdx);
      if (srcPos < 0) return;
      const src = arr[srcPos];
      const newType = { ...src, name: `${src.name} (copy)` };
      arr.splice(srcPos + 1, 0, newType);
      // old idx -> new idx for the pre-existing types (everything after src shifts +1)
      const map = new Map<number, number>();
      arr.forEach((t, i) => { if (t !== newType) map.set(t.idx, i); });
      arr.forEach((t, i) => (t.idx = i));
      const newIdx = srcPos + 1; // the duplicate's new index (== its position)
      const remap = (alloc: Record<string, number>) => {
        const out: Record<string, number> = {};
        for (const [k, v] of Object.entries(alloc)) {
          const n = map.get(+k);
          if (n != null) out[String(n)] = v;
        }
        const srcNew = map.get(srcIdx);
        if (srcNew != null && out[String(srcNew)] != null) out[String(newIdx)] = out[String(srcNew)];
        return out;
      };
      dr.catalogue.forEach((it) => (it.allocations = remap(it.allocations)));
      dr.labour_materials.forEach((it) => (it.allocations = remap(it.allocations)));
      dr.rooms.forEach((r) => {
        const remapped = r.types.map((rt) => ({ ...rt, type_idx: map.get(rt.type_idx) ?? rt.type_idx }));
        const srcNew = map.get(srcIdx);
        const assign = remapped.find((rt) => rt.type_idx === srcNew);
        if (assign) remapped.push({ type_idx: newIdx, qty: assign.qty });
        r.types = remapped;
      });
    });

  // Reorder a type column, remapping every reference (rooms + allocations).
  const moveType = (from: number, to: number) =>
    update((dr) => {
      if (from === to) return;
      const arr = dr.room_types;
      const fromPos = arr.findIndex((t) => t.idx === from);
      const toPos = arr.findIndex((t) => t.idx === to);
      if (fromPos < 0 || toPos < 0) return;
      const [moved] = arr.splice(fromPos, 1);
      arr.splice(toPos, 0, moved);
      const map = new Map<number, number>(); // old idx -> new position
      arr.forEach((t, i) => map.set(t.idx, i));
      arr.forEach((t, i) => (t.idx = i));
      const remap = (alloc: Record<string, number>) => {
        const out: Record<string, number> = {};
        for (const [k, v] of Object.entries(alloc)) {
          const n = map.get(+k);
          if (n != null) out[String(n)] = v;
        }
        return out;
      };
      dr.catalogue.forEach((it) => (it.allocations = remap(it.allocations)));
      dr.labour_materials.forEach((it) => (it.allocations = remap(it.allocations)));
      dr.rooms.forEach((r) => (r.types = r.types.map((rt) => ({ ...rt, type_idx: map.get(rt.type_idx) ?? rt.type_idx }))));
    });

  // ---- Security: dropdown rows above the matrix header ----
  // Rendered from the project, but a Security project made before this existed
  // has none — fall back to two empty rows so the UI is always there, and
  // write them into the project the moment anything is edited.
  const isSecurity = discipline === 'security';
  const colW = isSecurity ? MX_COL_SECURITY : MX_COL;
  const headingRows = isSecurity
    ? state.matrix_headings ?? [{ options: [], values: {} }, { options: [], values: {} }]
    : [];

  const editHeading = (row: number, fn: (r: MatrixHeadingRow) => void) =>
    update((dr) => {
      if (!dr.matrix_headings) {
        dr.matrix_headings = [{ label: '', options: [], values: {} }, { label: '', options: [], values: {} }];
      }
      while (dr.matrix_headings.length <= row) dr.matrix_headings.push({ label: '', options: [], values: {} });
      fn(dr.matrix_headings[row]);
    });

  const saveTypesAsDefault = async () => {
    if (!types.length) { window.alert('Add at least one system type first.'); return; }
    if (!window.confirm(
      `Save these ${types.length} system types as the default for all NEW Security projects?\n\n`
      + 'Only the type names are saved — no quantities, rooms or equipment.',
    )) return;
    const res = await fetch('/api/room-types/set-default', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ room_types: types.map((t) => ({ idx: t.idx, name: t.name, class: t.class })) }),
    });
    const data = await res.json();
    if (res.ok) window.alert(`Saved ${data.count} system types as the default.`);
    else window.alert('Could not save the default list.');
  };

  const addRooms = (n: number) =>
    update((dr) => {
      for (let i = 0; i < n; i++) dr.rooms.push({ level: '', area: '', room_no: '', types: [] });
    });
  const removeRoom = (i: number) => {
    const r = state.rooms[i];
    // an untouched blank row is not worth a dialog
    const filled = [r.level, r.area, r.room_no].some((v) => String(v ?? '').trim()) || r.types.length > 0;
    const label = [r.level, r.area, r.room_no].filter(Boolean).join(' / ');
    if (filled && !confirmDelete(
      label ? `the row "${label}"` : 'this row',
      r.types.length ? `It has quantities against ${count(r.types.length, 'type')}.` : '',
    )) return;
    update((dr) => dr.rooms.splice(i, 1));
  };

  // Drag a room row (grab the ⠿ handle) to reorder the room list.
  const dragRoom = useRef<number | null>(null);
  const reorderRoom = (targetI: number) => {
    const from = dragRoom.current;
    dragRoom.current = null;
    if (from == null || from === targetI) return;
    update((dr) => moveByDrop(dr.rooms, from, targetI));
  };

  const matrixQty = (room: Room, typeIdx: number) =>
    room.types.find((t) => t.type_idx === typeIdx)?.qty ?? null;
  const setMatrixQty = (ri: number, typeIdx: number, n: number | null) =>
    update((dr) => {
      const arr = dr.rooms[ri].types;
      const ex = arr.find((t) => t.type_idx === typeIdx);
      if (n == null || n === 0) dr.rooms[ri].types = arr.filter((t) => t.type_idx !== typeIdx);
      else if (ex) ex.qty = n;
      else arr.push({ type_idx: typeIdx, qty: n });
    });

  // Export the matrix as a site document (letterhead + project/client details, no pricing).
  const exportMatrix = async (base: 'pdf' | 'xlsx') => {
    if (!path) return;
    if (dirty) await saveNow();
    window.open(`/api/${base}?path=${encodeURIComponent(path)}&doc=matrix`, '_blank');
  };

  return (
    <>
      <h1>{isSecurity ? 'System Types' : 'Room Matrix'}</h1>
      <div className="subtitle">
        Rooms down the side, system types across the top — enter a quantity in each cell. The
        <b> COUNT</b> row totals each type. Copy/paste blocks with Excel; drag <b>⠿</b> to reorder types.
      </div>

      <div className="panel">
        {!isEmbedded && path && (
          <div className="toolbar" style={{ marginBottom: 12, justifyContent: 'flex-end' }}>
            {isSecurity && (
              <button
                className="btn secondary"
                onClick={saveTypesAsDefault}
                title="Use this system type list as the starting point for new Security projects"
              >
                Set as default
              </button>
            )}
            <button className="btn secondary" onClick={() => exportMatrix('pdf')} title="Room matrix as PDF (letterhead + project details, no pricing)">⬇ Export PDF</button>
            <button className="btn secondary" onClick={() => exportMatrix('xlsx')} title="Room matrix as Excel (no pricing)">⬇ Export Excel</button>
          </div>
        )}

        <div className="scroll-x">
          {/* Explicit width so fixed layout actually honours the colgroup:
              with width auto Chromium still sizes the table from content and
              then stretches every column, which is what pushed the 46px type
              columns out to 86px. */}
          <table
            className={'grid room-matrix nowrap' + (isSecurity ? ' security' : '')}
            ref={tableRef}
            style={{ width: MX_FIXED_W + types.length * (isSecurity ? MX_COL_SECURITY : MX_COL) }}
          >
            {/* Explicit widths with table-layout: fixed. Auto layout kept
                inflating the type columns past the 46px every cell asked for —
                an <input>'s intrinsic width, a colSpan cell and the panel's
                spare space all pull at it. Fixed layout takes content out of
                the equation, and it makes the band arithmetic below exact. */}
            <colgroup>
              <col className="c-drag" />
              <col className="c-num" />
              <col className="c-level" />
              <col className="c-area" />
              <col className="c-room" />
              {types.map((rt) => <col key={rt.idx} className="c-type" />)}
              <col className="c-end" />
            </colgroup>
            <thead>
              {/* The slanted names live in their own row, as one wide cell that
                  clips at its bottom edge. That clipping is what gives each band
                  a flat base and an acute corner instead of a floating rotated
                  rectangle — and it keeps the row below at its natural height.
                  Bands are placed by arithmetic (MX_COL px per type), which is
                  exact because the type columns are a fixed width. */}
              <tr className="mx-slant-row">
                <th className="mx-slant-pad" colSpan={5}>
                  <button
                    className="btn secondary mx-orient"
                    title={upright ? 'Show type names on a slant' : 'Show type names upright'}
                    onClick={toggleUpright}
                  >
                    {upright ? '⟋ Slanted' : '⟊ Upright'}
                  </button>
                </th>
                <th className="mx-slant" colSpan={types.length + 1}>
                  <div className={'mx-slant-box' + (upright ? ' upright' : '')}>
                    {types.map((rt, i) => (
                      <div
                        key={rt.idx}
                        className="mx-type-band"
                        style={{ left: bands[i]?.left ?? i * colW, width: bands[i]?.width ?? colW }}
                        // The block itself takes no pointer events (see the CSS);
                        // this only ever runs for clicks that bubble up from the
                        // drawn shape or the label strip, so anywhere on the
                        // visible block puts the caret in its name.
                        onClick={(e) => e.currentTarget.querySelector('input')?.focus()}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={() => { if (dragType != null) moveType(dragType, rt.idx); setDragType(null); }}
                      >
                        {/* the shape is skewed, so its sides lean at 45° while its
                            base stays flat on the column — a parallelogram that
                            tiles against its neighbours with no gap between.
                            Clicking it focuses the name: the input only covers
                            the narrow label strip, so without this the editable
                            area was a thin band at the foot of the block. The
                            handler sits on the skewed span rather than the
                            block, so hit-testing follows the parallelogram and
                            a click can't fall through to a leaning neighbour. */}
                        <span className="mx-band-shape" />
                        {/* the label is rotated rather than skewed, so the text
                            itself is never distorted */}
                        <span className="mx-band-text">
                          <input value={rt.name} title={rt.name} onChange={(e) => renameType(rt.idx, e.target.value)} />
                        </span>
                      </div>
                    ))}
                  </div>
                </th>
              </tr>
              {headingRows.map((row, ri) => (
                <tr key={ri} className="mx-head-row">
                  <th className="mx-head-label" colSpan={5}>
                    <button
                      className="btn secondary mx-head-edit"
                      title="Edit the choices this row offers"
                      onClick={() => setEditRow(ri)}
                    >
                      ✎ {row.label?.trim() || `Heading ${ri + 1}`}
                    </button>
                  </th>
                  {types.map((rt) => (
                    <th key={rt.idx} className="mx-head-cell">
                      <select
                        value={row.values[String(rt.idx)] ?? ''}
                        title={row.values[String(rt.idx)] || 'Not set'}
                        onChange={(e) =>
                          editHeading(ri, (r) => {
                            if (e.target.value) r.values[String(rt.idx)] = e.target.value;
                            else delete r.values[String(rt.idx)];
                          })}
                      >
                        <option value=""></option>
                        {row.options.map((o) => <option key={o} value={o}>{o}</option>)}
                      </select>
                    </th>
                  ))}
                  <th></th>
                </tr>
              ))}
              <tr>
                <th className="dragcol"></th>
                <th className="mx-rownum"></th>
                <th className="mx-fixed">Level</th>
                <th className="mx-fixed">Area</th>
                <th className="mx-fixed">{roomIdLabel(state)}</th>
                {types.map((rt) => (
                  <th
                    key={rt.idx}
                    className={'mx-type' + (dragType != null && dragType !== rt.idx ? ' mx-drop' : '')}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => { if (dragType != null) moveType(dragType, rt.idx); setDragType(null); }}
                  >
                    <div className="mx-type-head">
                      <div className="mx-type-btns">
                        <span className="mx-drag" draggable onDragStart={() => setDragType(rt.idx)} onDragEnd={() => setDragType(null)} title="Drag to reorder">⠿</span>
                        <button className="mx-col-dup" title="Duplicate this type to the right (copies its values)" onClick={() => duplicateType(rt.idx)}>D</button>
                        <button className="btn minus mx-col-del" title="Remove type" onClick={() => removeType(rt.idx)}>−</button>
                      </div>
                    </div>
                  </th>
                ))}
                <th className="mx-add"><button className="btn secondary" title="Add system type" onClick={addType}>+</button></th>
              </tr>
            </thead>
            <tbody>
              {state.rooms.map((room, i) => (
                <tr key={i} onDragOver={(e) => e.preventDefault()} onDrop={() => reorderRoom(i)}>
                  <td className="dragcell">
                    <span
                      className="drag-handle"
                      draggable
                      title="Drag to reorder — click to select the whole row"
                      onDragStart={(e) => { dragRoom.current = i; startRowDrag(e); }}
                      onDragEnd={(e) => { dragRoom.current = null; endRowDrag(e); }}
                      onClick={(e) => selectRow((e.currentTarget as HTMLElement).closest('tr')!)}
                    >
                      ⠿
                    </span>
                  </td>
                  <td className="mx-rownum">{i + 1}</td>
                  <td><input value={room.level ?? ''} onChange={(e) => update((dr) => (dr.rooms[i].level = e.target.value))} /></td>
                  <td><input value={room.area ?? ''} onChange={(e) => update((dr) => (dr.rooms[i].area = e.target.value))} /></td>
                  <td><input value={room.room_no ?? ''} onChange={(e) => update((dr) => (dr.rooms[i].room_no = e.target.value))} /></td>
                  {types.map((rt) => (
                    <td key={rt.idx} className="num qtycell">
                      <NumInput
                        value={matrixQty(room, rt.idx)}
                        format={numFmt}
                        parse={numParse}
                        onValue={(n) => setMatrixQty(i, rt.idx, n)}
                        histKey={`room:${i}:type:${rt.idx}`}
                      />
                    </td>
                  ))}
                  <td className="mx-del"><button className="btn minus" title="Remove room" onClick={() => removeRoom(i)}>−</button></td>
                </tr>
              ))}
              <tr className="mx-count">
                <td className="dragcell"></td>
                <td className="mx-rownum"><button className="btn secondary mx-addrow" title="Add room" onClick={() => addRooms(1)}>+</button></td>
                <td colSpan={3}>COUNT</td>
                {types.map((rt) => <td key={rt.idx} className="num">{counts[rt.idx] || '–'}</td>)}
                <td></td>
              </tr>
            </tbody>
          </table>
        </div>

        {editRow !== null && (
          <div className="modal-backdrop" onMouseDown={() => setEditRow(null)}>
            <div className="modal" role="dialog" aria-modal="true" onMouseDown={(e) => e.stopPropagation()}>
              <div className="modal-head">
                <b>Heading {editRow + 1} — dropdown choices</b>
              </div>
              <label className="mx-editor-label">Row name</label>
              <input
                className="mx-editor-name"
                value={headingRows[editRow]?.label ?? ''}
                placeholder={`Heading ${editRow + 1}`}
                onChange={(e) => editHeading(editRow, (r) => { r.label = e.target.value; })}
              />
              <label className="mx-editor-label">Choices</label>
              {(headingRows[editRow]?.options ?? []).map((opt, oi) => (
                <div key={oi} className="mx-editor-row">
                  <input
                    value={opt}
                    onChange={(e) => editHeading(editRow, (r) => { r.options[oi] = e.target.value; })}
                  />
                  <button
                    className="btn minus"
                    title="Remove this choice"
                    onClick={() => {
                      const used = Object.values(headingRows[editRow]?.values ?? {}).filter((v) => v === opt).length;
                      if (opt.trim() && !confirmDelete(
                        `the choice "${opt}"`,
                        used ? `${count(used, 'column')} currently set to it will be cleared.` : '',
                      )) return;
                      editHeading(editRow, (r) => {
                      const [gone] = r.options.splice(oi, 1);
                      // a column still set to the deleted choice would keep
                      // showing a value that is no longer on the list
                      for (const k of Object.keys(r.values)) if (r.values[k] === gone) delete r.values[k];
                      });
                    }}
                  >
                    −
                  </button>
                </div>
              ))}
              {(headingRows[editRow]?.options ?? []).length === 0 && (
                <p className="subtitle" style={{ margin: '4px 0 0' }}>
                  No choices yet — add one below, then pick it in the row.
                </p>
              )}
              <div className="modal-actions">
                <button
                  className="btn secondary"
                  onClick={() => editHeading(editRow, (r) => { r.options.push(''); })}
                >
                  + Add choice
                </button>
                <button className="btn" onClick={() => setEditRow(null)}>Done</button>
              </div>
            </div>
          </div>
        )}

        <div className="toolbar" style={{ marginTop: 10 }}>
          <button className="btn secondary" onClick={() => addRooms(5)}>+ 5 rooms</button>
          <button className="btn secondary" onClick={() => addRooms(10)}>+ 10 rooms</button>
          <span style={{ color: 'var(--muted)', fontSize: 12 }}>
            {state.rooms.length} room{state.rooms.length === 1 ? '' : 's'} · {types.length} type{types.length === 1 ? '' : 's'}
          </span>
        </div>
      </div>
    </>
  );
}
