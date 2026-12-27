# Taşlar Konuşuyor, 1. bölüm: At

Dikey Reels, 1080x1920, 30 fps, 33,6 saniye. Seslendirme ve kapanış kartı yok. Konuşmalar altyazı olarak ekranda, ses olarak yalnızca efekt var.

## Fikir

Taşların kendisi konuşuyor. Piyon, yeni başlayanın sorusunu ve yanılgısını dile getirir. At cevap verir. Her bölüm tek taşı, tek yanılgıyı ve tek bulmacayı işler.

## Sahne tablosu

| Süre | Ekran yazısı | Görüntü | Altyazı | Efekt |
| --- | --- | --- | --- | --- |
| 0,0-4,2 | ÖNÜ KAPALI. NASIL ÇIKACAK? | Üç piyon tek tek inip atın önünü kapatır | PİYON: Yolunu kapattık. Buradan çıkamazsın. AT: Emin misin? | Üç taş vuruşu, sonuncusu en ağır |
| 4,2-8,2 | DUVAR ONA ENGEL DEĞİL. | At g1'den f3'e ağır çekimde atlar | AT: Dolaşmam. Üstünden geçerim. | Yükseliş, rüzgâr, sert iniş |
| 8,2-14,2 | 2 KARE DÜZ, 1 KARE YANA. | g1, g2, g3, f3 sırayla yanar, altın L çizilir, at atlar | AT: Önce iki, sonra bir. Yolum hep L harfi. PİYON: Yani iki düz, bir yana. | Her karede tiz bir damla, inişte vuruş |
| 14,2-20,2 | MERKEZDE 8 KARE, KÖŞEDE 2. | d4'teki atın 8, h1'deki atın 2 karesi yanar | AT: Merkezde önüm açık. AT: Beni köşeye koyma. Orada sıkılırım. | Yükselen 8 pop, köşede pes 2 pop |
| 20,2-26,8 | ATLADIĞINI DEĞİL, KONDUĞUNU ALIR. | At d3'ten e5'e gider. Piyon yerinde kalır, fil devrilir | PİYON: Üstümden geçti, bana dokunmadı bile! AT: Ben sadece konduğum kareye bakarım. | Rüzgâr, çarpma, devrilme |
| 26,8-33,6 | HANGİ HAMLE VEZİRİ KAZANIR? | Tam tahta, üç işaretli kare | Sıra beyazda. A mı, B mi, C mi? Yoruma yaz. | A, B, C pop, ardından satranç saati |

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

## Paylaşım açıklaması

> Taşların Hareketi: At ♞
>
> Önü piyonlarla kapalı. Peki at nasıl çıkıyor?
>
> İki kare düz gider, bir kare yana döner. Aradaki taşların üstünden atlar ve yalnızca konduğu karedeki rakip taşı alır.
>
> Şimdi sıra sende. Videonun sonundaki konumda hangi hamle veziri kazanır: A mı, B mi, C mi? Cevabını yoruma yaz.
>
> Satranca yeni başlayan birine gönder, bakalım o bulabilecek mi?
>
> Ataşehir Satranç Kulübü
> Düşünen Zihinler Yetiştirir.
>
> #satranç #satrançöğreniyorum #satrançkulübü #ataşehir
>
> 3D taşlar: "A Beautiful Game", MaterialX Project / ASWF, glTF dönüşümü Ed Mackey, CC BY 4.0

Taş modelinin kredisi zorunlu. Efekt kayıtları CC0 olarak listelenen Freesound ve Kenney sesleri, kredi gerektirmiyor.

## Videoyu yeniden üretmek

`video/` bir HyperFrames projesi. `video/kur.sh` eksik parçaları indirir, `sahneleri_uret.py` yazı ve süreleri dosyalara döker, `lib/stage3d.js` 3D sahneyi çizer, `efekt.py` ses miksini kurar. `kaynak/` klasöründe ilk önizleme karelerinin kodu ve bulmacanın motor denetimi durur.
