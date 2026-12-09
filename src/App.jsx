import * as React from 'react';
import { DataGrid } from '@mui/x-data-grid';

const columns = [
  { field: 'id', headerName: 'ID', width: 90 },
  { field: 'name', headerName: 'Name', width: 200 },
];
const rows = Array.from({ length: 50 }, (_, index) => ({ id: index + 1, name: `Row ${index + 1}` }));

const SMALL = 300; // rows overflow: the grid needs a vertical scrollbar
const LARGE = 3200; // every row fits (50 × 52px rows + header): no vertical scrollbar

const sleep = (ms) =>
  new Promise((resolve) => {
    setTimeout(resolve, ms);
  });

const nextFrame = () =>
  new Promise((resolve) => {
    requestAnimationFrame(resolve);
  });

function inspect(container) {
  const scroller = container.querySelector('.MuiDataGrid-virtualScroller');
  return {
    overflows: scroller ? scroller.scrollHeight > scroller.clientHeight : null,
    hasScrollbar: Boolean(container.querySelector('.MuiDataGrid-scrollbar--vertical')),
  };
}

export default function App() {
  const containerRef = React.useRef(null);
  const [height, setHeight] = React.useState(SMALL);
  const [status, setStatus] = React.useState('');
  const [busy, setBusy] = React.useState(false);

  const run = async (extraWaitMs) => {
    setBusy(true);
    setStatus('resizing…');
    setHeight(LARGE);
    // Wait until the grid has applied the large size (its vertical scrollbar is gone)…
    while (inspect(containerRef.current).hasScrollbar) {
      // eslint-disable-next-line no-await-in-loop
      await nextFrame();
    }
    // …then shrink it back, either right away or after a pause.
    await sleep(extraWaitMs);
    setHeight(SMALL);
    // Give the grid plenty of time to settle before checking.
    await sleep(1500);
    const { overflows, hasScrollbar } = inspect(containerRef.current);
    setStatus(
      `shrink ${extraWaitMs}ms after the grid applied the large size → content overflows: ${overflows}, vertical scrollbar: ${
        hasScrollbar ? 'shown ✅' : 'MISSING ❌'
      }`,
    );
    setBusy(false);
  };

  return (
    <div style={{ fontFamily: 'sans-serif', padding: 16 }}>
      <p>
        The grid is {SMALL}px tall with 50 rows, so it has a vertical scrollbar. Each button grows it to{' '}
        {LARGE}px (scrollbar goes away) and shrinks it back.
      </p>
      <button type="button" disabled={busy} onClick={() => run(0)}>
        Grow, then shrink right away (bug)
      </button>{' '}
      <button type="button" disabled={busy} onClick={() => run(500)}>
        Grow, then shrink after 500ms (works)
      </button>
      <p data-testid="status">{status}</p>
      <div ref={containerRef} style={{ width: 400, height }}>
        {/* resizeThrottleMs={0} only makes the timing deterministic; the default 60ms fails too, just not every time. */}
        <DataGrid rows={rows} columns={columns} hideFooter resizeThrottleMs={0} />
      </div>
    </div>
  );
}
