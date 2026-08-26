# UX decisions

MoodColor's original visual identity is intentionally preserved: the blue-to-pink brand gradient, soft ambient color fields, circular `M` mark, glass input surface, pill actions, and large continuous color strip remain the product's defining elements.

## Primary flow

1. The studio focuses the mood field on entry and restores the latest draft.
2. Use case and style chips add creative context without turning the prompt into a long form.
3. Examples fill the field without starting an unexpected request.
4. `Cmd/Ctrl + Enter` and the primary button trigger the same action.
5. Loading feedback stays close to the button, so the input remains visible and editable context is not lost.
6. The generated palette opens without exposing the mood in the URL.
7. Returning to edit restores the description, color count, use case, and style.

## Result actions

The hierarchy is deliberately stable:

1. `Copy all` is the primary action.
2. `Save`, `Export`, and `Share` are secondary actions.
3. Clicking an individual swatch copies its HEX value with persistent mobile affordance and immediate feedback.

The result also suggests three practical roles using the first, middle, and last colors. Balanced, deeper, and brighter directions are generated locally from the same prompt and context, so exploration is instant and does not consume another provider request.

Saved palettes can be reopened, copied, or deleted. Saving the same mood and exact color sequence twice does not create duplicates.

## Responsive behavior

- Desktop preserves the single continuous palette strip.
- Below 760px, colors become a two-column grid so 6-8 color palettes retain readable HEX labels and 44px+ touch targets.
- Compact navigation hides redundant text but keeps accessible names.
- Context chips scroll inside their row on narrow screens instead of widening the page.
- Application roles and variation controls stack below the palette on mobile.
- Motion respects `prefers-reduced-motion`.
