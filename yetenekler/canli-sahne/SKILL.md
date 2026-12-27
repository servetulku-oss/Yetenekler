---
name: canli-sahne
description: "Ataşehir Satranç Kulübü için aydınlık, gün ışığında, bahçe ve ahşap masa ortamında geçen gerçek 3D taşlı dikey Instagram Reels videoları üretir (\"Taşların Hareketi\" serisi: At, Fil, Kale, Vezir, Piyon, Şah). Kullanıcı \"canlı sahne\", \"canlı ortam\", \"aydınlık\", \"kasvetli olmasın\", \"at videosu gibi\", \"sıradaki taş\", \"taşların hareketi\" dediğinde ya da bir satranç kuralını veya taşın hareketini kısa videoyla anlatmak istediğinde, yetenek adını anmasa bile bunu kullan. Video, efekt sesi, kapak görseli ve gönderi metnini birlikte teslim eder. Siyah-altın veya hologram beyinli görünüm istenirse satranc-kulubu-3d-reels kullanılır."
---

# Canlı sahne

Gün ışığında bir bahçe, ahşap masa, parlak yeşil-krem mermer tahta ve gerçek 3D taşlar. İlk örneği "Taşların Hareketi: At" videosu. Kullanıcı bu görünümü, siyah-altın sürümü "çok kasvetli" bulduğu için istedi. Bu yüzden her kararda ölçü şu: kare ilk bakışta ferah ve neşeli mi?

Kullanıcı Türkçe yazar, cevaplar Türkçe olur.

## Onaylanmış kararlar

- **Tek konu, sade anlatım.** Video yalnızca taşın hareketini anlatır. Bulmaca, taşların konuşması ve ek kural konmaz. Yorum getirecek soru videoya değil gönderi metnine yazılır.
- **Kapanış kartı yok, seslendirme yok, yalnızca efekt sesi var.** Müziği kullanıcı Instagram'da ekler: neşeli, sözsüz, düzeyi 15-20 civarı.
- **Kapak sade:** üstte "TAŞLARIN HAREKETİ", altında büyük taş adı.
- **Önce önizleme, sonra render.** Render dakikalar sürer; kareleri göster, onay al, sonra üret.

## İş akışı

Betikler bu yeteneğin `scripts/` klasöründe. `<proje>` çalışma klasörüdür, `assets/proje` şablonunun kopyasıdır.

1. **Öner.** Sahne tablosu yaz (süre, görüntü, ekran yazısı, efekt). 4-5 sahne, toplam 18-25 saniye. Taşın bütün hareket özellikleri tabloda var mı, hamleler kurala uygun mu, kontrol et.
2. **Kur.** `cp -r assets/proje <proje>` ve `bash <proje>/kur.sh`. Three.js, yazı tipi, gün ışığı ve taş modeli iner (npm ve GitHub erişimi gerekir).
3. **Bölümü yaz.** Yalnızca üç dosya değişir:
   - `bolum.json`: yazılar, süreler, kapak metni
   - `lib/bolum.js`: 3D hareketler ve kapak karesi
   - `bolum_ses.py`: efektler

   Şablonda At bölümü çalışır halde durur. Kayan taşlar için `references/fil-ornegi.md` dosyasına bak.
4. **Önizle.** `bash scripts/onizle.sh <proje> <çıktı.jpg> 2.0,5.9,7.0`. Bir çağrıda en çok 4 kare iste, birden fazla çağrıyı paralel çalıştır. Aşağıdaki "Kare kontrolü" listesini uygula, düzelt, sonra kullanıcıya gönder ve onay bekle.
5. **Render.** Onaydan sonra `bash scripts/render.sh <proje>` komutunu arka planda başlat. 1 saniye video yaklaşık 50-90 saniye sürer. Render'lar aynı anda değil sırayla çalışır, ikinci bir kopya başlatmak hızlandırmaz. Tek sahneyi yenilemek için `renders/<no>.mp4` dosyasını sil ve yeniden çalıştır.
6. **Hareketi izle.** Her parçadan saniyede 4-6 karelik şerit çıkar ve bak. Önizleme kareleri, zıplama anındaki çakışmaları kaçırır.
7. **Birleştir.** `PY=<python> bash scripts/birlestir.sh <proje> <video.mp4>`. Ses miksini kurar, birleştirir, ölçer. Python'da numpy, scipy ve soundfile gerekir. Sesler `motion-graphics-main` eklentisinin CC0 kütüphanesinden gelir; başka yerdeyse `SES=<klasör>` ver.
8. **Kapak.** `node scripts/kapak.cjs <proje> <kapak.png>`. 3:4 profil kırpmasını (üstten 240, alttan 240 piksel) kontrol et.
9. **Teslim et.** Video, kapak, gönderi metni ve sabitlenecek cevap yorumunu birlikte gönder. Sesi duyamadığını söyle ve dinlenecek 3-5 saniyeyi yaz.

## Bölüm dosyaları

