# UX decisions

MoodColor's original visual identity is intentionally preserved: the blue-to-pink brand gradient, soft ambient color fields, circular `M` mark, glass input surface, pill actions, and large continuous color strip remain the product's defining elements.

## Primary flow

1. The studio focuses the mood field on entry and restores the latest draft.
2. Examples fill the field without starting an unexpected request.
3. `Cmd/Ctrl + Enter` and the primary button trigger the same action.
4. Loading feedback stays close to the button, so the input remains visible and editable context is not lost.
5. The generated palette opens without exposing the mood in the URL.
6. Returning to edit restores the exact description.

## Result actions

The hierarchy is deliberately stable:

1. `Copy all` is the primary action.
2. `Save`, `Export`, and `Share` are secondary actions.
3. Clicking an individual swatch copies its HEX value with persistent mobile affordance and immediate feedback.

Saved palettes can be reopened, copied, or deleted. Saving the same mood and exact color sequence twice does not create duplicates.

## Responsive behavior

- Desktop preserves the single continuous palette strip.
- Below 760px, colors become a two-column grid so 6-8 color palettes retain readable HEX labels and 44px+ touch targets.
- Compact navigation hides redundant text but keeps accessible names.
- Motion respects `prefers-reduced-motion`.
