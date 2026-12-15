// DOAN CHAM DO AN REVIT + CLAUDE - CHI DOC, KHONG MO TRANSACTION, KHONG LUU
// Chay bang lenh revit_send_code_to_revit, gui kem "data" la tep de-cham-mau.json (giang vien sua theo de).
var kq = new List<string>(); int diem = 0;
kq.Add("CHAM DO AN: " + doc.Title);
// 1. Suc khoe (10)
int cb = doc.GetWarnings().Count; int cbMax = (int)data["canh_bao_toi_da"];
int d1 = cb <= cbMax ? 10 : (cb <= cbMax + 5 ? 5 : 0); diem += d1;
kq.Add($"1. Canh bao: {cb} (cho phep {cbMax}) -> {d1}/10");
// 2. Tham so bat buoc (25)
int tong = 0, du = 0; var ct = new List<string>();
foreach (var t in data["tham_so"]) {
  var bic = (BuiltInCategory)Enum.Parse(typeof(BuiltInCategory), "OST_" + (string)t["hang_muc"]);
  string ten = (string)t["ten"];
  var els = new FilteredElementCollector(doc).OfCategory(bic).WhereElementIsNotElementType().ToElements()
    .Where(e => !(e is SpatialElement se) || se.Area > 0).ToList();
  int ok = 0;
  foreach (var e in els) {
    Parameter p = e.LookupParameter(ten);
    if (p == null) { var et = doc.GetElement(e.GetTypeId()); if (et != null) p = et.LookupParameter(ten); }
    string v = p == null ? null : (p.StorageType == StorageType.String ? p.AsString() : p.AsValueString());
    if (!string.IsNullOrWhiteSpace(v)) ok++;
  }
  tong += els.Count; du += ok; ct.Add($"{t["hang_muc"]}.{ten} {ok}/{els.Count}");
}
int d2 = tong == 0 ? 0 : du * 25 / tong; diem += d2;
kq.Add($"2. Tham so: {du}/{tong} o da dien ({string.Join("; ", ct)}) -> {d2}/25");
// 3. Bang thong ke (15)
var bangs = new FilteredElementCollector(doc).OfClass(typeof(ViewSchedule)).Cast<ViewSchedule>().Where(v => !v.IsTemplate).ToList();
int nb = data["bang"].Count(), bdat = 0; var cb3 = new List<string>();
foreach (var b in data["bang"]) {
  var bic = (BuiltInCategory)Enum.Parse(typeof(BuiltInCategory), "OST_" + (string)b["hang_muc"]);
  var vs = bangs.FirstOrDefault(v => v.Name == (string)b["ten"]);
  if (vs == null) { cb3.Add($"{b["ten"]}: KHONG CO"); continue; }
  bool dungHm = vs.Definition.CategoryId.IntegerValue == (int)bic;
  int dong = vs.GetTableData().GetSectionData(SectionType.Body).NumberOfRows;
  if (dungHm && dong > 0) bdat++;
  cb3.Add($"{b["ten"]}: {(dungHm ? "dung" : "SAI")} hang muc, {dong} dong");
}
int d3 = nb == 0 ? 0 : bdat * 15 / nb; diem += d3;
kq.Add($"3. Bang: {string.Join("; ", cb3)} -> {d3}/15");
// 4. To in (15)
string tt = (string)data["to_tien_to"]; int can = (int)data["so_to"];
var tos = new FilteredElementCollector(doc).OfClass(typeof(ViewSheet)).Cast<ViewSheet>().Where(s => s.SheetNumber.StartsWith(tt)).ToList();
int toCoView = tos.Count(s => s.GetAllViewports().Count > 0);
int d4 = Math.Min(toCoView, can) * 15 / can; diem += d4;
kq.Add($"4. To {tt}: {tos.Count} to, {toCoView} to co view (can {can}) -> {d4}/15");
// 5. Phoi hop (15): va cham ong/ong gio voi dam; khe ho giua 2 dau ong chua noi
var mep = new FilteredElementCollector(doc).OfClass(typeof(MEPCurve)).Cast<MEPCurve>().ToList();
var dau = new List<(long id, XYZ p)>();
foreach (var c in mep) foreach (Connector k in c.ConnectorManager.Connectors) if (k.ConnectorType == ConnectorType.End && !k.IsConnected) dau.Add((c.Id.Value, k.Origin));
double ng = (double)data["khe_ho_mm"] / 304.8; int khe = 0;
for (int i = 0; i < dau.Count; i++) for (int j = i + 1; j < dau.Count; j++) if (dau[i].id != dau[j].id && dau[i].p.DistanceTo(dau[j].p) <= ng) khe++;
var ong = mep.Where(x => x.Category.Id.IntegerValue == (int)BuiltInCategory.OST_DuctCurves || x.Category.Id.IntegerValue == (int)BuiltInCategory.OST_PipeCurves).ToList();
int vaCham = 0;
foreach (var o in ong) vaCham += new FilteredElementCollector(doc).OfCategory(BuiltInCategory.OST_StructuralFraming).WhereElementIsNotElementType().WherePasses(new ElementIntersectsElementFilter(o)).GetElementCount();
int d5 = (vaCham == 0 ? 8 : 0) + (khe == 0 ? 7 : 0); diem += d5;
kq.Add($"5. Phoi hop: {ong.Count} ong/ong gio xet voi dam, {vaCham} va cham; {dau.Count} dau ho, {khe} khe ho <= {data["khe_ho_mm"]} mm -> {d5}/15");
kq.Add($"Tu dong: {diem}/80. Giang vien cham tay 20 diem (PDF, nhat ky prompt, moc khoi phuc, bao ve).");
kq.Add("Chua luu thay doi: " + doc.IsModified);
return string.Join("\n", kq);
