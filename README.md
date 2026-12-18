# Noor-e-Quran

Quran Sharif app (PWA) — Roman English aur Arabic ayat, Urdu aur Roman Urdu tarjuma, ruku-wise marking, ayat-ba-ayat tilawat (audio, 5 qari + optional Urdu tarjuma ki aawaz), namaz ke auqat, masnoon duaein aur Ilm-e-Deen section (Waqiyat-e-Ambiya, Seerat-un-Nabi ﷺ, Waqiyat-e-Sahaba, muzakare ke 14 tafseeli bayan — chhe sifaat, gasht, maghrib ki baat, jamaat ke usool — deen ke faraiz, wuzu, sunnatein).

Live: https://vahab0597-dev.github.io/quran/

## Sources
- Quran text (Uthmani): Tanzil.net (via `quran-json`)
- Roman transliteration: Indo-Pak style (z/s, aa/ii/uu, ' for ain/hamza), generated from the Uthmani text by `tools/translit.js` (run with Node)
- Urdu tarjuma: Fateh Muhammad Jalandhry (Tanzil, via fawazahmed0/quran-api)
- Roman Urdu tarjuma: Maulana Abul A'la Maududi (quranromanurdu.com, via fawazahmed0/quran-api; English glosses in brackets removed)
- Ruku/Para data: `quran-meta` (Indo-Pak, 556 ruku)
- Tilawat audio: Al Quran Cloud CDN (cdn.islamic.network) — ayah audio originally from EveryAyah.com (fallback: everyayah.com); Urdu tarjuma audio: Shamshad Ali Khan (`ur.khan`)
- Namaz times: `adhan` (Karachi method, Hanafi Asr by default)
