# Arguments for the existence of God

Skeleton Next.js site for collecting arguments (often called proofs) for the existence of God. The landing page, shared layout, and section routes are in place. The writing, bibliography, and any comparison logic are left as TODOs for the owner.

This is not a finished treatment of the arguments. Example records identify a slot (a well-known name and proponent) and leave premises, conclusions, and objections as placeholders.

## Planned sections

| Route | Section |
| --- | --- |
| `/` | Landing page, with links and the example records |
| `/overview` | Overview |
| `/ontological` | Ontological arguments |
| `/cosmological` | Cosmological arguments |
| `/teleological` | Teleological arguments |
| `/moral` | Moral arguments |
| `/objections` | Objections and counterarguments |
| `/sources` | Sources |

## Argument records

`src/data/arguments.ts` exports an `Argument` type and three clearly marked example entries:

- `name`
- `proponent`
- `premises`
- `conclusion`
- `mainObjections`

Replace those examples before treating anything on the site as a real formulation.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

To check the production build:

```bash
npm run build
```
