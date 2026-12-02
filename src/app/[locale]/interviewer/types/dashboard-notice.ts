import type { CancelNotice } from "./cancel-notice";

export type DashboardNotice = CancelNotice | { kind: "added" };
