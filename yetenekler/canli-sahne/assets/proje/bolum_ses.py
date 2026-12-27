# Bölüm: At. c(sahne, saniye, kayıt, dB, hız, pan), thunk = taş inişi, tik = nota. Kayıt adları ses kütüphanesine göredir.
GAM = [1, 9/8, 5/4, 4/3, 3/2, 5/3, 15/8, 2]   # majör gam
def tik(s, t, r, db=-9, pan=0., note=''): c(s, t, 'pop/kenney-interface-pluck-001.ogg', db, r, pan, note=note)
W = ['kit/whoosh.ogg', 'whoosh/fs-683101-quick-woosh.ogg', 'transition/fs-786514-swoosh-v2.ogg', 'kit/whoosh.ogg']
for i in range(1, 5): c(i, 0, W[i - 1], -17, [1, .9, 1, .9][i - 1], [.2, -.2, .1, 0][i - 1], note='sahne geçişi')
# 1: at iner
c(0, .22, 'whoosh/fs-169867-swoosh.ogg', -11, 1.15, 0, note='at yukarıdan gelir'); thunk(0, .45, -3, 0, .95, 'at tahtaya iner, AT yazısı çıkar'); tik(0, .95, 1, -13, 0, 'NASIL GİDER? yazısı')
# 2: iki düz, bir yana
for t, k, n in zip([.7, 1.3, 2.35], [0, 1, 4], ['düz 1', 'düz 2', 'yana 1']): tik(1, t + .06, GAM[k], -6, .15, n); c(1, t + .06, 'pop/kenney-interface-drop-002.ogg', -11, 1 + k * .05, .15)
c(1, 3.8, 'kit/whoosh.ogg', -10, .95, .1, note='at L yolunu atlar'); thunk(1, 4.2, -3, .15, .95, 'at L nin ucuna iner')
# 3: dört L
for i, b in enumerate([.25, 1.15, 2.05, 2.95]):
    for j in range(1, 4): tik(2, b + j * .07 + .03, GAM[[0, 1, 2, 4][i]] * [1, 1.125, 1.25][j - 1], -14, [.2, .3, -.1, -.25][i])
    c(2, b + .55, 'whoosh/fs393811.ogg' if i % 2 else 'whoosh/fs-169867-swoosh.ogg', -14, 1.25, [.2, .3, -.1, -.25][i]); thunk(2, b + .8, -6, [.3, .3, -.1, -.3][i], [1.02, 1.06, 1.1, .98][i], f'{i + 1}. L inişi')
# 4: piyon çemberi, üstünden atlama
for i in range(8): c(3, .35 + i * .07, 'impact/kenney-impact-impactpunch-heavy-001.ogg', -13 + (i == 7) * 4, 1.15 + (i % 3) * .07, [-.2, 0, .2, .3, .3, 0, -.3, -.3][i], note='piyonlar iner' if i in (0, 7) else '')
tik(3, 1.16, 1.5, -10, .25, 'hedef kare yanar'); c(3, 3.0, 'kit/riser.ogg', -16, note='yükseliş, inişte biter'); c(3, 2.0, 'whoosh/fs-169867-swoosh.ogg', -9, .95, 0, note='at piyonların üstünde'); thunk(3, 3.0, -1.5, .2, .85, 'at çemberin dışına iner')
# 5: sekiz kare
for i in range(8): tik(4, .76 + i * .17, GAM[i], -7, [.15, .3, .3, .15, -.15, -.3, -.3, -.15][i], f'{i + 1}. kare')
c(4, 2.35, 'ding/fs-349504-triangle-open-04.ogg', -17, 1., 0, 2.2, note='kapanış tınısı')
