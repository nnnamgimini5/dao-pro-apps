# Doan cham do an SketchUp: CHI DOC, khong sua mo hinh.
# Giang vien sua DE cho dung de bai, sua MA_DIR la thu muc chua kiem.rb va kiem-lo-cua.rb.
MA_DIR='C:/KhoaSketchUp/ma' unless defined?(MA_DIR)
DE={rong:5000, dai:20000, cao:11700, so_tang:3, san:{'T1'=>100.0,'T2'=>94.8,'T3'=>100.0}, sai_so_mm:10, sai_so_m2:0.5, scene_toi_thieu:6}
m=Sketchup.active_model; bc=["CHAM DO AN: #{File.basename(m.path.to_s)}"]; diem=0
mm=->(v){ v.to_mm.round }
# Muc 1 (20 diem): doan kiem 6 muc deu 0
kq=eval(File.read(MA_DIR+'/kiem.rb'), Object.new.instance_eval{ binding })
so=kq.lines.drop(1).map{|l| l[/:\s*(\d+)/,1].to_i}
d1= so.count(0)*20/so.size; diem+=d1
bc << "1. Mo hinh sach: #{so.count(0)}/#{so.size} muc bang 0 -> #{d1}/20"
# Muc 2 (15 diem): to chuc tag, scene
top=m.entities.select{|e| e.is_a?(Sketchup::Group)||e.is_a?(Sketchup::ComponentInstance)}
co_tag=top.count{|e| e.layer.name!='Layer0'}
tang_tag=(1..DE[:so_tang]).count{|i| m.layers.any?{|l| l.name.start_with?("T#{i}")}}
sc=m.pages.size
d2=(co_tag==top.size ? 5 : 0)+(tang_tag==DE[:so_tang] ? 5 : 0)+(sc>=DE[:scene_toi_thieu] ? 5 : 0); diem+=d2
bc << "2. To chuc: #{co_tag}/#{top.size} group cap tren co tag; tag theo tang #{tang_tag}/#{DE[:so_tang]}; #{sc} scene -> #{d2}/15"
# Muc 3 (15 diem): lo cua khop
load MA_DIR+'/kiem-lo-cua.rb'
loi,ds=TeoLo.kiem(m); tong=ds.size
so_lo=TeoLo.walls(m).sum{|n,wb,hs| hs.size}; lo_trong=[so_lo-(tong-loi),0].max
d3= tong==0 ? 0 : [(tong-loi-lo_trong)*15/tong,0].max; diem+=d3
bc << "3. Cua: #{tong-loi}/#{tong} cua khop lo; #{so_lo} lo trong tuong, #{lo_trong} lo chua co cua -> #{d3}/15"
# Muc 4 (15 diem): kich thuoc chinh (bo hinh nguoi mau)
b=Geom::BoundingBox.new; top.each{|e| next if e.layer.name=~/THAM-KHAO/; b.add(e.bounds)}
kt=[mm.(b.width),mm.(b.height),mm.(b.max.z)]
lech=[kt[0]-DE[:rong],kt[1]-DE[:dai],kt[2]-DE[:cao]]
d4=lech.count{|x| x.abs<=DE[:sai_so_mm]}*5; diem+=d4
bc << "4. Kich thuoc: rong #{kt[0]}, dai #{kt[1]}, cao #{kt[2]} (lech #{lech.join(', ')} mm) -> #{d4}/15"
# Muc 5 (15 diem): dien tich mat san tung tang (mat ngang huong len trong group Tn_SAN)
d5=0; parts=[]
DE[:san].each{|t,can| g=m.entities.grep(Sketchup::Group).find{|x| x.name=="#{t}_SAN"}
  unless g then parts << "#{t}: khong thay group #{t}_SAN"; next end
  a=0.0; tr=g.transformation; zmax=g.bounds.max.z
  g.entities.grep(Sketchup::Face).each{|f| n=f.normal.transform(tr); next unless n.z>0.99
    z=f.vertices[0].position.transform(tr).z; next unless (z-zmax).abs<1.mm; a+=f.area(tr)}
  a=(a*0.0254**2).round(2); ok=(a-can).abs<=DE[:sai_so_m2]; d5+=5 if ok
  parts << "#{t} #{a} m2 (de #{can}) #{ok ? 'dat' : 'LECH'}"}
diem+=d5
bc << "5. Dien tich san: #{parts.join('; ')} -> #{d5}/15"
bc << "Tu dong: #{diem}/80. Giang vien cham tay 20 diem con lai (phuong an mat tien, bo hinh, bang so lieu, nhat ky prompt, tra loi bao ve)."
bc << "modified=#{m.modified?}"
bc.join("\n")
