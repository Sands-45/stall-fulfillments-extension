import React from "react";
import { host } from "@use-stall/extensions/host";
import { motion } from "framer-motion";
import type {
  RuntimeProps,
  UnifiedCustomerAddressType,
  UnifiedFulfillmentType,
} from "@use-stall/types";
import { useNavigate, useSearchParams } from "react-router-dom";

const { db, fulfillments, offline_id, useLiveQuery } = host;

const page_transition_variants = {
  initial: { opacity: 0, x: 16 },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: 16 },
};

const empty_address = (): UnifiedCustomerAddressType => ({
  address_name: "",
  company: "",
  first_name: "",
  last_name: "",
  address_1: "",
  address_2: "",
  city: "",
  country_code: "",
  province: "",
  postal_code: "",
  metadata: {},
});

const build_metadata = () => {
  const now = new Date().toISOString();
  return {
    stall_offline_id: "",
    stall_offline_created_at: now,
    stall_offline_updated_at: now,
    stall_offline_deleted_at: "",
  };
};

const ManageFulfillmentPage = (_props: RuntimeProps) => {
  const navigate = useNavigate();
  const [search_params] = useSearchParams();
  const fulfillment_id = search_params.get("id") ?? "";
  const is_edit_mode = fulfillment_id.length > 0;

  const existing = useLiveQuery(
    () => (is_edit_mode ? db.fulfillments.get(fulfillment_id) : undefined),
    [fulfillment_id, is_edit_mode],
  ) as UnifiedFulfillmentType | undefined;

  const [order_id, set_order_id] = React.useState("");
  const [tracking_number, set_tracking_number] = React.useState("");
  const [method, set_method] = React.useState("shipment");
  const [provider, set_provider] = React.useState("manual");
  const [status, set_status] = React.useState("pending");
  const [saving, set_saving] = React.useState(false);
  const [error_message, set_error_message] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!existing) return;
    set_order_id(existing.order_id ?? "");
    set_tracking_number(existing.tracking_number ?? "");
    set_method(existing.method ?? "shipment");
    set_provider(existing.provider ?? "manual");
    set_status((existing.status as string) ?? "pending");
  }, [existing]);

  const handle_submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const clean_order_id = order_id.trim();
    if (!clean_order_id) {
      set_error_message("Order id is required.");
      return;
    }

    set_saving(true);
    set_error_message(null);

    try {
      const now = new Date().toISOString();

      if (is_edit_mode && existing) {
        await fulfillments.update(existing.id, {
          order_id: clean_order_id,
          tracking_number: tracking_number.trim(),
          method: method.trim(),
          provider: provider.trim(),
          status: status.trim() as any,
          delivered_at: status === "delivered" ? now : existing.delivered_at,
          updated_at: now,
        });

        navigate(`/extensions/fulfillments/view-fulfillment?id=${existing.id}`);
        return;
      }

      const id = offline_id();
      const payload: UnifiedFulfillmentType = {
        id,
        order_id: clean_order_id,
        sales_channel: "",
        tracking_number: tracking_number.trim(),
        method: method.trim(),
        provider: provider.trim(),
        config_id: "",
        status: status.trim() as any,
        created_at: now,
        updated_at: now,
        delivered_at: status === "delivered" ? now : "",
        line_items: [],
        shipment: {
          id: "",
          quote_id: "",
          carrier: "",
          service_code: "",
          service_name: "",
          label_url: "",
          tracking_url: "",
          booked_at: "",
        },
        events: [],
        fees: {
          subtotal: 0,
          total: 0,
          currency: "USD",
        },
        address: {
          destination: empty_address(),
          departure: empty_address(),
        },
        metadata: build_metadata(),
      };

      await fulfillments.create(payload);

      navigate(`/extensions/fulfillments/view-fulfillment?id=${id}`);
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : "Failed to save fulfillment";
      set_error_message(message);
    } finally {
      set_saving(false);
    }
  };

  return (
    <motion.div
      variants={page_transition_variants}
      initial="initial"
      animate="animate"
      exit="exit"
      key="manage-fulfillment"
      className="h-full w-full overflow-hidden overflow-y-auto p-5 flex justify-center"
    >
      <div className="w-full max-w-3xl min-h-full h-fit pb-6">
        <div className="sticky -top-5 z-10 backdrop-blur-sm py-2">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="h-9 rounded-md border border-border px-3 text-sm font-medium hover:bg-muted"
          >
            Back
          </button>
        </div>

        <section className="mt-3 rounded-xl border border-border bg-background p-4">
          <h1 className="text-lg font-semibold">
            {is_edit_mode ? "Update Fulfillment" : "Create Fulfillment"}
          </h1>

          <form onSubmit={handle_submit} className="mt-4 grid gap-4">
            <label className="grid gap-1">
              <span className="text-xs font-medium text-muted-foreground">Order ID</span>
              <input
                value={order_id}
                onChange={(event) => set_order_id(event.target.value)}
                placeholder="Order id"
                className="h-10 rounded-md border border-border px-3 text-sm outline-none focus:ring-2 focus:ring-primary/30"
              />
            </label>

            <label className="grid gap-1">
              <span className="text-xs font-medium text-muted-foreground">
                Tracking Number
              </span>
              <input
                value={tracking_number}
                onChange={(event) => set_tracking_number(event.target.value)}
                placeholder="Tracking number"
                className="h-10 rounded-md border border-border px-3 text-sm outline-none focus:ring-2 focus:ring-primary/30"
              />
            </label>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <label className="grid gap-1">
                <span className="text-xs font-medium text-muted-foreground">Method</span>
                <input
                  value={method}
                  onChange={(event) => set_method(event.target.value)}
                  placeholder="shipment"
                  className="h-10 rounded-md border border-border px-3 text-sm outline-none focus:ring-2 focus:ring-primary/30"
                />
              </label>

              <label className="grid gap-1">
                <span className="text-xs font-medium text-muted-foreground">Provider</span>
                <input
                  value={provider}
                  onChange={(event) => set_provider(event.target.value)}
                  placeholder="manual"
                  className="h-10 rounded-md border border-border px-3 text-sm outline-none focus:ring-2 focus:ring-primary/30"
                />
              </label>

              <label className="grid gap-1">
                <span className="text-xs font-medium text-muted-foreground">Status</span>
                <input
                  value={status}
                  onChange={(event) => set_status(event.target.value)}
                  placeholder="pending"
                  className="h-10 rounded-md border border-border px-3 text-sm outline-none focus:ring-2 focus:ring-primary/30"
                />
              </label>
            </div>

            {error_message && (
              <p className="text-sm text-destructive">{error_message}</p>
            )}

            <button
              type="submit"
              disabled={saving}
              className="h-10 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground disabled:opacity-70"
            >
              {saving
                ? is_edit_mode
                  ? "Updating..."
                  : "Creating..."
                : is_edit_mode
                  ? "Update Fulfillment"
                  : "Create Fulfillment"}
            </button>
          </form>
        </section>
      </div>
    </motion.div>
  );
};

export default React.memo(ManageFulfillmentPage);
