// Home page, told as one story: the news that used to pass people by, who writes, checks and reads it today, the evening
// every house knows, the morning after, what else the app does for you (services, bills), the neighbour, and the visitor's own turn. Each part opens with the time it plays
// at (parts.tsx Mark). Each says one thing once: no message, photo or app screen comes back in another part (owner's
// request, 24 Dec 2026).
import type { View } from "../Site";
import Hero from "./home/Hero";
import Missed from "./home/Missed";
import DayInVillage from "./home/DayInVillage";
import Evening from "./home/Evening";
import Audiences from "./home/Audiences";
import Offers from "./home/Offers";
import Points from "./home/Points";
import Download from "./home/Download";

export default function Home({ v }: { v: View }) {
  return (
    <div className="gc-story">
      <Hero v={v} />
      <Missed v={v} />
      <Audiences v={v} />
      <Evening v={v} />
      <DayInVillage v={v} />
      <Offers v={v} />
      <Points v={v} />
      <Download v={v} />
    </div>
  );
}
