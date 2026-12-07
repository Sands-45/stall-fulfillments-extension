# Stall Fulfillments Extension

This extension provides fulfillment lookup and fulfillment create/update flows in Stall Flex.

## What It Supports
- Lookup list of fulfillments (local DB fetch).
- View fulfillment details.
- Create fulfillment.
- Update fulfillment.

## Routes
- `/extensions/fulfillments/view-fulfillment?id=<fulfillment_id>`
- `/extensions/fulfillments/manage-fulfillment`
- `/extensions/fulfillments/manage-fulfillment?id=<fulfillment_id>`

## Commands
```bash
bun install
bun run dev
bun run check
bun run build
```
