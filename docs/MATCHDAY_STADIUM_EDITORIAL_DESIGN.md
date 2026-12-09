# MATCHDAY — Stadium Editorial Design

## Product direction
MATCHDAY is a personal football diary, not a live-score clone or a generic admin dashboard. The interface should feel like a premium football companion: matchday atmosphere, clear score presentation, personal memories, and a strong sense of season progression.

## Visual language
- Deep stadium-night navy as the foundation.
- Pitch-lime as the primary action and active-state color.
- Warm gold as a restrained heritage accent for scores, milestones, and Premium.
- High-contrast editorial typography, generous spacing, crisp data hierarchy.
- Subtle pitch geometry and stadium-light gradients; avoid generic floating dashboard cards.

## Information architecture
- Home: next planned match, recent personal match history, season metrics, and shortcuts to the user's memories.
- Agenda: calendar-first planning, match list, reminder state, and filters.
- Collection: photo and ticket-led memory library, grouped by season and match.
- My Team: crest-led identity, upcoming fixtures, and the user's recorded experiences.
- Premium: statistics, seasons, reports, stadium passport, themes, and future trip-planning tools.
- Explore remains the final main navigation destination.

## Responsive behaviour
- Desktop: persistent left navigation, wide content canvas, two-column match/history areas where useful.
- Mobile: compact top bar, thumb-friendly bottom navigation, one-column content, readable match cards and bottom-sheet dialogs.
- Reduced-motion preference, visible keyboard focus, and comfortable touch targets must be preserved.

## Implementation constraints
- Presentation-only CSS changes must not change DOM IDs, event handlers, data structures, local storage keys, Supabase contracts, RLS, or Premium entitlement logic.
- Keep existing match, plan, team, stadium, collection, ticket, map, reminder, backup, account, and Premium functions.
- Do not use mock statistics or sample fixtures in production UI. Bind all visible values to real application data.
- Keep the current stylesheet in the build output and precache it through the service worker.
- Validate on mobile and desktop before merging into the production branch.

## Current implementation
The visual stylesheet is being refreshed in `matchday-redesign.css`; the service-worker cache version is advanced to ensure the new stylesheet is fetched. Static guardrails continue to check the existing application modules and build integration.
