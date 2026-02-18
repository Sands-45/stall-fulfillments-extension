import type { StallExtension } from "@use-stall/types";
import { LOOK_UP } from "./look-up";

const app: StallExtension = {
  pages: [
    {
      index: false,
      id: "view-fulfillment",
      title: "View Fulfillment",
      description: "View fulfillment details",
      ui: "view_fulfillment",
    },
    {
      index: false,
      id: "manage-fulfillment",
      title: "Manage Fulfillment",
      description: "Create or update fulfillment",
      ui: "manage_fulfillment",
    },
  ],
  lookup: LOOK_UP,
};

export default app;
