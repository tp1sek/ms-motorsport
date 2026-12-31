# MS Motorsport úkolovník

Dílenský úkolovník autoservisu. Ukázková verze se smyšlenými zakázkami, data zůstávají jen v prohlížeči.

- `public/index.html`: celá aplikace
- `api/vin.js`: načte údaje vozidla podle VIN z registru Ministerstva dopravy (dataovozidlech.cz)

## Nastavení na Vercelu

Proměnná prostředí `DATAOVOZIDLECH_API_KEY` obsahuje klíč k registru. Klíč nikdy nepatří do repozitáře.
Bez klíče aplikace funguje, jen tlačítko Načíst VIN oznámí, že klíč chybí.
