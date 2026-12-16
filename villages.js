/* ============================================================
   VILLAGE DATA  -  edit this file to add / change villages.
   Each village is one block { ... }. Copy a block to add a new one.

   status:  "completed" | "ongoing" | "planned"
   lat/lng: from Google Maps (right-click a place -> click the numbers to copy)

   !! The villages below are SAMPLE DATA so you can see how the site works.
   !! Replace them with real data, then set  sample: false  to hide the banner.
   ============================================================ */
window.DONOR_DATA = {
  sample: true,
  updated: "2026-12-16",

  districts: [
    { id: "phongsaly", lo: "ຜົ້ງສາລີ", en: "Phongsaly" },
    { id: "khoua",     lo: "ຂວາ",       en: "Khoua" },
    { id: "samphanh",  lo: "ສຳພັນ",     en: "Samphanh" }
  ],

  villages: [
    { id: 1,  district: "phongsaly", lo: "ບ້ານຕົວຢ່າງ 1",  en: "Sample Village 1",  status: "completed", tanks: 2, households: 48, people: 262, year: 2024, lat: 21.690, lng: 102.105 },
    { id: 2,  district: "phongsaly", lo: "ບ້ານຕົວຢ່າງ 2",  en: "Sample Village 2",  status: "completed", tanks: 1, households: 31, people: 170, year: 2024, lat: 21.745, lng: 102.040 },
    { id: 3,  district: "phongsaly", lo: "ບ້ານຕົວຢ່າງ 3",  en: "Sample Village 3",  status: "ongoing",   tanks: 2, households: 55, people: 301, year: 2026, lat: 21.640, lng: 102.180 },
    { id: 4,  district: "phongsaly", lo: "ບ້ານຕົວຢ່າງ 4",  en: "Sample Village 4",  status: "planned",   tanks: 1, households: 27, people: 142, year: 2027, lat: 21.610, lng: 102.030 },
    { id: 5,  district: "phongsaly", lo: "ບ້ານຕົວຢ່າງ 5",  en: "Sample Village 5",  status: "completed", tanks: 3, households: 72, people: 395, year: 2025, lat: 21.780, lng: 102.160 },
    { id: 6,  district: "khoua",     lo: "ບ້ານຕົວຢ່າງ 6",  en: "Sample Village 6",  status: "completed", tanks: 2, households: 44, people: 240, year: 2025, lat: 21.090, lng: 102.200 },
    { id: 7,  district: "khoua",     lo: "ບ້ານຕົວຢ່າງ 7",  en: "Sample Village 7",  status: "ongoing",   tanks: 1, households: 36, people: 198, year: 2026, lat: 21.150, lng: 102.260 },
    { id: 8,  district: "khoua",     lo: "ບ້ານຕົວຢ່າງ 8",  en: "Sample Village 8",  status: "completed", tanks: 2, households: 59, people: 321, year: 2024, lat: 21.030, lng: 102.130 },
    { id: 9,  district: "khoua",     lo: "ບ້ານຕົວຢ່າງ 9",  en: "Sample Village 9",  status: "planned",   tanks: 2, households: 41, people: 225, year: 2027, lat: 21.200, lng: 102.150 },
    { id: 10, district: "samphanh",  lo: "ບ້ານຕົວຢ່າງ 10", en: "Sample Village 10", status: "completed", tanks: 1, households: 29, people: 158, year: 2023, lat: 21.420, lng: 102.230 },
    { id: 11, district: "samphanh",  lo: "ບ້ານຕົວຢ່າງ 11", en: "Sample Village 11", status: "ongoing",   tanks: 2, households: 63, people: 345, year: 2026, lat: 21.480, lng: 102.300 },
    { id: 12, district: "samphanh",  lo: "ບ້ານຕົວຢ່າງ 12", en: "Sample Village 12", status: "completed", tanks: 2, households: 50, people: 274, year: 2025, lat: 21.370, lng: 102.150 },
    { id: 13, district: "samphanh",  lo: "ບ້ານຕົວຢ່າງ 13", en: "Sample Village 13", status: "planned",   tanks: 1, households: 33, people: 181, year: 2027, lat: 21.520, lng: 102.200 }
  ]
};
