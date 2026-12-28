// How it works page: who looks after which area (the five levels), then a post's way to the phone (fixed scrolling).
import { I } from "../../shared/dc";
import type { View } from "../Site";
import { headGap, sec, ui } from "../ui/theme";
import Levels from "./how/Levels";
import PostJourney from "./how/PostJourney";

export default function HowItWorks({ v }: { v: View }) {
  const { wrap, h1, lead } = ui(v);
  return (
    <>
    <section style={{padding: sec + " 0"}}>
      <div style={{...wrap, display: "flex", flexDirection: "column", gap: headGap}}>
        <div style={{display: "flex", flexDirection: "column", gap: "12px"}}>
          <h1 style={{...h1, maxWidth: "760px"}}>{I(v.t?.how2Title)}</h1>
          <p style={lead}>{I(v.t?.how2Sub)}</p>
        </div>
        <Levels v={v} />
      </div>
    </section>
    <PostJourney v={v} />
    </>
  );
}