**`bolum.json`**: `kesme` sahne sınırlarıdır (saniye, 1/30'un katı, sahne sayısından bir fazla). `baslik` satırı `[yazı, punto, turuncu mu, giriş saniyesi]`. `kutu` satırı `[yazı, giriş, çıkış]`; `*yıldız*` arası turuncu olur.

**`lib/bolum.js`**: `build(A)` sahne listesi döndürür. Her sahne `[Stage, t => ...]`; `t` sahnenin kendi saniyesidir. Her şey `t`'nin fonksiyonu olmalı, çünkü kareler sırasız çizilebilir.

| Yardımcı | Ne yapar |
| --- | --- |
| `put(s, 'Bishop_W1', 'c1', yaw)` | Taş koyar, temas gölgesini de ekler. Adlar: `King_W`, `Queen_W`, `Castle_W1`, `Bishop_W1`, `Knight_W1`, `Pawn_Body_W1`; siyahlar `_B` |
| `s.flat(kare, tSq)` + `popIn(m, t, an)` | Kareyi yakar. `tDot` nokta, `tNum('2')` sayı, `tWave` iniş halkası |
| `leap(taş, P, Q, k, yükseklik)` | Atın sıçraması |
| `slide(taş, P, Q, k)` | Fil, kale, vezir, şah, piyon için düz kayma |
| `s.tube(arc(...))`, `s.tube(line(...))` | İz çizgisi, `userData.draw(baş, son)` ile çizilir |
| `orb(...sigdir(kareler, eğim, yön))` | Kamerayı, verilen kareler ve taş kadraja sığacak şekilde kurar |
| `A.shake = decay(t, inişAnı) * .05` | İnişte küçük sarsıntı |

Kamerayı elle ayarlama, `sigdir` kullan. Elle ayarlanan ilk fil denemesinde taş kadrajdan çıkmıştı. Yön 196-222 arası kamerayı beyazların tarafına koyar; tam tahta için yön 180, eğim 50-56 kullan. At modeli için `yaw` -0.95 olmalı, pozitif değerde kameraya sırtını döner.

**`bolum_ses.py`**: `c(sahne, saniye, kayıt, dB, hız, pan)`, `thunk` taş inişi, `tik` nota. Yanan kareleri majör gamla (`GAM`) yükselt, neşeli havayı bu veriyor. Ses üretme, yalnızca kütüphanedeki gerçek kayıtları kullan.

## Kare kontrolü

Bunların her biri At videosunda gerçekten yaşandı:

- Yazı veya kutu taşın üstüne biniyor mu? Özellikle sıçramanın tepe anına bak. Gerekirse kutuyu taş indikten sonra çıkar.
- Yanan kareler ve taş tamamen kadrajda mı?
- Taş kameraya yüzünü veya yanını dönüyor mu?
- Taşların gölgesi görünüyor mu? Gölge yoksa taş havada durur gibi olur.
- Renkler canlı mı? Ortam ışığını (`envMapIntensity`) artırmak gölgeleri siler ve renkleri soldurur. Parlaklığı güneşten ve tahta renginden al.
- Turuncu yazı `#c44d00` kalsın. Daha açık turuncu ahşap masanın üstünde okunmuyor.
- Metin 168 pikselin üstüne, önemli içerik 1330 pikselin altına inmesin.
- Ekrandaki kural cümlesi doğru mu? Sayıları bir betikle doğrula (örneğin d4'teki at 8, köşedeki at 2 kareye gider).

## Gönderi metni

İlk satır en ilgi çekici bilgidir, çünkü Instagram yalnızca başını gösterir. Kalıp:

```
[Taşın en çarpıcı özelliği]: [Taş] [simge]

[Hareketi bir iki kısa cümleyle]

[Videoda söylenmeyen, cevabı kısa bir soru] Cevabını yoruma yaz 👇

Satranca yeni başlayan bir arkadaşına gönder, sonra tekrar bakmak için kaydet.

Ataşehir Satranç Kulübü
Düşünen Zihinler Yetiştirir.

#satranç #satrançöğreniyorum #satrançdersi #satrançkulübü #ataşehir

3D taşlar: "A Beautiful Game", MaterialX Project / ASWF, glTF dönüşümü Ed Mackey, CC BY 4.0
```

Son satır taş modelinin lisansı gereği zorunlu, kullanıcıya silmemesini söyle. Cevap, bir gün sonra sabitlenecek ayrı bir yorum olarak verilir.

## Sıradaki taşlar için soru fikirleri

| Taş | Anlatılacak | Gönderi sorusu (cevap) |
| --- | --- | --- |
| Fil | Çapraz gider, istediği kadar uzağa, hep aynı renkte kalır, taşların üstünden atlayamaz | Açık renkli karedeki fil koyu bir kareye geçebilir mi? (Hayır) |
| Kale | Düz gider, ileri, geri, sağa, sola, taşların üstünden atlayamaz | Boş tahtada köşedeki kale kaç kareye gidebilir? (14, ortadaki kale de 14) |
| Vezir | Kale ile filin birleşimi | Vezir at gibi gidebilir mi? (Hayır) |
| Piyon | Bir ileri, ilk hamlede iki, çapraz alır, son sırada başka taşa dönüşür | Piyon geri gidebilir mi? (Hayır) |
| Şah | Her yöne bir kare, tehdit altındaki kareye gidemez | İki şah yan yana gelebilir mi? (Hayır) |
