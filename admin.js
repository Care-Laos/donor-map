(function () {
  'use strict';
  var C = window.DONOR_CONFIG, $ = function (s) { return document.querySelector(s); };
  var COLS = ['village_lo', 'village_en', 'district_lo', 'district_en', 'status', 'tanks', 'households', 'people', 'year', 'lat', 'lng', 'photos', 'province_lo', 'province_en', 'pipes'];
  var STATUS_MAP = { completed: 'completed', complete: 'completed', 'ສຳເລັດແລ້ວ': 'completed', ongoing: 'ongoing', 'in progress': 'ongoing', 'ກຳລັງກໍ່ສ້າງ': 'ongoing', planned: 'planned', 'ແຜນງານ': 'planned' };
  var T = {
    lo: { adminTitle: 'ລະບົບຜູ້ດູແລ — ແຜນທີ່ໂຄງການ', viewSite: 'ເບິ່ງເວັບໄຊ', login: 'ເຂົ້າສູ່ລະບົບຜູ້ດູແລ', signIn: 'ເຂົ້າສູ່ລະບົບ', password: 'ລະຫັດຜ່ານ', search: 'ຄົ້ນຫາ…', add: 'ເພີ່ມບ້ານ', openExcel: 'ເປີດໄຟລ໌ Excel', exportExcel: 'ດາວໂຫຼດ Excel', save: 'ບັນທຶກ', village: 'ບ້ານ', district: 'ເມືອງ', statusL: 'ສະຖານະ', tanks: 'ຖັງນ້ຳ', people: 'ຜູ້ໄດ້ຮັບຜົນປະໂຫຍດ', coords: 'ພິກັດ', villageLo: 'ຊື່ບ້ານ (ລາວ)', villageEn: 'ຊື່ບ້ານ (English)', pickDistrict: 'ເລືອກເມືອງທີ່ມີແລ້ວ', districtLo: 'ເມືອງ (ລາວ)', districtEn: 'ເມືອງ (English)', year: 'ປີ', households: 'ຄົວເຮືອນ', pasteGm: 'ວາງພິກັດຈາກ Google Maps', pasteEx: 'ຕົວຢ່າງ: 21.6833, 102.1000', mapHint: 'ກົດໃສ່ແຜນທີ່ ຫຼື ລາກໝຸດ ເພື່ອກຳນົດຕຳແໜ່ງ', cancel: 'ຍົກເລີກ', saveRow: 'ຕົກລົງ', completed: 'ສຳເລັດແລ້ວ', ongoing: 'ກຳລັງກໍ່ສ້າງ', planned: 'ແຜນງານ', edit: 'ແກ້ໄຂ', del: 'ລຶບ', newV: 'ເພີ່ມບ້ານໃໝ່', editV: 'ແກ້ໄຂບ້ານ', confirmDel: 'ລຶບບ້ານນີ້ແທ້ບໍ?', badPw: 'ລະຫັດຜ່ານບໍ່ຖືກຕ້ອງ', needName: 'ກະລຸນາໃສ່ຊື່ບ້ານ', needCoord: 'ກະລຸນາໃສ່ພິກັດ (lat/lng) ໃຫ້ຖືກຕ້ອງ', saved: 'ບັນທຶກແລ້ວ ✓ ເວັບໄຊຈະອັບເດດອັດຕະໂນມັດ', saving: 'ກຳລັງບັນທຶກ…', failed: 'ບັນທຶກບໍ່ສຳເລັດ: ', unsaved: 'ມີການປ່ຽນແປງທີ່ຍັງບໍ່ໄດ້ບັນທຶກ', loaded: 'ໂຫຼດຂໍ້ມູນແລ້ວ: ', modeOnline: 'ໂໝດອອນລາຍ (Google Sheet)', modeFile: 'ໂໝດໄຟລ໌ Excel', noteFile: 'ໂໝດໄຟລ໌: ແກ້ໄຂຂໍ້ມູນ ແລ້ວກົດ "ບັນທຶກ" ເພື່ອດາວໂຫຼດ villages.xlsx ໃໝ່ ຈາກນັ້ນອັບໂຫຼດແທນ data/villages.xlsx ໃນເວັບໄຊ. ຖ້າເປີດຈາກຄອມພິວເຕີໂດຍກົງ ໃຫ້ກົດ "ເປີດໄຟລ໌ Excel" ເພື່ອເລືອກໄຟລ໌.', noteOnline: 'ໂໝດອອນລາຍ: ກົດ "ບັນທຶກ" ເພື່ອສົ່ງການປ່ຽນແປງໄປ Google Sheet ເວັບໄຊຈະອັບເດດເອງ.', manageD: 'ຈັດການເມືອງ', addD: 'ເພີ່ມເມືອງ', distHint: 'ປ່ຽນຊື່ເມືອງຈະອັບເດດທຸກບ້ານໃນເມືອງນັ້ນ. ລຶບໄດ້ສະເພາະເມືອງທີ່ບໍ່ມີບ້ານ.', usedN: 'ບ້ານ', photos: 'ຮູບພາບ', addPhotos: 'ເພີ່ມຮູບ', photoLinkPh: 'ຫຼື ວາງລິ້ງ Google Drive', addLink: 'ເພີ່ມ', uploadingN: 'ກຳລັງອັບໂຫຼດຮູບ… ເຫຼືອ ', photoNeedOnline: 'ການອັບໂຫຼດຮູບຕ້ອງໃຊ້ໂໝດອອນລາຍ — ຫຼື ວາງລິ້ງ Google Drive ແທນ', photoFail: 'ອັບໂຫຼດຮູບບໍ່ສຳເລັດ: ', waitUpload: 'ກະລຸນາລໍຖ້າການອັບໂຫຼດຮູບໃຫ້ແລ້ວກ່ອນ', badLink: 'ລິ້ງບໍ່ຖືກຕ້ອງ', noXlsx: 'ບໍ່ສາມາດໂຫຼດຕົວອ່ານ Excel ໄດ້ (ຕ້ອງການອິນເຕີເນັດ)', feedback: 'ຄຳຕິຊົມ', fbEmpty: 'ຍັງບໍ່ມີຄຳຕິຊົມ', fbNew: 'ໃໝ່', markRead: 'ໝາຍວ່າອ່ານແລ້ວ', fbAnon: '(ບໍ່ມີຊື່)', fbOnline: 'ຄຳຕິຊົມໃຊ້ໄດ້ໃນໂໝດອອນລາຍເທົ່ານັ້ນ', fbDelConfirm: 'ລຶບຄຳຕິຊົມນີ້ແທ້ບໍ?', fbAbout: 'ບ້ານ', siteName: 'ຊື່ລະບົບ', siteNameHint: 'ປ່ຽນຊື່ ແລະ ຄຳອະທິບາຍທີ່ສະແດງຢູ່ຫົວເວັບໄຊ. ຖ້າປ່ອຍວ່າງ ຈະໃຊ້ຊື່ເດີມ.', titleLo: 'ຊື່ລະບົບ (ລາວ)', titleEn: 'ຊື່ລະບົບ (English)', subtitleLo: 'ຄຳອະທິບາຍ (ລາວ)', subtitleEn: 'ຄຳອະທິບາຍ (English)', nameSaved: 'ບັນທຶກແລ້ວ ✓ ເວັບໄຊຈະປ່ຽນພາຍໃນ 1 ນາທີ', pickProvince: 'ເລືອກແຂວງທີ່ມີແລ້ວ', provinceLo: 'ແຂວງ (ລາວ)', provinceEn: 'ແຂວງ (English)', manageP: 'ຈັດການແຂວງ', addP: 'ເພີ່ມແຂວງ', provHint: 'ປ່ຽນຊື່ແຂວງຈະອັບເດດທຸກບ້ານໃນແຂວງນັ້ນ. ລຶບໄດ້ສະເພາະແຂວງທີ່ບໍ່ມີບ້ານ.', allProv: 'ທຸກແຂວງ', updates: 'ອັບເດດ', updHint: 'ລາຍການທີ່ແຈ້ງຜູ້ບໍລິຈາກອັດຕະໂນມັດເມື່ອກົດບັນທຶກ (ປ່ຽນສະຖານະ ຫຼື ເພີ່ມບ້ານໃໝ່). ຖ້າແຈ້ງຜິດ ກົດ "ລຶບ".', updEmpty: 'ຍັງບໍ່ມີການອັບເດດ', announced: 'ແຈ້ງຜູ້ບໍລິຈາກແລ້ວ', updDelConfirm: 'ລຶບການແຈ້ງນີ້ແທ້ບໍ? ຜູ້ບໍລິຈາກຈະບໍ່ເຫັນອີກ', uNew: 'ເພີ່ມບ້ານໃໝ່: ', uMany: 'ເພີ່ມບ້ານໃໝ່ (ຈຳນວນ): ', empty: 'ຍັງບໍ່ມີຂໍ້ມູນ', pipeTitle: 'ທໍ່ນ້ຳ (ເສັ້ນທາງຈາກແມ່ນ້ຳຫາຖັງ)', pipeEdit: 'ແກ້ໄຂເສັ້ນທາງທໍ່', pipeNone: 'ຍັງບໍ່ມີເສັ້ນທາງທໍ່', pipeN: 'ເສັ້ນ', pipeAdd: 'ເພີ່ມທໍ່ອີກເສັ້ນ', pipeUndo: 'ຍ້ອນຈຸດຄືນ', pipeClear: 'ລຶບເສັ້ນນີ້', satellite: 'ດາວທຽມ', pipeHint: 'ກົດໃສ່ແຜນທີ່ເພື່ອເພີ່ມຈຸດຕາມເສັ້ນທໍ່ (ຈາກແມ່ນ້ຳ ຫາ ຖັງ). ລາກຈຸດເພື່ອຍ້າຍ, ກົດຈຸດເພື່ອລຶບ. ສີ່ຫຼ່ຽມ = ບ້ານ/ຖັງ. ປາກກາ: ກົດປຸ່ມ ແລ້ວລາກເມົ້າ/ນິ້ວຕາມຖະໜົນເພື່ອແຕ້ມເປັນເສັ້ນ (ກົດປຸ່ມອີກຄັ້ງເພື່ອກັບໄປກົດເທື່ອລະຈຸດ).', pipeName: 'ທໍ່', kmzBtn: 'ນຳເຂົ້າຈາກ Google Earth', kmzTitle: 'ນຳເຂົ້າເສັ້ນທໍ່ຈາກ Google Earth (KMZ/KML)', kmzHint: 'ແຕ່ລະໂຟນເດີ = ໜຶ່ງບ້ານ. ເສັ້ນຫຼັກ (mainline) ຈະຖືກຕໍ່ເປັນເສັ້ນດຽວ, ເສັ້ນແຈກຢາຍ (distribution) ເປັນເສັ້ນແຍກ, ໝຸດ "tank" ເປັນຖັງນ້ຳ. ກວດເບິ່ງແລ້ວກົດນຳເຂົ້າ — ຍັງຕ້ອງກົດ "ບັນທຶກ" ອີກຄັ້ງ.', kmzMatch: 'ກົງກັບບ້ານທີ່ມີແລ້ວ', kmzNew: 'ບ້ານໃໝ່ (ຈະຖືກເພີ່ມ)', kmzNoTank: 'ບໍ່ພົບໝຸດຖັງ', kmzParts: 'ສ່ວນທີ່ຕໍ່ບໍ່ຕິດ', kmzPipes: 'ເສັ້ນທໍ່', kmzNone: 'ບໍ່ພົບເສັ້ນທໍ່ໃນໄຟລ໌ນີ້', kmzBad: 'ອ່ານໄຟລ໌ KMZ/KML ບໍ່ໄດ້', kmzDistLbl: 'ກຳນົດແຂວງ/ເມືອງ ໃຫ້ບ້ານໃໝ່ທັງໝົດ', kmzProvL: 'ແຂວງ', kmzNewOpt: '＋ ເພີ່ມແຂວງ/ເມືອງໃໝ່…', kmzApply: 'ໃຊ້ກັບບ້ານໃໝ່ທັງໝົດ', kmzReplace: 'ແທນທີ່ເສັ້ນທໍ່ເກົ່າຂອງບ້ານ', kmzAdd: 'ເພີ່ມເຂົ້າກັບເສັ້ນທໍ່ເກົ່າ', kmzGo: 'ນຳເຂົ້າ', kmzNeedDist: 'ກະລຸນາເລືອກແຂວງ ແລະ ເມືອງ ສຳລັບບ້ານໃໝ່ແຕ່ລະບ້ານ', kmzDone: 'ນຳເຂົ້າແລ້ວ (ບ້ານ): ', pipeFull: '⛶ ເຕັມຈໍ', pipeFullExit: '✕ ອອກຈາກເຕັມຈໍ', pipeZv: 'ຊູມໄປບ້ານ', pipeZp: 'ຊູມໄປເສັ້ນທໍ່', pipeTank: '📍 ປັກໝຸດຖັງນ້ຳ (ເພີ່ມໄດ້ຫຼາຍຖັງ)', pipeTankDel: 'ລຶບໝຸດຖັງ', tankLbl: 'ຖັງນ້ຳ', pipeSrc: '💧 ປັກໝຸດແຫຼ່ງນ້ຳ', pipeSrcDel: 'ລຶບໝຸດແຫຼ່ງນ້ຳ', pipePen: '✎ ປາກກາ (ແຕ້ມຕາມຖະໜົນ)', pipeSwBtn: 'ເປີດ/ປິດ ທໍ່ນ້ຳ', pipeSwTitle: 'ສະແດງທໍ່ນ້ຳໃຫ້ຜູ້ບໍລິຈາກເຫັນ', pipeSwHint: 'ປິດ = ຜູ້ບໍລິຈາກຈະບໍ່ເຫັນເສັ້ນທໍ່, ໄລຍະທາງ ແລະ ປຸ່ມທີ່ກ່ຽວຂ້ອງ. ຂໍ້ມູນທໍ່ທີ່ໝາຍໄວ້ຍັງຢູ່ຄືເກົ່າ ແລະ ເປີດໃໝ່ໄດ້ທຸກເວລາ. ເວັບໄຊຈະປ່ຽນພາຍໃນ 1 ນາທີ.', pipeSwOn: 'ເປີດ — ຜູ້ບໍລິຈາກເຫັນທໍ່ນ້ຳ', pipeSwOff: 'ປິດ — ຜູ້ບໍລິຈາກບໍ່ເຫັນທໍ່ນ້ຳ', pipeSwSaved: 'ບັນທຶກແລ້ວ ✓ ເວັບໄຊຈະປ່ຽນພາຍໃນ 1 ນາທີ', pipeW: 'ຄວາມໜາເສັ້ນ', pipeThin: 'ບາງ', pipeMed: 'ກາງ', pipeThick: 'ໜາ', km: 'ກມ.', pipeTooBig: 'ຂໍ້ມູນທໍ່ຍາວເກີນໄປ ກະລຸນາຫຼຸດຈຸດ', pipeDelConfirm: 'ລຶບທໍ່ເສັ້ນນີ້ແທ້ບໍ?' },
    en: { adminTitle: 'Admin — Project Map', viewSite: 'View site', login: 'Admin sign in', signIn: 'Sign in', password: 'Password', search: 'Search…', add: 'Add village', openExcel: 'Open Excel file', exportExcel: 'Download Excel', save: 'Save', village: 'Village', district: 'District', statusL: 'Status', tanks: 'Water tanks', people: 'People served', coords: 'Coordinates', villageLo: 'Village name (Lao)', villageEn: 'Village name (English)', pickDistrict: 'Choose an existing district', districtLo: 'District (Lao)', districtEn: 'District (English)', year: 'Year', households: 'Households', pasteGm: 'Paste coordinates from Google Maps', pasteEx: 'e.g. 21.6833, 102.1000', mapHint: 'Click the map or drag the pin to set the location', cancel: 'Cancel', saveRow: 'OK', completed: 'Completed', ongoing: 'In progress', planned: 'Planned', edit: 'Edit', del: 'Delete', newV: 'Add new village', editV: 'Edit village', confirmDel: 'Delete this village?', badPw: 'Wrong password', needName: 'Please enter a village name', needCoord: 'Please enter valid coordinates (lat/lng)', saved: 'Saved ✓ The website updates automatically', saving: 'Saving…', failed: 'Save failed: ', unsaved: 'You have unsaved changes', loaded: 'Loaded villages: ', modeOnline: 'Online mode (Google Sheet)', modeFile: 'Excel file mode', noteFile: 'File mode: edit the data, press "Save" to download a new villages.xlsx, then upload it to replace data/villages.xlsx on your website. If you opened this page straight from your computer, press "Open Excel file" to choose the file.', noteOnline: 'Online mode: press "Save" to send your changes to the Google Sheet. The website updates by itself.', manageD: 'Manage districts', addD: 'Add district', distHint: 'Renaming a district updates all its villages. Only districts with no villages can be deleted.', usedN: 'villages', photos: 'Photos', addPhotos: 'Add photos', photoLinkPh: 'or paste a Google Drive link', addLink: 'Add', uploadingN: 'Uploading photos… remaining ', photoNeedOnline: 'Photo upload needs online mode — or paste a Google Drive link instead', photoFail: 'Photo upload failed: ', waitUpload: 'Please wait for the photo upload to finish', badLink: 'Invalid link', noXlsx: 'Could not load the Excel reader (internet needed)', feedback: 'Feedback', fbEmpty: 'No feedback yet', fbNew: 'New', markRead: 'Mark as read', fbAnon: '(no name)', fbOnline: 'Feedback is available in online mode only', fbDelConfirm: 'Delete this feedback?', fbAbout: 'Village', siteName: 'Site name', siteNameHint: 'Change the title and subtitle shown at the top of the website. Leave a box empty to use the original text.', titleLo: 'Title (Lao)', titleEn: 'Title (English)', subtitleLo: 'Subtitle (Lao)', subtitleEn: 'Subtitle (English)', nameSaved: 'Saved ✓ The website updates within a minute', pickProvince: 'Choose an existing province', provinceLo: 'Province (Lao)', provinceEn: 'Province (English)', manageP: 'Manage provinces', addP: 'Add province', provHint: 'Renaming a province updates all its villages. Only provinces with no villages can be deleted.', allProv: 'All provinces', updates: 'Updates', updHint: 'These are announced to donors automatically when you press Save (status changes and new villages). If one is wrong, press Delete.', updEmpty: 'No updates yet', announced: 'Donors notified:', updDelConfirm: 'Delete this announcement? Donors will no longer see it.', uNew: 'New village added: ', uMany: 'New villages added: ', empty: 'No villages yet', pipeTitle: 'Water pipe (route from river to tank)', pipeEdit: 'Edit pipe route', pipeNone: 'No pipe route yet', pipeN: 'pipe(s)', pipeAdd: 'Add another pipe', pipeUndo: 'Undo last point', pipeClear: 'Clear this line', satellite: 'Satellite', pipeHint: 'Click the map to add points along the pipe (from the river to the tank). Drag a point to move it, click a point to remove it. The square is the village / tank. Pen: press it, then drag your mouse or finger along the road to draw a line (press again to go back to clicking points).', pipeName: 'Pipe', kmzBtn: 'Import from Google Earth', kmzTitle: 'Import pipes from Google Earth (KMZ/KML)', kmzHint: 'Each folder = one village. Mainline pieces are joined into one pipe, distribution lines stay separate, and a pin named "tank" becomes the tank pin. Check the list, then press Import — you still need to press Save afterwards.', kmzMatch: 'Matches existing village', kmzNew: 'New village (will be added)', kmzNoTank: 'no tank pin found', kmzParts: 'separate parts', kmzPipes: 'Pipes', kmzNone: 'No pipe lines found in this file', kmzBad: 'Could not read this KMZ/KML file', kmzDistLbl: 'Set province / district for all new villages', kmzProvL: 'Province', kmzNewOpt: '＋ New (type a name)…', kmzApply: 'Apply to all new villages', kmzReplace: 'Replace the village\'s old pipes', kmzAdd: 'Add to the old pipes', kmzGo: 'Import', kmzNeedDist: 'Please choose a province and district for every new village', kmzDone: 'Imported villages: ', pipeFull: '⛶ Full screen', pipeFullExit: '✕ Exit full screen', pipeZv: 'Zoom to village', pipeZp: 'Zoom to pipe', pipeTank: '📍 Pin a tank (can add several)', pipeTankDel: 'Remove tank pin', tankLbl: 'Water tank', pipeSrc: '💧 Pin water source', pipeSrcDel: 'Remove source pin', pipePen: '✎ Pen (draw along the road)', pipeSwBtn: 'Pipes on/off', pipeSwTitle: 'Show water pipes to donors', pipeSwHint: 'Off = donors will not see the pipe lines, distances or related buttons. Your marked pipe data stays safe and you can turn it back on any time. The website changes within a minute.', pipeSwOn: 'ON — donors can see pipes', pipeSwOff: 'OFF — donors cannot see pipes', pipeSwSaved: 'Saved ✓ The website changes within a minute', pipeW: 'Line thickness', pipeThin: 'Thin', pipeMed: 'Medium', pipeThick: 'Thick', km: 'km', pipeTooBig: 'Pipe data is too long, please use fewer points', pipeDelConfirm: 'Delete this pipe?' }
  };
  var curPhotos = [], uploading = 0, localThumbs = {};
  var PIPE_COLORS = ['#d93025', '#1a73e8', '#f29900', '#188038', '#9334e6', '#202124'];
  var curPipes = [], curPipesRaw = '', pw = [], pAct = 0, pmap2 = null, pLayer = null, pStreet = null, pSat = null, pSatOn = false;
  function pipesOn() { return C.showPipes !== false; }
  function hav(a, b) {
    var R = 6371, rad = Math.PI / 180, dLa = (b[0] - a[0]) * rad, dLo = (b[1] - a[1]) * rad;
    var x = Math.sin(dLa / 2) * Math.sin(dLa / 2) + Math.cos(a[0] * rad) * Math.cos(b[0] * rad) * Math.sin(dLo / 2) * Math.sin(dLo / 2);
    return 2 * R * Math.asin(Math.sqrt(x));
  }
  function pipeKm(pts) { var k = 0; for (var i = 1; i < pts.length; i++) k += hav(pts[i - 1], pts[i]); return k; }
  function tkParse(x) {
    var o = [], l = Array.isArray(x && x.tk) ? x.tk : [];
    function ok(q) { return Array.isArray(q) && isFinite(q[0]) && isFinite(q[1]) && Math.abs(q[0]) <= 90 && Math.abs(q[1]) <= 180; }
    l.slice(0, 10).forEach(function (k) { if (k && ok(k.p)) o.push({ p: [+k.p[0], +k.p[1]], n: String(k.n || '').slice(0, 60) }); });
    if (!o.length && x && ok(x.t)) o.push({ p: [+x.t[0], +x.t[1]], n: '' });
    return o;
  }
  function tkOut(p) { return p.tk && p.tk.length ? p.tk.map(function (k) { return { p: [+k.p[0].toFixed(5), +k.p[1].toFixed(5)], n: k.n || undefined }; }) : undefined; }
  function parsePipes(str) {
    if (!str) return [];
    try {
      var a = JSON.parse(String(str)); if (!Array.isArray(a)) return null;
      return a.map(function (x) {
        var pts = (x && x.p || []).filter(function (q) { return Array.isArray(q) && isFinite(q[0]) && isFinite(q[1]); }).map(function (q) { return [+q[0], +q[1]]; });
        return { n: String(x && x.n || '').slice(0, 60), c: /^#[0-9a-f]{6}$/i.test(x && x.c || '') ? x.c : PIPE_COLORS[0], p: pts, w: [2, 3, 5].indexOf(+(x && x.w)) >= 0 ? +x.w : 3, tk: tkParse(x), s: (x && Array.isArray(x.s) && isFinite(x.s[0]) && isFinite(x.s[1]) && Math.abs(x.s[0]) <= 90 && Math.abs(x.s[1]) <= 180) ? [+x.s[0], +x.s[1]] : null };
      });
    } catch (e) { return null; }
  }
  var DEF_PROV = { lo: 'ຜົ້ງສາລີ', en: 'Phongsaly' }, extraProv = [], distList = [];
  var lang = 'lo', extra = [], rows = [], dirty = false, password = '', online = !!C.adminApiUrl, editIdx = -1, pm = null, pmark = null;
  try { lang = localStorage.getItem('donormap-lang') || 'lo'; } catch (e) {}
  function t(k) { return (T[lang] && T[lang][k]) || k; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function say(msg, cls) { var s = $('#status'); s.textContent = msg; s.className = 'status ' + (cls || ''); }

  function applyLang() {
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-t]').forEach(function (n) { n.textContent = t(n.dataset.t); });
    document.querySelectorAll('[data-ph]').forEach(function (n) { n.placeholder = t(n.dataset.ph); });
    document.querySelectorAll('.lang button').forEach(function (b) { b.classList.toggle('on', b.dataset.lang === lang); });
    document.querySelectorAll('#form select[name=status] option').forEach(function (o) { o.textContent = t(o.value); });
    $('#modeTag').textContent = online ? t('modeOnline') : t('modeFile');
    $('#modeNote').textContent = online ? t('noteOnline') : t('noteFile');
    renderDistPick(); render();
  }

  /* ---------- data helpers ---------- */
  function normRow(r0) {
    var r = {}; Object.keys(r0).forEach(function (k) { r[String(k).trim().toLowerCase()] = r0[k]; });
    var o = {}; COLS.forEach(function (c) { o[c] = r[c] === undefined ? '' : r[c]; });
    o.status = STATUS_MAP[String(o.status).trim().toLowerCase()] || 'planned';
    if (!String(o.province_lo).trim() && !String(o.province_en).trim()) { o.province_lo = DEF_PROV.lo; o.province_en = DEF_PROV.en; }
    return o;
  }
  function fromSample() {
    var D = window.DONOR_DATA; if (!D) return [];
    return D.villages.map(function (v) {
      var d = D.districts.filter(function (x) { return x.id === v.district; })[0] || {};
      return { village_lo: v.lo, village_en: v.en, district_lo: d.lo, district_en: d.en, status: v.status, tanks: v.tanks, households: v.households, people: v.people, year: v.year, lat: v.lat, lng: v.lng, province_lo: DEF_PROV.lo, province_en: DEF_PROV.en };
    });
  }
  function fromWorkbook(buf) {
    var wb = XLSX.read(buf, { type: 'array' });
    var ws = wb.Sheets.Villages || wb.Sheets[wb.SheetNames[0]];
    var dws = wb.Sheets.Districts, pws = wb.Sheets.Provinces;
    extraProv = pws ? XLSX.utils.sheet_to_json(pws, { defval: '' }).map(function (d) { return { lo: String(d.province_lo || ''), en: String(d.province_en || '') }; }) : [];
    extra = dws ? XLSX.utils.sheet_to_json(dws, { defval: '' }).map(function (d) { return { lo: String(d.district_lo || ''), en: String(d.district_en || '') }; }) : [];
    return XLSX.utils.sheet_to_json(ws, { defval: '' }).map(normRow).filter(function (r) { return r.village_lo || r.village_en; });
  }
  function provinces() {
    var seen = {}, out = [];
    function add(lo, en) { var k = lo + '|' + en; if (!seen[k] && (lo || en)) { seen[k] = 1; out.push({ lo: lo, en: en }); } }
    rows.forEach(function (r) { add(r.province_lo, r.province_en); });
    extraProv.forEach(function (d) { add(d.lo, d.en); });
    return out;
  }
  function provOf(r) { return lang === 'lo' ? (r.province_lo || r.province_en) : (r.province_en || r.province_lo); }
  function districtsFor(pl, pe) {   // districts used in that province + the extra (not yet used) ones
    var seen = {}, out = [];
    function add(lo, en) { var k = lo + '|' + en; if (!seen[k] && (lo || en)) { seen[k] = 1; out.push({ lo: lo, en: en }); } }
    rows.forEach(function (r) { if (!pl && !pe || (r.province_lo === pl && r.province_en === pe)) add(r.district_lo, r.district_en); });
    extra.forEach(function (d) { add(d.lo, d.en); });
    return out;
  }
  function districts() {
    var seen = {}, out = [];
    function add(lo, en) { var k = lo + '|' + en; if (!seen[k] && (lo || en)) { seen[k] = 1; out.push({ lo: lo, en: en }); } }
    rows.forEach(function (r) { add(r.district_lo, r.district_en); });
    extra.forEach(function (d) { add(d.lo, d.en); });
    return out;
  }

  /* ---------- online API (Google Apps Script) ---------- */
  function api(action, payload) {
    var body = JSON.stringify(Object.assign({ action: action, password: password }, payload || {}));
    return fetch(C.adminApiUrl, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: body, redirect: 'follow' })
      .then(function (r) { return r.json(); })
      .then(function (j) { if (!j.ok) throw new Error(j.error || 'error'); return j; });
  }

  /* ---------- table ---------- */
  function nameOf(r) { return lang === 'lo' ? (r.village_lo || r.village_en) : (r.village_en || r.village_lo); }
  function distOf(r) { return lang === 'lo' ? (r.district_lo || r.district_en) : (r.district_en || r.district_lo); }
  function renderProvFilter() {
    var ps = provinces(), sel = $('#provFilter'), cur = sel.value;
    sel.hidden = ps.length < 2;
    sel.innerHTML = '<option value="">' + esc(t('allProv')) + '</option>' + ps.map(function (p) { return '<option value="' + esc(p.lo + '|' + p.en) + '">' + esc(lang === 'lo' ? (p.lo || p.en) : (p.en || p.lo)) + '</option>'; }).join('');
    sel.value = cur; if (sel.value !== cur) sel.value = '';
  }
  function render() {
    renderProvFilter();
    var q = $('#search').value.trim().toLowerCase(), html = '', pf = $('#provFilter').value, multi = provinces().length > 1;
    rows.forEach(function (r, i) {
      var hay = (r.village_lo + ' ' + r.village_en + ' ' + r.district_lo + ' ' + r.district_en + ' ' + r.province_lo + ' ' + r.province_en).toLowerCase();
      if (q && hay.indexOf(q) < 0) return;
      if (pf && (r.province_lo + '|' + r.province_en) !== pf) return;
      html += '<tr><td class="n">' + (i + 1) + '</td><td><b>' + esc(nameOf(r)) + '</b></td><td>' + (multi ? '<span class="prv">' + esc(provOf(r)) + '</span> · ' : '') + esc(distOf(r)) + '</td>' +
        '<td><span class="sbadge ' + r.status + '">' + t(r.status) + '</span></td><td>' + esc(r.tanks) + '</td><td>' + esc(r.people) + '</td>' +
        '<td>' + (r.lat !== '' ? Number(r.lat).toFixed(4) + ', ' + Number(r.lng).toFixed(4) : '') + '</td>' +
        '<td class="act"><button class="mini" data-e="' + i + '">' + t('edit') + '</button><button class="mini del" data-d="' + i + '">' + t('del') + '</button></td></tr>';
    });
    $('#rows').innerHTML = html || '<tr><td colspan="8" style="text-align:center;color:#5b707a;padding:26px">' + t('empty') + '</td></tr>';
    $('#saveBtn').classList.toggle('dirty', dirty);
  }
  function markDirty() { dirty = true; say(t('unsaved')); render(); }

  /* ---------- form ---------- */
  function renderProvPick() {
    var ps = provinces();
    $('#provPick').innerHTML = '<option value="">—</option>' + ps.map(function (d, i) { return '<option value="' + i + '">' + esc(d.lo) + ' / ' + esc(d.en) + '</option>'; }).join('');
  }
  function renderDistPick() {
    renderProvPick();
    var f = $('#form'), ds = districtsFor((f.province_lo.value || '').trim(), (f.province_en.value || '').trim());
    distList = ds;
    $('#distPick').innerHTML = '<option value="">—</option>' + ds.map(function (d, i) { return '<option value="' + i + '">' + esc(d.lo) + ' / ' + esc(d.en) + '</option>'; }).join('');
  }
  function setLatLng(lat, lng, move) {
    var f = $('#form'); f.lat.value = (+lat).toFixed(6); f.lng.value = (+lng).toFixed(6);
    if (pm && pmark) { pmark.setLatLng([lat, lng]); if (move) pm.setView([lat, lng], Math.max(pm.getZoom(), 12)); }
  }
  function openForm(i) {
    editIdx = i; var f = $('#form'), pf0 = $('#provFilter').value.split('|'), dp = provinces()[0] || DEF_PROV;
    var r = i >= 0 ? rows[i] : { status: 'planned', year: new Date().getFullYear(), province_lo: $('#provFilter').value ? pf0[0] : dp.lo, province_en: $('#provFilter').value ? pf0[1] : dp.en };
    $('#dlgTitle').textContent = i >= 0 ? t('editV') : t('newV');
    COLS.forEach(function (c) { if (f.elements[c]) f.elements[c].value = r[c] === undefined ? '' : r[c]; });
    curPhotos = r.photos ? String(r.photos).split(',').map(function (x) { return x.trim(); }).filter(Boolean) : [];
    var pp = parsePipes(r.pipes); curPipes = pp || []; curPipesRaw = pp ? '' : String(r.pipes || '');
    $('#pipeBox').hidden = !pipesOn(); pipeSummary();
    renderThumbs(); $('#photoMsg').textContent = ''; $('#photoLink').value = '';
    $('#paste').value = ''; $('#formErr').textContent = ''; renderDistPick();
    $('#dlg').showModal();
    var lat = parseFloat(r.lat), lng = parseFloat(r.lng), has = !isNaN(lat) && !isNaN(lng);
    if (typeof L !== 'undefined') {
      setTimeout(function () {
        if (!pm) {
          pm = L.map('pickmap').setView(C.center, 9);
          L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; OpenStreetMap' }).addTo(pm);
          pmark = L.marker(C.center, { draggable: true }).addTo(pm);
          pm.on('click', function (e) { setLatLng(e.latlng.lat, e.latlng.lng); });
          pmark.on('dragend', function () { var p = pmark.getLatLng(); setLatLng(p.lat, p.lng); });
        }
        pm.invalidateSize();
        var pos = has ? [lat, lng] : C.center; pmark.setLatLng(pos); pm.setView(pos, has ? 13 : 9);
      }, 60);
    } else { $('#pickmap').style.display = 'none'; }
  }
  function submitForm() {
    var f = $('#form'), o = {}; COLS.forEach(function (c) { var el = f.elements[c]; o[c] = el ? el.value.trim() : ''; });
    if (uploading > 0) { $('#formErr').textContent = t('waitUpload'); return false; }
    o.photos = curPhotos.join(',');
    o.pipes = curPipes.length ? JSON.stringify(curPipes.map(function (p) { return { n: p.n, c: p.c, p: p.p, w: p.w || 3, t: p.tk && p.tk[0] ? p.tk[0].p : undefined, tk: tkOut(p), s: p.s || undefined }; })) : curPipesRaw;
    if (o.pipes.length > 45000) { $('#formErr').textContent = t('pipeTooBig'); return false; }
    if (!o.province_lo && !o.province_en) { var dp0 = provinces()[0] || DEF_PROV; o.province_lo = dp0.lo; o.province_en = dp0.en; }
    if (!o.village_lo && !o.village_en) { $('#formErr').textContent = t('needName'); return false; }
    var lat = parseFloat(o.lat), lng = parseFloat(o.lng);
    if (isNaN(lat) || isNaN(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) { $('#formErr').textContent = t('needCoord'); return false; }
    o.lat = lat; o.lng = lng;
    ['tanks', 'households', 'people'].forEach(function (k) { o[k] = o[k] === '' ? 0 : Number(o[k]) || 0; });
    if (editIdx >= 0) rows[editIdx] = o; else rows.push(o);
    markDirty(); return true;
  }



  /* ---------- water pipes ---------- */
  function pipeSummary() {
    var n = curPipes.length, tot = curPipes.reduce(function (a, p) { return a + pipeKm(p.p); }, 0);
    $('#pipeSum').textContent = n ? n + ' ' + t('pipeN') + ' · ' + tot.toFixed(2) + ' ' + t('km') : t('pipeNone');
  }
  function newPipe(i) { return { n: t('pipeName') + ' ' + (i + 1), c: PIPE_COLORS[i % PIPE_COLORS.length], p: [], w: 3 }; }
  function renderPipeList() {
    $('#pipeList').innerHTML = pw.map(function (p, i) {
      return '<div class="prow' + (i === pAct ? ' on' : '') + '" data-i="' + i + '"><input class="pn" value="' + esc(p.n) + '" maxlength="60" aria-label="name">' +
        '<span class="sw">' + PIPE_COLORS.map(function (c) { return '<button type="button" class="swb' + (c === p.c.toLowerCase() ? ' on' : '') + '" data-c="' + c + '" style="background:' + c + '" aria-label="' + c + '"></button>'; }).join('') +
        '<input type="color" class="cpk" value="' + p.c + '" aria-label="color"></span>' +
        '<select class="pwid" aria-label="' + t('pipeW') + '">' + [[2, 'pipeThin'], [3, 'pipeMed'], [5, 'pipeThick']].map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === (p.w || 3) ? ' selected' : '') + '>' + t(o[1]) + '</option>'; }).join('') + '</select>' +
        '<b class="km">' + pipeKm(p.p).toFixed(2) + ' ' + t('km') + '</b><button type="button" class="mini del" data-x="' + i + '">' + t('del') + '</button></div>';
    }).join('');
  }
  function drawPipe() {
    if (!pmap2) return;
    pLayer.clearLayers();
    var f = $('#form'), vl = parseFloat(f.lat.value), vg = parseFloat(f.lng.value);
    if (!isNaN(vl) && !isNaN(vg)) L.marker([vl, vg], { icon: L.divIcon({ className: '', html: '<div class="pdot tank" style="background:#0f7d8f"></div>', iconSize: [14, 14], iconAnchor: [7, 7] }), interactive: false }).addTo(pLayer);
    pw.forEach(function (p, i) {
      var act = i === pAct;
      (p.tk || []).forEach(function (k, ki) {
        var tm = L.marker(k.p, { draggable: true, zIndexOffset: 500, icon: L.divIcon({ className: '', html: '<div class="tankpin' + (act ? ' act' : '') + '" style="border-color:' + p.c + '"><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M12 3c3 4 6 7 6 10a6 6 0 0 1-12 0c0-3 3-6 6-10z" fill="#0f7d8f"/></svg></div>', iconSize: [30, 30], iconAnchor: [15, 15] }) }).addTo(pLayer);
        tm.bindTooltip(esc(k.n || (t('tankLbl') + ((p.tk.length > 1) ? ' ' + (ki + 1) : ''))), { direction: 'top', offset: [0, -14] });
        tm.on('dragend', function () { var ll = tm.getLatLng(); k.p = [+ll.lat.toFixed(5), +ll.lng.toFixed(5)]; });
        tm.on('click', function () { if (tankOn || srcOn || penOn) return; p.tk.splice(ki, 1); drawPipe(); });
      });
      if (p.s) {
        var sm = L.marker(p.s, { draggable: true, zIndexOffset: 500, icon: L.divIcon({ className: '', html: '<div class="tankpin srcpin' + (act ? ' act' : '') + '" style="border-color:' + p.c + '"><svg viewBox="0 0 24 24" width="16" height="16"><path d="M3 9c3-3 6 3 9 0s6 3 9 0M3 14c3-3 6 3 9 0s6 3 9 0M3 19c3-3 6 3 9 0s6 3 9 0" fill="none" stroke="#1a73e8" stroke-width="2.2" stroke-linecap="round"/></svg></div>', iconSize: [30, 30], iconAnchor: [15, 15] }) }).addTo(pLayer);
        sm.on('dragend', function () { var ll = sm.getLatLng(); p.s = [+ll.lat.toFixed(5), +ll.lng.toFixed(5)]; });
      }
      if (p.p.length > 1) L.polyline(p.p, { color: p.c, weight: (p.w || 3) + (act ? 1 : 0), opacity: act ? 1 : 0.6, interactive: false }).addTo(pLayer);
      if (!act) return;
      p.p.forEach(function (q, k) {
        var m = L.marker(q, { draggable: true, icon: L.divIcon({ className: '', html: '<div class="pdot" style="background:' + p.c + '"></div>', iconSize: [14, 14], iconAnchor: [7, 7] }) }).addTo(pLayer);
        m.on('dragend', function () { var ll = m.getLatLng(); p._u = null; p.p[k] = [+ll.lat.toFixed(5), +ll.lng.toFixed(5)]; drawPipe(); renderPipeList(); });
        m.on('click', function () { p._u = null; p.p.splice(k, 1); drawPipe(); renderPipeList(); });
      });
    });
  }
  /* ---------- pen: draw freehand along a road, the line is simplified into a few points ---------- */
  var penOn = false, penEnd = 0, penPts = null, penLine = null, tankOn = false, srcOn = false, penMode = 'append';
  function tankSet(on) {
    tankOn = !!on; $('#pipeTank').setAttribute('aria-pressed', tankOn); $('#pipemap').classList.toggle('tankon', tankOn);
    if (tankOn) { penSet(false); srcSet(false); }
  }
  function srcSet(on) {
    srcOn = !!on; $('#pipeSrc').setAttribute('aria-pressed', srcOn); $('#pipemap').classList.toggle('tankon', srcOn || tankOn);
    if (srcOn) { penSet(false); tankSet(false); $('#pipemap').classList.add('tankon'); }
  }
  $('#pipeTank').onclick = function () { tankSet(!tankOn); };
  $('#pipeSrc').onclick = function () { srcSet(!srcOn); };
  $('#pipeSrcDel').onclick = function () { var p = pw[pAct]; if (p) { p.s = null; srcSet(false); drawPipe(); } };
  $('#pipeTankDel').onclick = function () { var p = pw[pAct]; if (p) { if (p.tk) p.tk.pop(); tankSet(false); drawPipe(); } };
  function penSet(on) {
    penOn = !!on; if (penOn && tankOn) tankSet(false); if (penOn && srcOn) srcSet(false); $('#pipePen').setAttribute('aria-pressed', penOn); $('#pipemap').classList.toggle('penon', penOn);
    if (pmap2) { if (penOn) pmap2.dragging.disable(); else pmap2.dragging.enable(); }
  }
  function dp(pts, tol) {
    if (pts.length < 3) return pts.slice();
    var keep = new Array(pts.length).fill(false), st = [[0, pts.length - 1]]; keep[0] = keep[pts.length - 1] = true;
    function d(p, a, b) {
      var dx = b.x - a.x, dy = b.y - a.y, l = dx * dx + dy * dy, u = l ? Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / l)) : 0;
      return Math.hypot(p.x - (a.x + u * dx), p.y - (a.y + u * dy));
    }
    while (st.length) {
      var s = st.pop(), mx = 0, mi = -1;
      for (var i = s[0] + 1; i < s[1]; i++) { var v = d(pts[i], pts[s[0]], pts[s[1]]); if (v > mx) { mx = v; mi = i; } }
      if (mi >= 0 && mx > tol) { keep[mi] = true; st.push([s[0], mi], [mi, s[1]]); }
    }
    return pts.filter(function (_, i) { return keep[i]; });
  }
  function penInit() {
    var el = pmap2.getContainer();
    function cp(e) { var r = el.getBoundingClientRect(); return L.point(e.clientX - r.left, e.clientY - r.top); }
    el.addEventListener('pointerdown', function (e) {
      if (!penOn || !e.isPrimary || (e.button && e.button !== 0) || e.target.closest('.leaflet-marker-icon,.leaflet-control')) return;
      var p = pw[pAct]; if (!p) return;
      penPts = [cp(e)]; el.setPointerCapture(e.pointerId); e.preventDefault();
      penMode = 'append';
      if (p.p.length) {   /* start near the end = continue, near the start = extend backwards, far away = a new pipe (no long straight line) */
        var lp = pmap2.latLngToContainerPoint(p.p[p.p.length - 1]), fp = pmap2.latLngToContainerPoint(p.p[0]), s0 = penPts[0];
        if (Math.hypot(s0.x - lp.x, s0.y - lp.y) > 30) penMode = (p.p.length > 1 && Math.hypot(s0.x - fp.x, s0.y - fp.y) <= 30) ? 'prepend' : 'new';
      }
      penLine = L.polyline([pmap2.containerPointToLatLng(penPts[0])], { color: p.c, weight: (p.w || 3) + 1, opacity: 0.9, interactive: false }).addTo(pLayer);
    });
    el.addEventListener('pointermove', function (e) {
      if (!penPts || !e.isPrimary) return;
      var q = cp(e), l = penPts[penPts.length - 1]; if (Math.hypot(q.x - l.x, q.y - l.y) < 4) return;
      penPts.push(q); penLine.addLatLng(pmap2.containerPointToLatLng(q));
    });
    function end(e) {
      if (!penPts) return;
      var pts = penPts, p = pw[pAct]; penPts = null; penEnd = Date.now();
      if (penLine) { pLayer.removeLayer(penLine); penLine = null; }
      if (p && pts.length > 1) {
        var ps = dp(pts, 3).map(function (q) { var ll = pmap2.containerPointToLatLng(q); return [+ll.lat.toFixed(5), +ll.lng.toFixed(5)]; });
        if (penMode === 'new') { var np = newPipe(pw.length); np.c = p.c; np.w = p.w || 3; pw.push(np); pAct = pw.length - 1; p = np; }
        else if (p.p.length) ps = ps.slice(1);   /* the first point only marks where the stroke joins the existing end */
        p._u = p._u || [];
        if (penMode === 'prepend') { p.p = ps.reverse().concat(p.p); p._u.push({ n: ps.length, front: true }); }
        else { ps.forEach(function (q) { p.p.push(q); }); p._u.push({ n: ps.length }); }
      }
      drawPipe(); renderPipeList();
    }
    el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
  }
  $('#pipePen').onclick = function () { penSet(!penOn); };
  function openPipes() {
    penSet(false); tankSet(false); srcSet(false); pipeFullSet($('#pipedlg').classList.contains('full'));
    if (typeof L === 'undefined') return;
    pw = JSON.parse(JSON.stringify(curPipes)); if (!pw.length) pw = [newPipe(0)]; pAct = 0;
    $('#pipedlg').showModal(); renderPipeList();
    setTimeout(function () {
      if (!pmap2) {
        pmap2 = L.map('pipemap', { maxZoom: 19 });
        pStreet = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; OpenStreetMap' }).addTo(pmap2);
        pSat = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', { maxZoom: 19, attribution: 'Imagery &copy; Esri' });
        pLayer = L.layerGroup().addTo(pmap2);
        penInit();
        pmap2.on('click', function (e) {
          if (srcOn) { var sp = pw[pAct]; if (sp) { sp.s = [+e.latlng.lat.toFixed(5), +e.latlng.lng.toFixed(5)]; } srcSet(false); drawPipe(); return; }
          if (tankOn) { var tp = pw[pAct]; if (tp) { tp.tk = tp.tk || []; tp.tk.push({ p: [+e.latlng.lat.toFixed(5), +e.latlng.lng.toFixed(5)], n: '' }); } tankSet(false); drawPipe(); return; }
          if (penOn || Date.now() - penEnd < 400) return;
          var p = pw[pAct]; if (!p) return;
          p.p.push([+e.latlng.lat.toFixed(5), +e.latlng.lng.toFixed(5)]); (p._u = p._u || []).push({ n: 1 }); drawPipe(); renderPipeList();
        });
      }
      pmap2.invalidateSize();
      var f = $('#form'), vl = parseFloat(f.lat.value), vg = parseFloat(f.lng.value), b = L.latLngBounds([]);
      pw.forEach(function (p) { p.p.forEach(function (q) { b.extend(q); }); });
      if (!isNaN(vl) && !isNaN(vg)) b.extend([vl, vg]);
      if (b.isValid() && (pw.some(function (p) { return p.p.length; }) )) pmap2.fitBounds(b, { padding: [30, 30], maxZoom: 18 });
      else pmap2.setView(!isNaN(vl) && !isNaN(vg) ? [vl, vg] : C.center, !isNaN(vl) ? 15 : 9);
      drawPipe();
    }, 80);
  }
  $('#pipeEdit').onclick = openPipes;
  $('#pipeCancel').onclick = function () { $('#pipedlg').close(); };
  $('#pipeOk').onclick = function () {
    curPipes = pw.filter(function (p) { return p.p.length >= 2; }).map(function (p) { return { n: p.n.trim(), c: p.c, p: p.p, w: p.w || 3, t: p.tk && p.tk[0] ? p.tk[0].p : undefined, tk: tkOut(p), s: p.s || undefined }; });
    curPipesRaw = ''; pipeSummary(); $('#pipedlg').close();
  };
  $('#pipeAdd').onclick = function () { pw.push(newPipe(pw.length)); pAct = pw.length - 1; renderPipeList(); drawPipe(); };
  $('#pipeUndo').onclick = function () {
    var p = pw[pAct]; if (!p) return;
    var u = p._u && p._u.pop();   /* undo a whole pen stroke at once */
    if (!u) p.p.pop(); else if (u.front) p.p.splice(0, u.n); else p.p.splice(Math.max(0, p.p.length - u.n), u.n);
    renderPipeList(); drawPipe();
  };
  $('#pipeClear').onclick = function () { if (pw[pAct]) { pw[pAct].p = []; renderPipeList(); drawPipe(); } };
  function pipeFullSet(on) {
    $('#pipedlg').classList.toggle('full', !!on); $('#pipeFull').setAttribute('aria-pressed', !!on); $('#pipeFull').textContent = t(on ? 'pipeFullExit' : 'pipeFull');
    if (pmap2) { setTimeout(function () { pmap2.invalidateSize(); }, 60); setTimeout(function () { pmap2.invalidateSize(); }, 300); }
  }
  $('#pipeFull').onclick = function () { pipeFullSet(!$('#pipedlg').classList.contains('full')); };
  window.addEventListener('resize', function () { if (pmap2 && $('#pipedlg').open) pmap2.invalidateSize(); });
  $('#pipeZv').onclick = function () {
    if (!pmap2) return; var f = $('#form'), a = parseFloat(f.lat.value), b = parseFloat(f.lng.value);
    if (!isNaN(a) && !isNaN(b)) pmap2.setView([a, b], 17);
  };
  $('#pipeZp').onclick = function () {
    if (!pmap2) return; var p = pw[pAct], pts = (p && p.p.length) ? p.p.slice() : [];
    if (p && p.tk) p.tk.forEach(function (k) { pts.push(k.p); });
    if (p && p.s) pts.push(p.s);
    if (!pts.length) { $('#pipeZv').onclick(); return; }
    pmap2.fitBounds(L.latLngBounds(pts), { padding: [40, 40], maxZoom: 19 });
  };
  $('#pipeSat').onclick = function () {
    if (!pmap2) return; pSatOn = !pSatOn; this.setAttribute('aria-pressed', pSatOn);
    if (pSatOn) { pmap2.removeLayer(pStreet); pSat.addTo(pmap2); } else { pmap2.removeLayer(pSat); pStreet.addTo(pmap2); }
  };
  $('#pipeList').addEventListener('click', function (e) {
    var row = e.target.closest('.prow'); if (!row) return; var i = +row.dataset.i;
    if (e.target.dataset.x !== undefined) {
      if (!confirm(t('pipeDelConfirm'))) return;
      pw.splice(i, 1); if (!pw.length) pw.push(newPipe(0)); pAct = Math.min(pAct, pw.length - 1); renderPipeList(); drawPipe(); return;
    }
    if (e.target.dataset.c) { pw[i].c = e.target.dataset.c; pAct = i; renderPipeList(); drawPipe(); return; }
    if (e.target.classList.contains('cpk') || e.target.classList.contains('pn') || e.target.classList.contains('pwid')) { if (pAct !== i) { pAct = i; row.parentNode.querySelectorAll('.prow').forEach(function (r) { r.classList.toggle('on', +r.dataset.i === i); }); drawPipe(); } return; }
    pAct = i; renderPipeList(); drawPipe();
  });
  $('#pipeList').addEventListener('input', function (e) {
    var row = e.target.closest('.prow'); if (!row) return; var i = +row.dataset.i;
    if (e.target.classList.contains('pn')) pw[i].n = e.target.value;
  });
  $('#pipeList').addEventListener('change', function (e) {
    if (e.target.classList.contains('pwid')) { var j = +e.target.closest('.prow').dataset.i; pw[j].w = +e.target.value; pAct = j; renderPipeList(); drawPipe(); return; }
    if (!e.target.classList.contains('cpk')) return;
    var i = +e.target.closest('.prow').dataset.i; pw[i].c = e.target.value; pAct = i; renderPipeList(); drawPipe();
  });

  /* ---------- photos ---------- */
  function thumbUrl(id, w) { return localThumbs[id] || ('https://drive.google.com/thumbnail?id=' + encodeURIComponent(id) + '&sz=w' + (w || 300)); }
  function renderThumbs() {
    $('#thumbs').innerHTML = curPhotos.map(function (id, i) {
      return '<div class="th"><img src="' + esc(thumbUrl(id, 300)) + '" alt=""><button type="button" data-rm="' + i + '" aria-label="remove">×</button></div>';
    }).join('');
  }
  function extractId(sv) {
    sv = String(sv).trim();
    var m = sv.match(/\/d\/([\w-]{20,})/) || sv.match(/[?&]id=([\w-]{20,})/);
    if (m) return m[1];
    return /^[\w-]{20,}$/.test(sv) ? sv : '';
  }
  function resizeImage(file) {
    return new Promise(function (ok, no) {
      var url = URL.createObjectURL(file), img = new Image();
      img.onload = function () {
        var max = 1280, sc = Math.min(1, max / Math.max(img.width, img.height));
        var c = document.createElement('canvas'); c.width = Math.round(img.width * sc); c.height = Math.round(img.height * sc);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        var data = c.toDataURL('image/jpeg', 0.82); URL.revokeObjectURL(url);
        ok({ dataUrl: data, base64: data.split(',')[1] });
      };
      img.onerror = function () { URL.revokeObjectURL(url); no(new Error('bad image')); };
      img.src = url;
    });
  }
  function uploadFiles(files) {
    if (!online) { $('#photoMsg').textContent = t('photoNeedOnline'); return; }
    var list = Array.prototype.slice.call(files);
    uploading += list.length; $('#photoMsg').textContent = t('uploadingN') + uploading;
    list.reduce(function (chain, f) {
      return chain.then(function () {
        return resizeImage(f).then(function (r) {
          return api('upload', { name: (f.name || 'photo').replace(/\.[^.]+$/, '') + '.jpg', mime: 'image/jpeg', data: r.base64 })
            .then(function (j) { localThumbs[j.id] = r.dataUrl; curPhotos.push(j.id); renderThumbs(); });
        }).catch(function (e) { $('#photoMsg').textContent = t('photoFail') + e.message; })
          .then(function () { uploading--; if (uploading > 0) $('#photoMsg').textContent = t('uploadingN') + uploading; else if ($('#photoMsg').textContent.indexOf(t('photoFail')) !== 0) $('#photoMsg').textContent = ''; });
      });
    }, Promise.resolve());
  }
  $('#photoIn').onchange = function () { if (this.files.length) uploadFiles(this.files); this.value = ''; };
  $('#photoLinkBtn').onclick = function () {
    var id = extractId($('#photoLink').value);
    if (!id) { $('#photoMsg').textContent = t('badLink'); return; }
    if (curPhotos.indexOf(id) < 0) curPhotos.push(id);
    $('#photoLink').value = ''; $('#photoMsg').textContent = ''; renderThumbs();
  };
  $('#thumbs').addEventListener('click', function (e) { var b = e.target.closest('button[data-rm]'); if (b) { curPhotos.splice(+b.dataset.rm, 1); renderThumbs(); } });

  /* ---------- manage districts ---------- */
  var dwork = [];
  function dCount(d) { return d.oLo === null ? 0 : rows.filter(function (r) { return r.district_lo === d.oLo && r.district_en === d.oEn; }).length; }
  function renderDist() {
    $('#dlist').innerHTML = dwork.map(function (d, i) {
      var n = dCount(d);
      return '<div class="drow"><input data-i="' + i + '" data-k="lo" value="' + esc(d.lo) + '" placeholder="ລາວ"><input data-i="' + i + '" data-k="en" value="' + esc(d.en) + '" placeholder="English">' +
        '<span class="cnt">' + n + ' ' + t('usedN') + '</span><button type="button" class="mini del" data-x="' + i + '"' + (n ? ' disabled' : '') + '>' + t('del') + '</button></div>';
    }).join('');
  }
  function openDist() {
    dwork = districts().map(function (d) { return { oLo: d.lo, oEn: d.en, lo: d.lo, en: d.en }; });
    renderDist(); $('#ddlg').showModal();
  }
  function applyDist() {
    var changed = false;
    rows.forEach(function (r) {
      var d = dwork.filter(function (x) { return x.oLo === r.district_lo && x.oEn === r.district_en; })[0];
      if (d && (d.lo !== r.district_lo || d.en !== r.district_en)) { r.district_lo = d.lo.trim(); r.district_en = d.en.trim(); changed = true; }
    });
    var ne = dwork.filter(function (d) { return d.lo.trim() || d.en.trim(); }).map(function (d) { return { lo: d.lo.trim(), en: d.en.trim() }; });
    if (JSON.stringify(ne) !== JSON.stringify(extra)) changed = true;
    extra = ne;
    if (changed) markDirty();
    renderDistPick(); $('#ddlg').close();
  }
  $('#distBtn').onclick = openDist;
  $('#distBtn2').onclick = openDist;
  $('#dcancel').onclick = function () { $('#ddlg').close(); };
  $('#dok').onclick = applyDist;
  $('#dadd').onclick = function () { dwork.push({ oLo: null, oEn: null, lo: '', en: '' }); renderDist(); var ins = document.querySelectorAll('#dlist input'); if (ins.length) ins[ins.length - 2].focus(); };
  $('#dlist').addEventListener('input', function (e) { var i = e.target.dataset.i; if (i !== undefined) dwork[+i][e.target.dataset.k] = e.target.value; });
  $('#dlist').addEventListener('click', function (e) { var b = e.target.closest('button[data-x]'); if (b && !b.disabled) { dwork.splice(+b.dataset.x, 1); renderDist(); } });

  /* ---------- manage provinces ---------- */
  var pwork = [];
  function pCount(p) { return p.oLo === null ? 0 : rows.filter(function (r) { return r.province_lo === p.oLo && r.province_en === p.oEn; }).length; }
  function renderProv() {
    $('#plist').innerHTML = pwork.map(function (d, i) {
      var n = pCount(d);
      return '<div class="drow"><input data-i="' + i + '" data-k="lo" value="' + esc(d.lo) + '" placeholder="ລາວ"><input data-i="' + i + '" data-k="en" value="' + esc(d.en) + '" placeholder="English">' +
        '<span class="cnt">' + n + ' ' + t('usedN') + '</span><button type="button" class="mini del" data-x="' + i + '"' + (n ? ' disabled' : '') + '>' + t('del') + '</button></div>';
    }).join('');
  }
  function openProv() { pwork = provinces().map(function (d) { return { oLo: d.lo, oEn: d.en, lo: d.lo, en: d.en }; }); renderProv(); $('#pdlg').showModal(); }
  function applyProv() {
    var changed = false;
    rows.forEach(function (r) {
      var d = pwork.filter(function (x) { return x.oLo === r.province_lo && x.oEn === r.province_en; })[0];
      if (d && (d.lo !== r.province_lo || d.en !== r.province_en)) { r.province_lo = d.lo.trim(); r.province_en = d.en.trim(); changed = true; }
    });
    var ne = pwork.filter(function (d) { return d.lo.trim() || d.en.trim(); }).map(function (d) { return { lo: d.lo.trim(), en: d.en.trim() }; });
    if (JSON.stringify(ne) !== JSON.stringify(extraProv)) changed = true;
    extraProv = ne;
    if (changed) markDirty(); else render();
    renderDistPick(); $('#pdlg').close();
  }
  $('#provBtn').onclick = openProv;
  $('#provBtn2').onclick = openProv;
  $('#provFilter').onchange = render;
  $('#pcancel').onclick = function () { $('#pdlg').close(); };
  $('#pok').onclick = applyProv;
  $('#padd').onclick = function () { pwork.push({ oLo: null, oEn: null, lo: '', en: '' }); renderProv(); var ins = document.querySelectorAll('#plist input'); if (ins.length) ins[ins.length - 2].focus(); };
  $('#plist').addEventListener('input', function (e) { var i = e.target.dataset.i; if (i !== undefined) pwork[+i][e.target.dataset.k] = e.target.value; });
  $('#plist').addEventListener('click', function (e) { var b = e.target.closest('button[data-x]'); if (b && !b.disabled) { pwork.splice(+b.dataset.x, 1); renderProv(); } });
  $('#provPick').onchange = function () { var d = provinces()[+this.value]; if (d) { var f = $('#form'); f.province_lo.value = d.lo; f.province_en.value = d.en; renderDistPick(); } };
  ['province_lo', 'province_en'].forEach(function (n) { $('#form').elements[n].addEventListener('change', renderDistPick); });

  /* ---------- save / export ---------- */
  function exportExcel() {
    if (typeof XLSX === 'undefined') { say(t('noXlsx'), 'bad'); return false; }
    var ws = XLSX.utils.json_to_sheet(rows, { header: COLS }), wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Villages');
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(districts().map(function (d) { return { district_lo: d.lo, district_en: d.en }; }), { header: ['district_lo', 'district_en'] }), 'Districts');
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(provinces().map(function (d) { return { province_lo: d.lo, province_en: d.en }; }), { header: ['province_lo', 'province_en'] }), 'Provinces');
    XLSX.writeFile(wb, 'villages.xlsx'); return true;
  }
  function save() {
    if (online) {
      say(t('saving'));
      api('save', { rows: rows, provinces: provinces().map(function (d) { return { province_lo: d.lo, province_en: d.en }; }), districts: districts().map(function (d) { return { district_lo: d.lo, district_en: d.en }; }) }).then(function (j) { dirty = false; say(t('saved') + (j && j.announced ? ' · ' + t('announced') + ' ' + j.announced : ''), 'ok'); render(); })
        .catch(function (e) { say(t('failed') + e.message, 'bad'); });
    } else if (exportExcel()) { dirty = false; say(t('saved').split('✓')[0] + '✓ villages.xlsx', 'ok'); render(); }
  }

  /* ---------- visitor feedback ---------- */
  var fbItems = [];
  function fbCount() { return fbItems.filter(function (x) { return x.status !== 'read'; }).length; }
  function fbBadge() { var n = fbCount(), b = $('#fbBadge'); b.textContent = n; b.hidden = !n; }
  function fbLoad() { return api('feedbackList').then(function (j) { fbItems = j.items || []; fbBadge(); }); }
  function fbFmt(iso) { var d = new Date(iso); return isNaN(d) ? '' : d.toLocaleString(lang === 'lo' ? 'lo-LA-u-ca-gregory' : 'en-GB', { dateStyle: 'medium', timeStyle: 'short' }); }
  function fbRender() {
    if (!fbItems.length) { $('#fblist').innerHTML = '<div class="fbempty">' + esc(t('fbEmpty')) + '</div>'; return; }
    $('#fblist').innerHTML = fbItems.map(function (x) {
      var em = x.email ? '<a href="mailto:' + esc(x.email) + '">' + esc(x.email) + '</a>' : '';
      return '<div class="fbitem ' + (x.status === 'read' ? '' : 'new') + '" data-id="' + esc(x.id) + '">' +
        '<div class="fbmeta"><b>' + esc(x.name || t('fbAnon')) + '</b>' + (em ? '<span>' + em + '</span>' : '') + '<span>' + esc(fbFmt(x.time)) + '</span>' +
        (x.village ? '<span>' + esc(t('fbAbout')) + ': ' + esc(x.village) + '</span>' : '') + (x.status === 'read' ? '' : '<span class="sbadge ongoing">' + esc(t('fbNew')) + '</span>') + '</div>' +
        '<div class="fbtext">' + esc(x.message) + '</div>' +
        '<div class="fbbtns">' + (x.status === 'read' ? '' : '<button class="btn ghostb" data-a="read">' + esc(t('markRead')) + '</button>') +
        '<button class="btn ghostb" data-a="del">' + esc(t('del')) + '</button></div></div>';
    }).join('');
  }
  $('#fbBtn').onclick = function () { fbRender(); $('#fbdlg').showModal(); fbLoad().then(fbRender).catch(function () {}); };
  $('#fbClose').onclick = function () { $('#fbdlg').close(); };
  $('#fblist').onclick = function (e) {
    var b = e.target.closest('button[data-a]'); if (!b) return;
    var id = b.closest('.fbitem').dataset.id, del = b.dataset.a === 'del';
    if (del && !confirm(t('fbDelConfirm'))) return;
    api(del ? 'feedbackDelete' : 'feedbackMark', { id: id, status: 'read' }).then(fbLoad).then(fbRender).catch(function (err) { say(t('failed') + err.message, 'bad'); });
  };

  /* ---------- donor updates (announced automatically on Save) ---------- */
  var updItems = [];
  function updName(u) { return lang === 'lo' ? (u.village_lo || u.village_en) : (u.village_en || u.village_lo); }
  function updTxt(u) {
    if (u.type === 'new') return t('uNew') + updName(u);
    if (u.type === 'newmany') return t('uMany') + u.count;
    return updName(u) + ': ' + (T[lang][u.from] ? t(u.from) : u.from) + ' → ' + (T[lang][u.to] ? t(u.to) : u.to);
  }
  function updRender() {
    $('#updlist2').innerHTML = updItems.length ? updItems.map(function (u) {
      return '<div class="fbitem" data-id="' + esc(u.id) + '"><div class="fbmeta"><span>' + esc(fbFmt(u.time)) + '</span></div><div class="fbtext">' + esc(updTxt(u)) + '</div>' +
        '<div class="fbbtns"><button class="btn ghostb" data-a="del">' + esc(t('del')) + '</button></div></div>';
    }).join('') : '<div class="fbempty">' + esc(t('updEmpty')) + '</div>';
  }
  $('#updBtn').onclick = function () { updRender(); $('#updlg').showModal(); api('updatesList').then(function (j) { updItems = j.items || []; updRender(); }).catch(function (e) { say(t('failed') + e.message, 'bad'); }); };
  $('#updClose2').onclick = function () { $('#updlg').close(); };
  $('#updlist2').onclick = function (e) {
    var b = e.target.closest('button[data-a]'); if (!b || !confirm(t('updDelConfirm'))) return;
    var id = b.closest('.fbitem').dataset.id;
    api('updatesDelete', { id: id }).then(function () { updItems = updItems.filter(function (x) { return x.id !== id; }); updRender(); }).catch(function (err) { say(t('failed') + err.message, 'bad'); });
  };

  /* ---------- site name ---------- */
  var SN = { title_lo: '#snTitleLo', subtitle_lo: '#snSubLo', title_en: '#snTitleEn', subtitle_en: '#snSubEn' };
  function snSay(m, c) { $('#snMsg').textContent = m || ''; $('#snMsg').className = 'snmsg ' + (c || ''); }
  $('#nameBtn').onclick = function () {
    snSay(''); Object.keys(SN).forEach(function (k) { $(SN[k]).value = ''; $(SN[k]).disabled = true; });
    $('#sndlg').showModal();
    api('settingsLoad').then(function (j) { Object.keys(SN).forEach(function (k) { $(SN[k]).value = (j.settings || {})[k] || ''; $(SN[k]).disabled = false; }); })
      .catch(function (e) { Object.keys(SN).forEach(function (k) { $(SN[k]).disabled = false; }); snSay(t('failed') + e.message, 'bad'); });
  };
  $('#snCancel').onclick = function () { $('#sndlg').close(); };
  $('#snSave').onclick = function () {
    var s = {}; Object.keys(SN).forEach(function (k) { s[k] = $(SN[k]).value.trim(); });
    snSay(t('saving'));
    api('settingsSave', { settings: s }).then(function () { snSay(t('nameSaved'), 'ok'); setTimeout(function () { if ($('#sndlg').open) $('#sndlg').close(); }, 1500); })
      .catch(function (e) { snSay(t('failed') + e.message, 'bad'); });
  };

  /* ---------- pipe on/off switch (saved in the Settings tab as show_pipes) ---------- */
  function pswLabel() { $('#pswLbl').textContent = $('#pswOn').checked ? t('pipeSwOn') : t('pipeSwOff'); }
  function pswSay(m, c) { $('#pswMsg').textContent = m || ''; $('#pswMsg').className = 'snmsg ' + (c || ''); }
  $('#pipeSwBtn').onclick = function () {
    pswSay(''); $('#pswOn').disabled = true; $('#pswSave').disabled = true; $('#pswdlg').showModal();
    api('settingsLoad').then(function (j) { $('#pswOn').checked = String((j.settings || {}).show_pipes) !== '0'; pswLabel(); })
      .catch(function (e) { pswSay(t('failed') + e.message, 'bad'); })
      .then(function () { $('#pswOn').disabled = false; $('#pswSave').disabled = false; });
  };
  $('#pswOn').onchange = pswLabel;
  $('#pswCancel').onclick = function () { $('#pswdlg').close(); };
  $('#pswSave').onclick = function () {
    pswSay(t('saving'));
    api('settingsSave', { settings: { show_pipes: $('#pswOn').checked ? '1' : '0' } })
      .then(function () { pswSay(t('pipeSwSaved'), 'ok'); setTimeout(function () { if ($('#pswdlg').open) $('#pswdlg').close(); }, 1500); })
      .catch(function (e) { pswSay(t('failed') + e.message, 'bad'); });
  };

