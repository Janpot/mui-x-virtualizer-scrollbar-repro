# x-virtualizer: two quick resizes leave the vertical scrollbar off

A 300px-tall Data Grid with 50 rows has a vertical scrollbar.

- **Grow, then shrink right away**: grows the container to 3200px (the scrollbar goes away) and shrinks it back as soon as the grid has applied that. The vertical scrollbar stays off although the rows overflow.
- **Grow, then shrink after 500ms**: same, with a pause. The scrollbar comes back.

The two `hasScrollY` flips land inside `OSCILLATION_FLIP_WINDOW_MS` (100ms), so the oscillation detector in `@mui/x-virtualizer` treats them as a feedback loop and forces the scrollbar off.

`resizeThrottleMs={0}` only makes the timing deterministic; with the default 60ms it fails intermittently.
