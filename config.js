/* ============================================================
   SETTINGS  -  edit this file only (no coding needed)
   ============================================================ */
window.DONOR_CONFIG = {
  // 1) Paste your Google Maps JavaScript API key between the quotes.
  //    Leave it empty "" to use the free OpenStreetMap map instead.
  //    (Every popup still has "Open in Google Maps" buttons that need no key.)
  googleMapsApiKey: "",

  // Water pipe lines on the map: true = show, false = hide (the pipe data stays in the Google Sheet).
  showPipes: true,

  // Google Sheet (optional, used first when filled in).
  // Paste the normal share link of your Google Sheet (Share -> "Anyone with the link" -> Viewer).
  // The sheet tab must be named "Villages" and use the same columns as data/villages.xlsx.
  // Edits in the sheet show on the website automatically - no re-upload needed.
  googleSheetUrl: "https://docs.google.com/spreadsheets/d/1Y0Rzfr72kOTWPn4E-81UJbQllYvv_VSP0zgyERMlQ-8/edit?usp=sharing",
  googleSheetTab: "Villages",
  // The public page re-checks for new data every N seconds (and when the tab is reopened)
  refreshSeconds: 60,

  // Admin page (admin.html) online saving. Paste the Web app URL from apps-script/Code.gs.
  // Leave empty "" for file mode (admin downloads an updated villages.xlsx).
  adminApiUrl: "https://script.google.com/macros/s/AKfycbyC289MYhgrtF-vNIqJyPyrziE_HKANXP-NGBu6HsDcUk42ZhFoPqYSdSfqIo7yUppi/exec",

  // Excel file with your villages (edit data/villages.xlsx, then upload it again).
  // If it cannot be read, the site falls back to data/villages.js
  excelFile: "villages.xlsx",

  // 2) Map starting view (Phongsaly Province, northern Laos)
  center: [21.68, 102.10],
  zoom: 9,

  // 3) Organisation name shown in the footer of the details card
  organization: { lo: "ໂຄງການນ້ຳສະອາດ ຊົນນະບົດ", en: "Rural Clean Water Project" },

  // 4) Contact (leave "" to hide)
  contactEmail: ""
};
