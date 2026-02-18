/* eslint-disable @typescript-eslint/no-explicit-any */
import { local_db } from "@use-stall/core";
import type { ExtensionLookupGroup, UnifiedFulfillmentType } from "@use-stall/types";

const to_safe_string = (value: unknown): string => {
  if (value === null || value === undefined) return "";
  return String(value).trim();
};

export const LOOK_UP: ExtensionLookupGroup[] = [
  {
    id: "fulfillments",
    title: "Fulfillments",
    description: "A list of all your fulfillments",
    data_origin: "remote",
    source: "fulfillments",
    fetch: async ({ search_query }) => {
      const query = search_query.trim().toLowerCase();
      const rows = (await local_db.fulfillments.toArray()) as UnifiedFulfillmentType[];

      const mapped = rows.map((row) => ({
        ...row,
        lookup_title: to_safe_string(row.tracking_number || row.id),
      }));

      if (!query) {
        return mapped.sort((a, b) =>
          to_safe_string(b.created_at).localeCompare(to_safe_string(a.created_at)),
        );
      }

      return mapped.filter((row) => {
        const haystack = [
          row.id,
          row.order_id,
          row.tracking_number,
          row.method,
          row.provider,
          row.status,
        ]
          .map((item) => to_safe_string(item).toLowerCase())
          .join(" ");

        return haystack.includes(query);
      });
    },
    filters: [],
    sorting: {
      key: "created_at",
      order: "desc",
    },
    keys: {
      id: "id",
      image: "profile",
      fallback: "./icons/fulfillment.png",
      title: {
        value: "{{lookup_title}}",
        format: "string",
      },
      description: {
        value: "Order: {{order_id}}",
        format: "string",
      },
      right: {
        value: "{{status}}",
        format: "status",
      },
    },
    actions: [
      {
        id: "create-fulfillment",
        label: "Create Fulfillment",
        close_on_complete: true,
        reopen_on_return: true,
        always_show: true,
        run: ({ helpers }) => {
          helpers.navigate("/extensions/fulfillments/manage-fulfillment");
        },
      },
      {
        id: "view-fulfillment",
        label: "View Fulfillment",
        close_on_complete: true,
        reopen_on_return: true,
        run: ({ item, helpers }) => {
          if (!item?.id) return;
          helpers.navigate(`/extensions/fulfillments/view-fulfillment?id=${item.id}`);
        },
      },
      {
        id: "edit-fulfillment",
        label: "Edit Fulfillment",
        close_on_complete: true,
        reopen_on_return: true,
        run: ({ item, helpers }) => {
          if (!item?.id) return;
          helpers.navigate(`/extensions/fulfillments/manage-fulfillment?id=${item.id}`);
        },
      },
    ],
  },
];
