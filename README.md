# meryemgur.com — “Göz Teması”

Meryem Gür'ün çevrimiçi kişisel sergisi. Ziyaretçi karanlık bir fuayeden aralık bir kapıya doğru yürür, kapı açılır, duvar metnini okur ve ardından spot ışıklı bir salonda eserler arasında **yürür** (dikey kaydırma → yatay yürüyüş). Her esere tıklandığında büyüteçli yakın bakış ve o resmin içinden birinin gözünden yazılmış kısa bir hikâye açılır. Bazı eserler için e-posta ile edinme talebi bırakılabilir.

Sade HTML/CSS/JS'dir; derleme adımı yoktur. Herhangi bir statik barındırmaya (Netlify, Vercel, GitHub Pages, Cloudflare Pages, klasik hosting) olduğu gibi yüklenebilir.

## Klasör yapısı

```
index.html              Sayfa iskeleti ve sabit metinler (duvar metni, sanatçı, edinme)
css/style.css           Tüm görsel tasarım
js/data.js              ⭐ Eserler, hikâyeler, e-posta adresi — düzenlemeniz gereken dosya
js/main.js              Etkileşimler (kapı, salon yürüyüşü, yakın bakış, form)
works/                  Orijinal fotoğraflar (siteye doğrudan yüklenmez)
assets/works/           Kırpılmış, web için küçültülmüş görseller (betik üretir)
tools/prepare_images.py Fotoğrafları kırpıp web sürümlerini üreten betik
```

## Yayına almadan önce

`js/data.js` içinde:

1. **`email`** — satış taleplerinin geleceği gerçek adres.
2. **`size` / `year`** — her eserin ölçüsü ve yılı (boş olanlar sitede gösterilmez).
3. **`technique`** — hepsi “Tuval üzerine akrilik” olarak girildi; farklıysa düzeltin.
4. **`forSale`** — hangi eserlerin satılık olduğu (`true` / `false`).
5. İsteğe bağlı **`instagram`** bağlantısı.

> Form varsayılan olarak ziyaretçinin e-posta uygulamasını açar (`mailto`). Doğrudan gelen kutunuza düşen bir form isterseniz [Formspree](https://formspree.io) gibi ücretsiz bir servisten form adresi alıp `formEndpoint` alanına yazmanız yeterli.

## Yeni eser eklemek

1. Fotoğrafı `works/` klasörüne koyun (ör. `works/deniz.jpeg`). Tuvali olabildiğince düz, gün ışığında çekin.
2. `python tools/prepare_images.py` (Pillow ve numpy gerekir: `pip install pillow numpy`).
   Betik duvarı otomatik kırpar; sonuç kusurluysa dosyadaki `MANUAL_BOXES` sözlüğüne elle kırpma kutusu ekleyin.
3. `js/data.js` içindeki `WORKS` listesine bir kayıt ekleyin (`id` = dosya adı, `ratio` = genişlik / yükseklik; betik çıktısında yazar).

Salondaki sıra, listedeki sıradır. Listenin ortasına otomatik olarak bir “Eşik” (bank) duvarı eklenir.

## Yerelde önizleme

```
python -m http.server 8000
```
ardından tarayıcıda `http://localhost:8000`.
