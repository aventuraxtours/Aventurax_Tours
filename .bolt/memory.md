# Project memory

## Product intent & audience

- Social-style app with user profiles featuring profile photos and cover images, editable via a settings panel.
- Profile images surface across multiple locations: settings panel, nav menu, main page, and footer.

## Brand personality & voice

- App UI copy is in Spanish.

## Visual design & UX direction

- Image uploads should reflect changes immediately in the UI after saving; stale cached images are a UX failure mode to avoid.
- Known minor caveat: previously cached images may need one manual reload to refresh the first time after fix.

## Decisions, constraints & rationale

- Stack: Vite + React, Tailwind CSS, lucide-react icons (per `.bolt/prompt`; no extra UI/icon packages unless requested).
- Image storage: files uploaded to database storage; storage permissions are configured correctly and confirmed working.
- Fix applied for avatar/cover not updating: uploads now append a unique identifier to the file URL on each replace, defeating browser cache instead of reusing the same filename/URL.
- Main page and other views read image URLs from saved records, so cache-busting at upload time is sufficient — no extra changes needed elsewhere.

## Open questions & assumptions

- Assumed the cache-busting fix fully resolves profile/cover updates; needs user confirmation via retest.
- Unverified whether other image types (e.g., posts) share the same upload path and need the same unique-URL treatment.