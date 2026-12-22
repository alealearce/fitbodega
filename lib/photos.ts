// Photography for the cinematic look. One registry, so a photo is swapped in
// one place. The files live in /public/photos as <id>-900.webp and
// <id>-2000.webp (free-licence Unsplash frames, copied in 2026-12-22). To add
// one: save both sizes under a new id and add a line here.
export const PHOTOS = {
  hero:          { id: "1672488948361-df92fac3ef81", alt: "A lone runner on a dark forest road", pos: "12% 62%" },
  motion:        { id: "1766970096320-c62c49517226", alt: "A runner's stride, blurred by speed", pos: "50% 50%" },
  portrait:      { id: "1729778783875-103c8545dc65", alt: "An athlete catching her breath after training", pos: "30% 30%" },
  lift:          { id: "1605296867304-46d5465a13f1", alt: "A lifter set over the bar in a dark gym", pos: "50% 55%" },
  fogRoad:       { id: "1614054902078-a79fee13f23f", alt: "A runner on a fogged-in road at dawn", pos: "50% 60%" },
  crowd:         { id: "1761064039885-afa38ab58a21", alt: "A pack of runners blurred across a city street", pos: "50% 50%" },
  barbell:       { id: "1541534741688-6078c6bfb5c5", alt: "An athlete under a loaded barbell", pos: "50% 30%" },
  // One per FitBodega 100 list, keyed by the list's slug.
  "/top-100-fitness-influencers":    { id: "1785102319538-f578dbe19c5e", alt: "An athlete with a fist raised", pos: "50% 40%" },
  "/top-100-gyms":                   { id: "1778828494354-9b717d36dc99", alt: "A gym floor in low light", pos: "50% 50%" },
  "/top-100-fitness-retreats":       { id: "1570877441418-a00651b562ef", alt: "An outdoor pool under alpine peaks", pos: "50% 50%" },
  "/top-100-hyrox-athletes":         { id: "1739283180408-e64cfd394c5e", alt: "An athlete driving a sled down the lane", pos: "50% 40%" },
  "/top-100-online-fitness-coaches": { id: "1648542036561-e1d66a5ae2b1", alt: "A coach correcting a lift", pos: "50% 40%" },
  "/top-100-recovery-spaces":        { id: "1583417267826-aebc4d1542e1", alt: "A dark sauna, stones on the heater", pos: "50% 50%" },
  "/top-100-run-clubs":              { id: "1796481706506-1b7c698a73a6", alt: "A run crew on a city street at night", pos: "50% 35%" },
  "/top-100-health-food-stores":     { id: "1698688842801-9e6bd6bbfa0d", alt: "Produce on a market stall at night", pos: "50% 50%" },
  "/top-100-nutritionists":          { id: "1606791422814-b32c705e3e2f", alt: "A plated meal on a dark table", pos: "50% 50%" },
} as const;

export type PhotoKey = keyof typeof PHOTOS;

export const PHOTO_WIDTHS = [900, 2000] as const;

export const photoUrl = (key: PhotoKey, w: (typeof PHOTO_WIDTHS)[number]) =>
  `/photos/${PHOTOS[key].id}-${w}.webp`;

export const photoSrcSet = (key: PhotoKey) =>
  PHOTO_WIDTHS.map((w) => `${photoUrl(key, w)} ${w}w`).join(", ");
