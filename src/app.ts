import type { StallExtension } from "@use-stall/types";
import { LOOK_UP } from "./look-up";

const app: StallExtension = {
  pages: [
    {
      index: false,
      id: "view-fulfillment",
      ui: "view_fulfillment",
    },
    {
      index: false,
      id: "manage-fulfillment",
      ui: "manage_fulfillment",
    },
  ],
  lookup: LOOK_UP,
  handlers: {},
};

export default app;
