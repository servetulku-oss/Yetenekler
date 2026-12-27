# Taşların Hareketi: At (gün ışığı sürümü)

Dikey Reels, 1080x1920, 30 fps, 22,4 saniye. Yalnızca atın hareketini anlatır. Seslendirme, kapanış kartı ve bulmaca yok, ses olarak yalnızca efekt var. Paylaşılacak sürüm budur. `SENARYO.md` önceki koyu sürüme aittir.

## Sahne tablosu

| Süre | Ekran yazısı | Görüntü | Efekt |
| --- | --- | --- | --- |
| 0,0-3,2 | TAŞLARIN HAREKETİ: AT NASIL GİDER? | At yukarıdan d4'e iner | Rüzgâr, taş vuruşu |
| 3,2-9,2 | 2 KARE DÜZ, 1 KARE YANA. Yolu hep L harfi gibidir. | d5, d6, e6 sırayla 1, 2, 1 diye yanar, at e6'ya atlar | Yükselen üç nota, inişte vuruş |
| 9,2-13,4 | HER YÖNE L ÇİZER. İleri, geri, sağa, sola. | d4, e6, g5, f3, d4: dört yönde dört L | Her L için kısa gam ve vuruş |
| 13,4-17,6 | ETRAFI KAPALI MI? ÜSTÜNDEN ATLAR. | Sekiz piyon atı çevreler, at e6'ya ağır çekimde atlar | Sekiz hızlı vuruş, yükseliş, sert iniş |
| 17,6-22,4 | ORTADA 8 KAREYE GİDER. | e6, f5, f3, e2, c2, b3, b5, c6 sırayla yanar | Sekiz notalık majör gam, üçgen çan |

## Paylaşım açıklaması

> Satrançta diğer taşların üstünden atlayabilen tek taş: At ♞
>
> Hareketi çok kolay: 2 kare düz, 1 kare yana. Yolu hep L harfi gibidir.
>
> Tahtanın ortasındaki at 8 kareye gidebilir. Peki köşedeki at kaç kareye gidebilir? Cevabını yoruma yaz 👇
>
> Satranca yeni başlayan bir arkadaşına gönder, sonra tekrar bakmak için kaydet.
>
> Ataşehir Satranç Kulübü
> Düşünen Zihinler Yetiştirir.
>
> #satranç #satrançöğreniyorum #satrançdersi #satrançkulübü #ataşehir
>
> 3D taşlar: "A Beautiful Game", MaterialX Project / ASWF, glTF dönüşümü Ed Mackey, CC BY 4.0

Taş modelinin kredisi zorunlu. Efektler (Freesound, Kenney) ve gün ışığı ortamı (`@pmndrs/assets`) CC0 olarak listeleniyor, kredi gerektirmiyor.

## Yeniden üretmek

`video-canli/kur.sh` eksik parçaları indirir. `sahneleri_uret.py` yazı ve süreleri, `lib/stage3d.js` 3D sahneyi, `efekt.py` ses miksini üretir. `kapak.html` kapak görselinin kaynağıdır.
