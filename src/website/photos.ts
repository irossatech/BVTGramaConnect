// The website's village photos: real places in Andhra Pradesh, from Wikimedia Commons (owner's request, 23 Dec 2026).
// Their licence (Creative Commons BY-SA) asks us to name the photographer and say what we changed: the list at the end
// of Terms (Legal.tsx). Files: public/assets/village-<name>.webp, and -phone.webp where phones get a crop of their own.
// pulletikurru-street and chinalingala have no file of their own: they are the pictures inside app-videos.webp and drum.webp.
// To add one: both files, its line here, and its place in locales/*.json `photos.places`.
import type { Locale } from "./i18n";

export interface Credit {
  place: keyof Locale["photos"]["places"];
  by: string;
  /** The licence's version: CC BY-SA 2.0, 3.0 or 4.0. */
  v: "2.0" | "3.0" | "4.0";
  /** The photo's page on Commons, after "File:". */
  file: string;
}

export const PHOTOS = {
  perugugudem: { place: "perugugudem", by: "iMahesh", v: "4.0", file: "Paddy_Fields_near_Perugugudem,_Denduluru.jpg" },
  "eluru-sunrise": { place: "eluru", by: "iMahesh", v: "4.0", file: "Sunrise_on_paddy_fields_near_Eluru_(3).jpg" },
  "kothapeta-straw": { place: "kothapeta", by: "iMahesh", v: "4.0", file: "Paddy_straw_near_Kothapeta,_Eluru.jpg" },
  ayodhyalanka: { place: "ayodhyalanka", by: "PagillaVijay", v: "4.0", file: "Ramalayam_in_Ayodhyalanka_village,_Konaseema,_Andhrapradesh.jpg" },
  "eluru-dusk": { place: "eluru", by: "iMahesh", v: "4.0", file: "Paddy_fields_before_sunrise.jpg" },
  "araku-evening": { place: "araku", by: "Jagannathsrs", v: "4.0", file: "Lush_Araku_Valley.jpg" },
  pulletikurru: { place: "pulletikurru", by: "Mahesh Pitani", v: "4.0", file: "Prabhala_theerdham_festival_in_Konaseema.jpg" },
  "pulletikurru-street": { place: "pulletikurru", by: "IndianLocal", v: "4.0", file: "Pulletikurru.jpg" },
  "araku-valley": { place: "armakonda", by: "Drashokk", v: "4.0", file: "Arma_Konda_trek_08.jpg" },
  nellore: { place: "nellore", by: "Ramakrishna Reddy Y", v: "2.0", file: "Farms_Agriculture_Paddy_fields_Nellore_Andhra_Pradesh_India.jpg" },
  "eluru-evening": { place: "eluru", by: "iMahesh", v: "4.0", file: "Sunrise_on_paddy_fields_near_Eluru_(4).jpg" },
  chinalingala: { place: "chinalingala", by: "Chinalingalagramam", v: "3.0", file: "Chinalingala_Dussera_2018_Uregimpu_Dappulu_-_18.jpg" },
  kesarapalle: { place: "kesarapalle", by: "IM3847", v: "4.0", file: "Kesarapalle_Gram_Panchayat_Office.jpg" },
  bhatlamaguturu: { place: "bhatlamaguturu", by: "Pavan santhosh.s", v: "3.0", file: "Road_to_Bhatlamaguturu_village,_West_Godavari_district,_Andhra_pradesh.jpg" },
  "palle-velugu": { place: "tirupati", by: "Saiphani02", v: "4.0", file: "Srikalahasti_Palle_Velugu_bus_at_Tirupati_bus_station_08.jpg" },
  huts: { place: "huts", by: "Saiphani02", v: "4.0", file: "Group_of_huts_in_a_tribal_village.jpg" },
  kunavaram: { place: "kunavaram", by: "Mahesh Pitani", v: "4.0", file: "Paddy_Fields_near_Kunavaram.jpg" },
  chagallu: { place: "chagallu", by: "Adityamadhav83", v: "3.0", file: "Scenic_view_at_Chagallu_in_West_Godavari_district.jpg" },
  chinamallam: { place: "chinamallam", by: "విశ్వనాధ్.బి.కె.", v: "4.0", file: "A.P_Village_Chinamallam-1.jpg" },
  yalamanchili: { place: "yalamanchili", by: "B.K.Viswanadh", v: "4.0", file: "A.P.Village_Yalamanchili.jpg" },
  "eluru-field": { place: "eluru", by: "iMahesh", v: "4.0", file: "Paddy_Fields_near_Eluru.jpg" },
} satisfies Record<string, Credit>;

export type PhotoName = keyof typeof PHOTOS;
