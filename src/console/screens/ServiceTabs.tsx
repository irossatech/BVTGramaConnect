// The requests / list switch on the Services and Products pages; the requests tab shows how many are new.
import type { View } from "../Console";
import { SegmentTabs } from "../ui/parts";

export default function ServiceTabs({ v }: { v: View }) {
  return <SegmentTabs items={v.svcTabs} label={v.pg?.products ? "Products" : "Services"} />;
}