/* ---------- import from Google Earth (KMZ / KML): one folder = one village ---------- */
  var kmzData = [], kmzStat = { pm: 0, lines: 0, pts: 0, polys: 0 };
  function u16(b, o) { return b[o] | (b[o + 1] << 8); }
  function u32(b, o) { return (b[o] | (b[o + 1] << 8) | (b[o + 2] << 16) | (b[o + 3] << 24)) >>> 0; }
  function unzipKml(buf) {
    var b = new Uint8Array(buf), i = b.length - 22;
    while (i >= 0 && u32(b, i) !== 0x06054b50) i--;
    if (i < 0) return Promise.reject(new Error(t('kmzBad')));
    var n = u16(b, i + 10), p = u32(b, i + 16), pick = null;
    for (var k = 0; k < n; k++) {
      if (u32(b, p) !== 0x02014b50) break;
      var meth = u16(b, p + 10), csz = u32(b, p + 20), nl = u16(b, p + 28), el = u16(b, p + 30), cl = u16(b, p + 32), lh = u32(b, p + 42);
      var name = new TextDecoder().decode(b.subarray(p + 46, p + 46 + nl));
      if (/\.kml$/i.test(name) && (!pick || /(^|\/)doc\.kml$/i.test(name))) pick = { meth: meth, csz: csz, lh: lh };
      p += 46 + nl + el + cl;
    }
    if (!pick) return Promise.reject(new Error(t('kmzBad')));
    var start = pick.lh + 30 + u16(b, pick.lh + 26) + u16(b, pick.lh + 28), data = b.subarray(start, start + pick.csz);
    if (pick.meth === 0) return Promise.resolve(new TextDecoder().decode(data));
    if (pick.meth !== 8 || typeof DecompressionStream === 'undefined') return Promise.reject(new Error(t('kmzBad')));
    return new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer().then(function (ab) { return new TextDecoder().decode(ab); });
  }
  function kKids(e, name) { var o = []; for (var c = e.firstElementChild; c; c = c.nextElementSibling) if (c.localName === name) o.push(c); return o; }
  function kText(e, name) { var c = kKids(e, name)[0]; return c ? c.textContent.trim() : ''; }
  function kColor(s) { s = (s || '').trim(); return /^[0-9a-f]{8}$/i.test(s) ? '#' + s.slice(6, 8) + s.slice(4, 6) + s.slice(2, 4) : ''; }
  function parseKml(txt) {
    var doc = new DOMParser().parseFromString(txt, 'text/xml');
    if (doc.getElementsByTagName('parsererror').length) throw new Error(t('kmzBad'));
    var styles = {}, smap = {};
    Array.prototype.forEach.call(doc.getElementsByTagName('Style'), function (s) { var id = s.getAttribute('id'), ls = kKids(s, 'LineStyle')[0]; if (id && ls) styles[id] = kColor(kText(ls, 'color')); });
    Array.prototype.forEach.call(doc.getElementsByTagName('StyleMap'), function (m) { kKids(m, 'Pair').forEach(function (pr) { if (kText(pr, 'key') === 'normal') smap[m.getAttribute('id')] = kText(pr, 'styleUrl').replace('#', ''); }); });
    function colorOf(pm) {
      var st = kKids(pm, 'Style')[0]; if (st) { var ls = kKids(st, 'LineStyle')[0]; return ls ? kColor(kText(ls, 'color')) : ''; }
      var u = kText(pm, 'styleUrl').replace('#', ''); u = smap[u] || u; return styles[u] || '';
    }
    function coordsOf(e) { return kText(e, 'coordinates').split(/\s+/).map(function (s) { var a = s.split(','); return [parseFloat(a[1]), parseFloat(a[0])]; }).filter(function (q) { return isFinite(q[0]) && isFinite(q[1]); }); }
    var out = [];
    kmzStat = { pm: 0, lines: 0, pts: 0, polys: 0 };
    function walk(f) {
      var v = { name: kText(f, 'name'), lines: [], pts: [] };
      kKids(f, 'Placemark').forEach(function (pm) {
        var nm = kText(pm, 'name'), col = colorOf(pm), ls = pm.getElementsByTagName('LineString'), i;
        kmzStat.pm++;
        for (i = 0; i < ls.length; i++) { var c = coordsOf(ls[i]); if (c.length > 1) { v.lines.push({ n: nm, c: col, p: c }); kmzStat.lines++; } }
        var pg = pm.getElementsByTagName('Polygon'), tk = pm.getElementsByTagName('Track');
        for (i = 0; i < pg.length; i++) { var ob = pg[i].getElementsByTagName('outerBoundaryIs')[0], pc = ob ? coordsOf(ob.getElementsByTagName('LinearRing')[0] || ob) : []; if (pc.length > 1) { v.lines.push({ n: nm + ' (area)', c: col, p: pc }); kmzStat.polys++; } }
        for (i = 0; i < tk.length; i++) { var tc = Array.prototype.map.call(tk[i].getElementsByTagName('coord'), function (e) { var a = e.textContent.trim().split(/\s+/); return [parseFloat(a[1]), parseFloat(a[0])]; }).filter(function (q) { return isFinite(q[0]) && isFinite(q[1]); }); if (tc.length > 1) { v.lines.push({ n: nm, c: col, p: tc }); kmzStat.lines++; } }
        var pt = pm.getElementsByTagName('Point')[0]; if (pt && !ls.length) { var q = coordsOf(pt)[0]; if (q) { v.pts.push({ n: nm, p: q }); kmzStat.pts++; } }
      });
      if (v.lines.length || v.pts.length) out.push(v);
      kKids(f, 'Folder').forEach(walk);
    }
    (function top(e) { if (kKids(e, 'Placemark').length) walk(e); kKids(e, 'Folder').forEach(walk); kKids(e, 'Document').forEach(top); })(doc.documentElement);
    return out;
  }
  function kClass(n) {
    n = n.toLowerCase();
    if (/main\s*line|\bml\b|line to tank/.test(n)) return 'main';
    if (/path measure|catchment/.test(n)) return 'other';
    if (/distribution|service/.test(n)) return 'dist';
    return 'other';
  }
  function chainSegs(segs) {
    var rem = segs.map(function (s) { return s.slice(); }), res = [];
    while (rem.length) {
      var ch = rem.shift();
      for (;;) {
        var best = null;
        rem.forEach(function (s, i) { [0, 1].forEach(function (rev) {
          var tt = rev ? s.slice().reverse() : s, d1 = hav(ch[ch.length - 1], tt[0]), d2 = hav(tt[tt.length - 1], ch[0]);
          if (!best || d1 < best.d) best = { d: d1, i: i, t: tt, end: 1 };
          if (d2 < best.d) best = { d: d2, i: i, t: tt, end: 0 };
        }); });
        if (!best || best.d > 0.03) break;
        rem.splice(best.i, 1); ch = best.end ? ch.concat(best.t) : best.t.concat(ch);
      }
      res.push(ch);
    }
    return res;
  }
  function simplifyLL(p, tolM) {
    if (p.length < 3) return p;
    var la = p[0][0], ln = p[0][1], kx = 111320 * Math.cos(la * Math.PI / 180), ky = 110570;
    return dp(p.map(function (q) { return { x: (q[1] - ln) * kx, y: (q[0] - la) * ky, q: q }; }), tolM).map(function (o) { return o.q; });
  }
  var KSTRIP = /^\s*\d+\s*[.)]?\s*/;
  function kBuild(v) {
    var base = v.name.replace(KSTRIP, '').trim(), mains = [], dists = [], others = [], skipped = 0;
    v.lines.forEach(function (l) { var k = kClass(l.n); if (k === 'main') mains.push(l); else if (k === 'dist') dists.push(l); else if (k === 'other') others.push(l); else skipped++; });
    var src = v.pts.filter(function (p) { return /source|intake|spring|weir/i.test(p.n); })[0];
    var tanks = v.pts.filter(function (p) { return /tank|ຖັງ/i.test(p.n); });
    var tkl = tanks.filter(function (p) { return !/\bbp\b|break/i.test(p.n); }); if (!tkl.length) tkl = tanks.slice(0, 1);
    tkl = tkl.filter(function (p, i) { return tkl.findIndex(function (q) { return hav(q.p, p.p) < 0.003; }) === i; });
    tkl.sort(function (a, b) { return (/main/i.test(b.n) ? 1 : 0) - (/main/i.test(a.n) ? 1 : 0); });
    var tank = tkl[0], pipes = [];
    var chains = chainSegs(mains.map(function (l) { return l.p; })), mc = (mains[0] && mains[0].c) || '#d93025';
    chains.forEach(function (ch, i) {
      if (src && hav(ch[ch.length - 1], src.p) < hav(ch[0], src.p)) ch.reverse();
      pipes.push({ n: chains.length > 1 ? 'Mainline ' + (i + 1) : 'Mainline', c: mc, p: ch, w: 3, role: 'main', on: true });
    });
    dists.forEach(function (l) { pipes.push({ n: l.n.replace(KSTRIP, '').slice(0, 60), c: l.c || '#1a73e8', p: l.p.slice(), w: 2, role: 'dist', on: true }); });
    others.forEach(function (l) { pipes.push({ n: l.n.replace(KSTRIP, '').slice(0, 60), c: l.c || '#188038', p: l.p.slice(), w: 2, role: 'other', on: false }); });
    var host = pipes.filter(function (p) { return p.role === 'main'; })[0] || pipes[0];
    if (tkl.length && host) host.tk = tkl.slice(0, 10).map(function (p) { return { p: p.p, n: String(p.n || '').replace(KSTRIP, '').trim().slice(0, 60) }; });
    if (src && host) host.s = src.p;
    var vp = v.pts.filter(function (p) { return !/tank|ຖັງ|source|intake|spring|weir/i.test(p.n) && /village|ບ້ານ|center|centre/i.test(p.n); })[0], loc;
    if (vp) loc = vp.p;
    else {
      var all = []; tkl.forEach(function (p) { all.push(p.p); }); if (src) all.push(src.p); pipes.forEach(function (p) { if (p.role === 'main') p.p.forEach(function (q) { all.push(q); }); });
      if (!all.length) pipes.forEach(function (p) { p.p.forEach(function (q) { all.push(q); }); });
      if (!all.length && v.pts[0]) all.push(v.pts[0].p);
      var la = all.map(function (q) { return q[0]; }), lo = all.map(function (q) { return q[1]; });
      loc = all.length ? [(Math.min.apply(0, la) + Math.max.apply(0, la)) / 2, (Math.min.apply(0, lo) + Math.max.apply(0, lo)) / 2] : null;
    }
    function nz(s) { return String(s || '').toLowerCase().replace(/[^a-z0-9\u0E80-\u0EFF]/g, ''); }
    var mi = -1; rows.forEach(function (r, i) { if (mi < 0 && nz(base) && (nz(r.village_en) === nz(base) || nz(r.village_lo) === nz(base))) mi = i; });
    return { base: base, pipes: pipes, tank: tank, tkl: tkl, src: src, loc: loc, match: mi, parts: chains.length, skipped: skipped, on: !!pipes.length };
  }
  function kName(d) { return esc(lang === 'lo' ? (d.lo || d.en) : (d.en || d.lo)); }
  var kAll = { pi: 0, di: 0, np: { lo: '', en: '' }, nd: { lo: '', en: '' } };
  function kProvOpts(pi) { return provinces().map(function (p, i) { return '<option value="' + i + '"' + (i === pi ? ' selected' : '') + '>' + kName(p) + '</option>'; }).join('') + '<option value="-1"' + (pi === -1 ? ' selected' : '') + '>' + t('kmzNewOpt') + '</option>'; }
  function kDistOpts(pi, di) { var p = provinces()[pi], l = p ? districtsFor(p.lo, p.en) : []; return l.map(function (d, i) { return '<option value="' + i + '"' + (i === di ? ' selected' : '') + '>' + kName(d) + '</option>'; }).join('') + '<option value="-1"' + (di === -1 || !p ? ' selected' : '') + '>' + t('kmzNewOpt') + '</option>'; }
  function kLocBlock(v, id) {
    var pi = v.pi, di = pi === -1 ? -1 : v.di, h = '<div class="kloc" data-id="' + id + '"><select class="kvprov" data-v="' + id + '" title="' + t('kmzProvL') + '">' + kProvOpts(pi) + '</select><select class="kvdist" data-v="' + id + '" title="' + t('district') + '">' + kDistOpts(pi, di) + '</select>';
    function inp(k, ph, val) { return '<input class="kvtxt" data-v="' + id + '" data-k="' + k + '" placeholder="' + ph + '" value="' + esc(val) + '">'; }
    if (pi === -1) h += '<div class="knew">' + inp('npl', t('provinceLo'), v.np.lo) + inp('npe', t('provinceEn'), v.np.en) + '</div>';
    if (di === -1) h += '<div class="knew">' + inp('ndl', t('districtLo'), v.nd.lo) + inp('nde', t('districtEn'), v.nd.en) + '</div>';
    return h + '</div>';
  }
  function kTarget(id) { return id === 'all' ? kAll : kmzData[+id]; }
  function kmzAllFill() { $('#kmzAllLoc').innerHTML = kLocBlock(kAll, 'all'); }
  function kLocEvt(e) {
    var c = e.target, v = kTarget(c.dataset.v); if (!v) return;
    if (c.classList.contains('kvtxt')) { var m = { npl: ['np', 'lo'], npe: ['np', 'en'], ndl: ['nd', 'lo'], nde: ['nd', 'en'] }[c.dataset.k]; v[m[0]][m[1]] = c.value; return; }
    if (c.classList.contains('kvprov')) { v.pi = +c.value; v.di = v.pi === -1 ? -1 : 0; }
    else if (c.classList.contains('kvdist')) v.di = +c.value; else return;
    c.closest('.kloc').outerHTML = kLocBlock(v, c.dataset.v);
  }
  $('#kmzAll').addEventListener('change', kLocEvt);
  $('#kmzAll').addEventListener('input', kLocEvt);
  $('#kmzAllBtn').onclick = function () { kmzData.forEach(function (v) { if (v.match < 0) { v.pi = kAll.pi; v.di = kAll.di; v.np = { lo: kAll.np.lo, en: kAll.np.en }; v.nd = { lo: kAll.nd.lo, en: kAll.nd.en }; } }); kmzRender(); };
  function kmzRender() {
    var dl = districts();
    var hasNew = kmzData.some(function (v) { return v.match < 0; });
    $('#kmzAll').hidden = !hasNew; kmzAllFill();
    $('#kmzList').innerHTML = kmzData.map(function (v, vi) {
      var km = v.pipes.filter(function (p) { return p.on; }).reduce(function (a, p) { return a + pipeKm(p.p); }, 0), m = v.match >= 0 ? rows[v.match] : null;
      return '<div class="kv"><label class="kvh"><input type="checkbox" class="kvon" data-v="' + vi + '"' + (v.on ? ' checked' : '') + '><b>' + esc(v.base) + '</b></label>' +
        '<span class="kst ' + (m ? 'ok' : 'new') + '">' + (m ? t('kmzMatch') + ': ' + esc(nameOf(m)) : t('kmzNew')) + '</span>' +
        (m ? '' : kLocBlock(v.pi === undefined ? (v.pi = 0, v.di = 0, v.np = { lo: '', en: '' }, v.nd = { lo: '', en: '' }, v) : v, vi)) +
        '<div class="kinfo">' + v.pipes.filter(function (p) { return p.on; }).length + ' ' + t('pipeN') + ' · ' + km.toFixed(2) + ' ' + t('km') + ' · ' + (v.tkl.length ? '📍 ' + v.tkl.map(function (p) { return esc(p.n); }).join(', ') : t('kmzNoTank')) + (v.src ? ' · 💧 ' + esc(v.src.n) : '') + (v.parts > 1 ? ' · ⚠ ' + v.parts + ' ' + t('kmzParts') : '') + '</div>' +
        '<details><summary>' + t('kmzPipes') + '</summary>' + v.pipes.map(function (p, pi) {
          return '<label class="kp"><input type="checkbox" class="kpon" data-v="' + vi + '" data-p="' + pi + '"' + (p.on ? ' checked' : '') + '><i style="border-color:' + p.c + '"></i>' + esc(p.n) + ' <small>' + pipeKm(p.p).toFixed(2) + ' ' + t('km') + '</small></label>';
        }).join('') + '</details></div>';
    }).join('') || '<p class="hint">' + t('kmzNone') + ' (' + kmzStat.pm + ' placemarks: ' + kmzStat.lines + ' lines, ' + kmzStat.polys + ' areas, ' + kmzStat.pts + ' pins)</p>';
  }
  function kmzOpen(name, txt) {
    kmzData = parseKml(txt).map(kBuild).filter(function (v) { return v.pipes.length || v.tank || v.src; });
    $('#kmzMsg').textContent = ''; $('#kmzFile').textContent = name; kmzRender(); $('#kmzdlg').showModal();
  }
  $('#kmzIn').onchange = function () {
    var f = this.files[0]; this.value = ''; if (!f) return;
    var rd = new FileReader();
    rd.onerror = function () { say(t('kmzBad'), 'bad'); };
    rd.onload = function () {
      var run = /\.kml$/i.test(f.name) ? Promise.resolve(new TextDecoder().decode(rd.result)) : unzipKml(rd.result);
      run.then(function (txt) { kmzOpen(f.name, txt); }).catch(function (e) { say(t('failed') + (e && e.message || ''), 'bad'); });
    };
    rd.readAsArrayBuffer(f);
  };
  $('#kmzList').addEventListener('change', function (e) {
    var c = e.target, v = kmzData[+c.dataset.v]; if (!v) return;
    if (c.classList.contains('kvprov') || c.classList.contains('kvdist')) kLocEvt(e);
    else if (c.classList.contains('kvon')) v.on = c.checked;
    else if (c.classList.contains('kpon')) { v.pipes[+c.dataset.p].on = c.checked; kmzRender(); var again = $('#kmzList').children[+c.dataset.v]; if (again) again.querySelector('details').open = true; }
  });
  $('#kmzList').addEventListener('input', function (e) { if (e.target.classList.contains('kvtxt')) kLocEvt(e); });
  $('#kmzCancel').onclick = function () { $('#kmzdlg').close(); };
  function kmzJson(picked) {
    for (var tol = 2; tol <= 40; tol *= 2) {
      var js = JSON.stringify(picked.map(function (p) { var q = simplifyLL(p.p, tol).map(function (c) { return [+c[0].toFixed(5), +c[1].toFixed(5)]; }); return { n: p.n, c: p.c, p: q, w: p.w, t: p.tk && p.tk[0] ? [+p.tk[0].p[0].toFixed(5), +p.tk[0].p[1].toFixed(5)] : undefined, tk: tkOut(p), s: p.s ? [+p.s[0].toFixed(5), +p.s[1].toFixed(5)] : undefined }; }));
      if (js.length <= 45000) return js;
    }
    return null;
  }
  $('#kmzGo').onclick = function () {
    var add = $('#kmzMode').value === 'add', done = 0, bad = [], pv = provinces();
    function locOf(v) {
      var p, d, pi = v.pi || 0, di = pi === -1 ? -1 : (v.di || 0);
      function nm(x) { var l = String(x.lo || '').trim(), e = String(x.en || '').trim(); return (l || e) ? { lo: l || e, en: e || l } : null; }
      p = pi === -1 ? nm(v.np || {}) : pv[pi];
      if (!p) return null;
      d = di === -1 ? nm(v.nd || {}) : districtsFor(p.lo, p.en)[di];
      return d ? { p: p, d: d } : null;
    }
    var miss = kmzData.some(function (v) { return v.on && v.match < 0 && v.pipes.some(function (p) { return p.on; }) && !locOf(v); });
    if (miss) { $('#kmzMsg').textContent = t('kmzNeedDist'); return; }
    kmzData.forEach(function (v) {
      var picked = v.pipes.filter(function (p) { return p.on; }); if (!v.on || !picked.length) return;
      var old = [];
      if (v.match >= 0 && add) { var op = parsePipes(rows[v.match].pipes); if (op === null) { bad.push(v.base); return; } old = op; }
      var js = kmzJson(old.concat(picked)); if (!js) { bad.push(v.base); return; }
      if (v.match >= 0) rows[v.match].pipes = js;
      else {
        var lc = locOf(v), d = lc.d, pp = lc.p;
        rows.push({ village_lo: v.base, village_en: v.base, district_lo: d.lo, district_en: d.en, status: 'planned', tanks: 0, households: 0, people: 0, year: new Date().getFullYear(), lat: +v.loc[0].toFixed(6), lng: +v.loc[1].toFixed(6), photos: '', province_lo: pp.lo, province_en: pp.en, pipes: js });
      }
      done++;
    });
    $('#kmzdlg').close(); markDirty(); say(t('kmzDone') + done + (bad.length ? ' — ' + t('pipeTooBig') + ': ' + bad.join(', ') : '') + ' — ' + t('unsaved'), bad.length ? 'bad' : 'ok');
  };

  /* ---------- boot ---------- */
  function enter() {
    $('#login').hidden = true; $('#main').hidden = false;
    if (online) {
      $('#fbBtn').hidden = false; $('#nameBtn').hidden = false; $('#updBtn').hidden = false; $('#pipeSwBtn').hidden = !pipesOn(); fbLoad().catch(function () {});
      api('load').then(function (j) { rows = (j.rows || []).map(normRow); extraProv = (j.provinces || []).map(function (d) { return { lo: String(d.province_lo || ''), en: String(d.province_en || '') }; }); extra = (j.districts || []).map(function (d) { return { lo: String(d.district_lo || ''), en: String(d.district_en || '') }; }); say(t('loaded') + rows.length, 'ok'); applyLang(); })
        .catch(function (e) { say(t('failed') + e.message, 'bad'); });
    } else {
      var done = function (r) { rows = r; say(t('loaded') + rows.length, 'ok'); applyLang(); };
      fetch((C.excelFile || 'data/villages.xlsx') + '?t=' + Date.now(), { cache: 'no-store' })
        .then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(function (b) { done(fromWorkbook(b)); })
        .catch(function () { done(fromSample()); });
    }
    applyLang();
  }

  document.querySelectorAll('.lang button').forEach(function (b) { b.onclick = function () { lang = b.dataset.lang; try { localStorage.setItem('donormap-lang', lang); } catch (e) {} applyLang(); }; });
  $('#search').oninput = render;
  $('#addBtn').onclick = function () { openForm(-1); };
  $('#rows').onclick = function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.dataset.e !== undefined) openForm(+b.dataset.e);
    if (b.dataset.d !== undefined && confirm(t('confirmDel'))) { rows.splice(+b.dataset.d, 1); markDirty(); }
  };
  $('#cancel').onclick = function () { $('#dlg').close(); };
  $('#form').addEventListener('submit', function (e) { if (!submitForm()) e.preventDefault(); });
  $('#paste').oninput = function () {
    var m = this.value.match(/(-?\d+(?:\.\d+)?)\s*[,;\s]\s*(-?\d+(?:\.\d+)?)/);
    if (m) setLatLng(parseFloat(m[1]), parseFloat(m[2]), true);
  };
  ['lat', 'lng'].forEach(function (n) { $('#form')[n].addEventListener('change', function () { var f = $('#form'), a = parseFloat(f.lat.value), b = parseFloat(f.lng.value); if (!isNaN(a) && !isNaN(b) && pm) setLatLng(a, b, true); }); });
  $('#distPick').onchange = function () { var d = distList[+this.value]; if (d) { var f = $('#form'); f.district_lo.value = d.lo; f.district_en.value = d.en; } };
  $('#saveBtn').onclick = save;
  $('#exportBtn').onclick = exportExcel;
  $('#fileIn').onchange = function () {
    var f = this.files[0]; if (!f) return;
    if (typeof XLSX === 'undefined') { say(t('noXlsx'), 'bad'); return; }
    var rd = new FileReader();
    rd.onload = function () { try { rows = fromWorkbook(rd.result); dirty = true; say(t('loaded') + rows.length + ' — ' + t('unsaved')); render(); renderDistPick(); } catch (e) { say(t('failed') + e.message, 'bad'); } };
    rd.readAsArrayBuffer(f); this.value = '';
  };
  window.addEventListener('beforeunload', function (e) { if (dirty) { e.preventDefault(); e.returnValue = ''; } });
  $('#loginForm').onsubmit = function (e) {
    e.preventDefault(); password = $('#pw').value; $('#loginErr').textContent = '';
    api('ping').then(enter).catch(function (er) { $('#loginErr').textContent = er.message === 'auth' ? t('badPw') : t('failed') + er.message; });
  };

  applyLang();
  if (online) { $('#login').hidden = false; } else { enter(); }
})();
