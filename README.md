# Veyla — Identity Verification Desk

An original rebuild (all code written from scratch) of a trust & safety identity
verification dashboard, inspired by a screen recording of the "Veyla" template
shown in a Code & Chill video. No source code from the original template was
copied — the layout, data and implementation are all original.

## What it is

A desktop dashboard for a review team that verifies identity documents:
a left sidebar (Overview, Review queue, Checks, Rules, Team, Settings) and a
main area with live stats, a review queue, a verification detail view, and a
recent-decisions list.

## Features

- **Header** — "Good morning, Ines", today's date, EN/AR language toggle.
- **Live stat cards** — success rate today (starts at 77.3%), average
  verification time (33s), checks today (1,248), review queue count (23).
  The queue count drops as items are decided, and the success rate and
  checks-today counts update live with every decision.
- **Review queue** — 23 invented demo applicants (e.g. Maya Haddad,
  Jonas Lindqvist, Amara Okafor) with document type (Passport / National ID /
  Driver's license), country, submitted time, and risk flags (Blurry photo,
  Name mismatch, Expired document, or No flags).
- **Working Approve / Reject** — deciding an item removes it from the queue,
  updates the queue count, recomputes the success rate from approvals and
  rejections today, and shows a small confirmation toast.
- **Verification detail view** — clicking a queue item opens a detail panel
  with the applicant's name, document type, masked document number
  (e.g. `P •••• 4821`), birth year only, risk flags, a styled document
  preview placeholder panel (no fake photo), and Approve/Reject buttons.
- **Filter + search** — filter by All / Pending / Flagged / Clear and search
  by applicant name.
- **Recent decisions** — a list of items decided this session, with outcome
  and time.
- **Checks / Rules** — working on/off toggles for check types and review
  rules, persisted.
- **Team / Settings** — team roster with online status; language setting and
  a "Reset demo data" button.
- **Bilingual EN/AR** with RTL layout and a saved language preference.
- **Persistence** — all interactive state is saved in localStorage under
  `veyla-state-v1` (decisions survive reloads); language under `veyla-lang`.

## Honest caveat

The 77.3% success rate is the static starting figure from the video. In this
rebuild it is recomputed live from the session's decisions
(`(965 + approvals) / (1,248 + decisions)`), so it changes as items are
approved or rejected — that is intentional, not a bug.

## Tech

React 19 + TypeScript + Vite + Tailwind CSS v4, @phosphor-icons/react,
Manrope font. All demo data is labelled with a "Demo data" badge.

## Run

```bash
npm run build   # tsc + vite build
npm run dev     # local dev server
```
