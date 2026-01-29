// --- YARDIMCI VE KURULUM ---
function getMerkez() {
    let m = JSON.parse(localStorage.getItem("anaMerkez"));
    return m ? m : { lat: 36.8120, lng: 34.6196 };
}

// --- ADMIN FONKSİYONLARI ---
function adminBaslat() {
    kuryeSeciciDoldur();
    adminKuryeListesiOlustur();
    setInterval(() => {
        adminDurumGuncelle();
        adminLogGuncelle();
    }, 2000);
}

function kuryeSeciciDoldur() {
    let s = document.getElementById("kuryeGondericiSecici");
    if(!s) return;
    s.innerHTML = '<option value="">-- Kurye Seç --</option>';
    for(let i=0; i<localStorage.length; i++){
        let k = localStorage.key(i);
        if(k.startsWith("k_")){
            let opt = new Option(localStorage.getItem(k), k.replace("k_",""));
            s.add(opt);
        }
    }
}

function seciliKuryeyeGonder() {
    let id = document.getElementById("kuryeGondericiSecici").value;
    let lat = document.getElementById("gLat").value.replace(",", ".");
    let lng = document.getElementById("gLng").value.replace(",", ".");
    if(!id || !lat || !lng) return alert("Eksik bilgi: Kurye ve koordinat giriniz!");
    
    localStorage.setItem("target_"+id, JSON.stringify({lat: parseFloat(lat), lng: parseFloat(lng), t: Date.now()}));
    alert("Konum başarıyla gönderildi!");
}

function merkezGuncelle() {
    let lat = document.getElementById("mLat").value.replace(",", ".");
    let lng = document.getElementById("mLng").value.replace(",", ".");
    if(lat && lng) {
        localStorage.setItem("anaMerkez", JSON.stringify({ lat: parseFloat(lat), lng: parseFloat(lng) }));
        alert("Dükkan konumu güncellendi!");
        location.reload();
    }
}

function adminKuryeEkle(){
    let ad = document.getElementById("kAd").value;
    let id = document.getElementById("kID").value;
    if(ad && id) {
        localStorage.setItem("k_"+id, ad);
        kuryeSeciciDoldur();
        adminKuryeListesiOlustur();
        alert("Kurye eklendi.");
    }
}

function adminKuryeListesiOlustur() {
    let l = document.getElementById("tumKuryelerListesi");
    if(!l) return;
    let h = "";
    for(let i=0; i<localStorage.length; i++){
        let k = localStorage.key(i);
        if(k.startsWith("k_")){
            let id = k.replace("k_","");
            h += `<div class="card" style="margin-bottom:8px; background:#222;">
                <b>🛵 ${localStorage.getItem(k)}</b> | <span id="durum_${id}">Çevrimdışı</span>
            </div>`;
        }
    }
    l.innerHTML = h || "Kayıtlı kurye yok.";
}

function adminDurumGuncelle() {
    let m = getMerkez();
    for(let i=0; i<localStorage.length; i++){
        let k = localStorage.key(i);
        if(k.startsWith("k_")){
            let id = k.replace("k_","");
            let s = document.getElementById("durum_"+id);
            let live = JSON.parse(localStorage.getItem("live_"+id));
            if(s) s.innerHTML = live ? `<span style="color:#2ecc71">Aktif (${Math.round(calc(live.lat, live.lng, m.lat, m.lng))}m)</span>` : "Çevrimdışı";
        }
    }
}

function adminLogGuncelle() {
    let lb = document.getElementById("mesaiKayitlari");
    if(!lb) return;
    let logs = JSON.parse(localStorage.getItem("mesaiLog") || "[]");
    lb.innerHTML = logs.reverse().slice(0, 15).map(l => `<div style="border-bottom:1px solid #333; padding:2px;">${l}</div>`).join("");
}

// --- KURYE FONKSİYONLARI ---
function kuryeGiris(){
    let id = document.getElementById("loginID").value;
    if(localStorage.getItem("k_"+id)){ sessionStorage.setItem("uid", id); location.reload(); }
    else { alert("ID bulunamadı!"); }
}

function kuryeSistemiBaslat(){
    let id = sessionStorage.getItem("uid");
    if(!id) return;
    document.getElementById("kuryeLogin").style.display="none";
    document.getElementById("kuryePanel").style.display="block";
    document.getElementById("kName").innerText = localStorage.getItem("k_"+id);
    setInterval(() => {
        let t = JSON.parse(localStorage.getItem("target_"+id));
        document.getElementById("hedefBox").style.display = t ? "block" : "none";
        navigator.geolocation.getCurrentPosition(p => {
            let m = getMerkez();
            document.getElementById("mText").innerText = Math.round(calc(p.coords.latitude, p.coords.longitude, m.lat, m.lng)) + "m";
        }, null, {enableHighAccuracy:true});
    }, 4000);
}

function vGiris(){
    let m = getMerkez();
    navigator.geolocation.getCurrentPosition(p => {
        let d = calc(p.coords.latitude, p.coords.longitude, m.lat, m.lng);
        if(d <= 400) { // GPS Toleransı için 400m
            let id = sessionStorage.getItem("uid");
            let log = JSON.parse(localStorage.getItem("mesaiLog") || "[]");
            log.push(`${localStorage.getItem("k_"+id)} GİRDİ | ${Math.round(d)}m | ${new Date().toLocaleTimeString()}`);
            localStorage.setItem("mesaiLog", JSON.stringify(log));
            document.getElementById("vGiris").style.display="none";
            document.getElementById("vCikis").style.display="block";
            navigator.geolocation.watchPosition(upd, null, {enableHighAccuracy:true, timeout:10000});
        } else { alert("Dükkana uzaksın: " + Math.round(d) + "m"); }
    }, null, {enableHighAccuracy:true});
}

function upd(p){
    let id = sessionStorage.getItem("uid");
    let m = getMerkez();
    localStorage.setItem("live_"+id, JSON.stringify({ lat: p.coords.latitude, lng: p.coords.longitude }));
    document.getElementById("mText").innerText = Math.round(calc(p.coords.latitude, p.coords.longitude, m.lat, m.lng)) + "m";
}

function vCikis(){
    let id = sessionStorage.getItem("uid");
    let log = JSON.parse(localStorage.getItem("mesaiLog") || "[]");
    log.push(`${localStorage.getItem("k_"+id)} ÇIKTI | ${new Date().toLocaleTimeString()}`);
    localStorage.setItem("mesaiLog", JSON.stringify(log));
    localStorage.removeItem("live_"+id);
    location.reload();
}

function navigasyonAc(){
    let t = JSON.parse(localStorage.getItem("target_"+sessionStorage.getItem("uid")));
    window.open(`https://www.google.com/maps/dir/?api=1&destination=${t.lat},${t.lng}`);
}
function hedefKapat(){ localStorage.removeItem("target_"+sessionStorage.getItem("uid")); }

function calc(l1,n1,l2,n2){
    const R = 6371e3;
    const p1 = l1 * Math.PI/180; const p2 = l2 * Math.PI/180;
    const dp = (l2-l1) * Math.PI/180; const dl = (n2-n1) * Math.PI/180;
    const a = Math.sin(dp/2)**2 + Math.cos(p1)*Math.cos(p2)*Math.sin(dl/2)**2;
    return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)));
}