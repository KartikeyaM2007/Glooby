# Glooby Rive Character Contract

Build and export the final character as `animator/public/glooby.riv`.

The current media spike uses a code-rendered canvas placeholder so Daily video/audio can be proven before the Rive asset is finished. The final Rive file should preserve this contract so it can replace the placeholder renderer without changing the meeting pipeline.

## Artboard

- Artboard: `Glooby`
- State machine: `GloobyController`
- Canvas target: 1280x720, centered character with enough margin for large gestures and props

## Inputs

Boolean inputs:

- `talking`
- `excited`
- `smug`
- `confused`

Number inputs:

- `mouth_shape`

Mouth shape values:

- `0`: rest
- `1`: open wide
- `2`: mid
- `3`: narrow
- `4`: round
- `5`: closed
- `6`: f/v
- `7`: s/z

Trigger inputs:

- `trigger_magnify`
- `trigger_santa_hat`
- `trigger_notepad`
- `trigger_wave`
- `trigger_muted`

## Required Animation States

- Idle loop with slight paperclip sway and eye movement
- Talking loop controlled by `talking`
- Confused reaction
- Smug/managerial reaction
- Excited/starburst reaction
- Magnifying glass one-shot
- Notepad/document one-shot
- Wave one-shot
- Muted/no-card one-shot
- Santa hat one-shot

## Acceptance Check

Before Phase 5 starts, verify:

- `glooby.riv` loads in a plain browser canvas.
- Every input above is visible to the Rive web runtime.
- Changing `mouth_shape` while `talking=true` visibly changes the mouth.
- Trigger animations return to idle without leaving props stuck onscreen.
