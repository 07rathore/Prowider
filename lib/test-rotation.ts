
import { selectRotatingProviders } from "./allocation";

const pool = ["P2", "P3", "P4"];

let rotationIndex = 0;

for (let lead = 1; lead <= 6; lead++) {
  const result = selectRotatingProviders(
    pool,
    rotationIndex,
    2
  );

  console.log(`Lead ${lead}:`, result.selectedProviders);

  rotationIndex = result.nextRotationIndex;
}
