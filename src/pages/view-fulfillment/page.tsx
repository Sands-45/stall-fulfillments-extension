import React from "react";
import { motion } from "framer-motion";
import { useLiveQuery } from "dexie-react-hooks";
import { local_db } from "@use-stall/core";
import type { RuntimeProps, UnifiedFulfillmentType } from "@use-stall/types";
import { useNavigate, useSearchParams } from "react-router-dom";
import { format_date, safe_to_number, safe_to_string, to_array } from "../../utils";

const page_transition_variants = {
  initial: { opacity: 0, x: 16 },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: 16 },
};

const ViewFulfillmentPage = (_props: RuntimeProps) => {
  const navigate = useNavigate();
  const [search_params] = useSearchParams();
  const fulfillment_id = search_params.get("id") ?? "";

  const fulfillment = useLiveQuery(
    () => local_db.fulfillments.get(fulfillment_id as never),
    [fulfillment_id],
  ) as UnifiedFulfillmentType | undefined;

  if (!fulfillment_id) {
    return (
      <div className="h-full w-full flex items-center justify-center p-5">
        <p className="text-sm text-muted-foreground">Missing fulfillment id in route.</p>
      </div>
    );
  }

  if (!fulfillment) {
    return (
      <div className="h-full w-full flex items-center justify-center p-5">
        <p className="text-sm text-muted-foreground">Loading fulfillment details...</p>
      </div>
    );
  }

  const line_items = to_array<UnifiedFulfillmentType["line_items"][number]>(
    fulfillment.line_items,
  );

  return (
    <motion.div
      variants={page_transition_variants}
      initial="initial"
      animate="animate"
      exit="exit"
      key="view-fulfillment"
      className="h-full w-full overflow-hidden overflow-y-auto p-5 flex justify-center"
    >
      <div className="w-full max-w-4xl min-h-full h-fit pb-6">
        <div className="sticky -top-5 z-10 backdrop-blur-sm py-2 flex items-center gap-2">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="h-9 rounded-md border border-border px-3 text-sm font-medium hover:bg-muted"
          >
            Back
          </button>
          <button
            type="button"
            onClick={() =>
              navigate(`/extensions/fulfillments/manage-fulfillment?id=${fulfillment.id}`)
            }
            className="h-9 rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground"
          >
            Edit
          </button>
        </div>

        <div className="mt-3 grid gap-4">
          <section className="rounded-xl border border-border bg-background p-4">
            <h1 className="text-xl font-semibold">Fulfillment {safe_to_string(fulfillment.id)}</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {safe_to_string(fulfillment.status)} • {format_date(fulfillment.created_at)}
            </p>

            <div className="mt-3 grid gap-2 text-sm">
              <div className="flex items-center justify-between gap-4">
                <span className="text-muted-foreground">Order ID</span>
                <span className="font-medium">{safe_to_string(fulfillment.order_id)}</span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-muted-foreground">Method</span>
                <span className="font-medium">{safe_to_string(fulfillment.method)}</span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-muted-foreground">Provider</span>
                <span className="font-medium">{safe_to_string(fulfillment.provider)}</span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-muted-foreground">Tracking Number</span>
                <span className="font-medium">{safe_to_string(fulfillment.tracking_number)}</span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-muted-foreground">Delivered At</span>
                <span className="font-medium">{format_date(fulfillment.delivered_at)}</span>
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-border bg-background p-4">
            <h2 className="text-sm font-semibold">Line Items</h2>
            <div className="mt-3 grid gap-2">
              {line_items.length > 0 ? (
                line_items.map((item) => (
                  <div key={item.id} className="rounded-md border border-border p-3 text-sm">
                    <div className="flex items-center justify-between gap-3">
                      <p className="font-medium break-words">{safe_to_string(item.name)}</p>
                      <p className="text-xs text-muted-foreground">x{item.quantity}</p>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Amount: {safe_to_number(item.amount).toFixed(2)}
                    </p>
                  </div>
                ))
              ) : (
                <p className="text-xs text-muted-foreground">
                  No line items found for this fulfillment.
                </p>
              )}
            </div>
          </section>
        </div>
      </div>
    </motion.div>
  );
};

export default React.memo(ViewFulfillmentPage);
