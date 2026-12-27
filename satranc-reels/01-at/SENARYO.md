# Taşlar Konuşuyor, 1. bölüm: At

Dikey Reels, 1080x1920, 30 fps, 37,5 saniye. Durum: önizleme kareleri hazır, tam video için onay bekleniyor.

## Fikir

Taşların kendisi konuşuyor. Piyon, yeni başlayanın sorusunu ve yanılgısını dile getirir. At cevap verir. Her bölüm tek taşı, tek yanılgıyı ve tek bulmacayı işler.

## Sahne ve seslendirme tablosu

| Süre | Ekran yazısı | Görüntü | Ses |
| --- | --- | --- | --- |
| 0,0-4,0 | ÖNÜ KAPALI. NASIL ÇIKACAK? | At g1'de, önünde piyon duvarı | PİYON: Yolunu kapattık. Buradan çıkamazsın. AT: Emin misin? |
| 4,0-8,0 | DUVAR ONA ENGEL DEĞİL. | At g1'den f3'e piyonların üstünden atlar | AT: Dolaşmam. Üstünden geçerim. |
| 8,0-14,0 | 2 KARE DÜZ, 1 KARE YANA. | g1, g2, g3, f3 sırayla yanar, altın L çizilir | AT: Önce iki, sonra bir. Yolum hep L harfi. PİYON: Yani iki düz, bir yana. |
| 14,0-20,0 | MERKEZDE 8 KARE, KÖŞEDE 2. | d4'teki atın 8, h1'deki atın 2 karesi yanar | AT: Merkezde sekiz kareye giderim, köşede sadece ikiye. Beni köşeye koyma, orada sıkılırım. |
| 20,0-26,0 | ATLADIĞINI DEĞİL, KONDUĞUNU ALIR. | At d3'ten e5'e gider. d4'teki piyon yerinde kalır, e5'teki fil alınır | PİYON: Üstümden geçti, bana dokunmadı bile! AT: Ben sadece konduğum karedeki rakibi alırım. |
| 26,0-33,0 | HANGİ HAMLE VEZİRİ KAZANIR? | Tam tahta, üç işaretli kare | AT: Sıra sende. Hangi hamle veziri kazanır? A mı, B mi, C mi? Yoruma yaz. |
| 33,0-37,5 | ATAŞEHİR SATRANÇ KULÜBÜ. Düşünen Zihinler Yetiştirir. | Tek at, kulüp kartı | ANLATICI: Cevap bir sonraki bölümde. Ataşehir Satranç Kulübü. |

## Bulmaca

Konum: `2q3k1/5ppp/8/3N4/8/8/5PPP/6K1 w - - 0 1`

Doğru cevap **B (Ae7+)**. At aynı anda şaha ve vezire saldırır, sonraki hamlede veziri alır. Stockfish 16, derinlik 20: Ae7+ için +4,6. En iyi ikinci hamle -4,8.

- **A (Ab6):** Vezire saldırır ama şah çekmez. Vezir kaçar.
- **C (Af6+):** Şah çeker ama vezire dokunmaz. g7 piyonu atı alır.

İki yanlış seçenek de yeni başlayanların sık düştüğü eksik bakışı temsil eder: yalnız veziri görmek ya da yalnız şahı görmek.

## Seri planı

| Bölüm | Taş | Düzelttiği yanılgı |
| --- | --- | --- |
| 1 | At | Atladığı taşı alır |
| 2 | Fil | Fil renk değiştirebilir |
| 3 | Kale | Kale baştan güçlüdür (oysa açık hat ister) |
| 4 | Vezir | En güçlü taş ilk çıkmalıdır |
| 5 | Piyon | Önündeki taşı alır |
| 6 | Şah | Şah alınınca oyun biter (şah, mat, pat) |

## Paylaşım açıklamasına eklenecek kredi

3D taşlar: "A Beautiful Game", MaterialX Project / ASWF, glTF dönüşümü Ed Mackey, CC BY 4.0.

## Kareleri yeniden üretmek

`kaynak/` klasöründe `npm i three@0.160 @fontsource/montserrat @fontsource/patrick-hand` çalıştırın. Montserrat ve Patrick Hand `latin` ve `latin-ext` woff2 dosyalarını `fonts/` altına koyun. KhronosGroup/glTF-Sample-Assets deposundaki `Models/ABeautifulGame/glTF` klasörünü `model/` adıyla ekleyin. Sonra: `mkdir -p out && node kare_al.cjs a_kulup_3d.html 1,2,3,4,5,6,7 out/a`.
