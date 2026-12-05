# AJ Produkty 2.0

Školní prototyp e-shopu pro předmět Interakční design. Vychází z prezentace ProjektID.pptx a z dodaného exportu a HF wireframů z Figmy.

## Spuštění

1. Otevři soubor `index.html` v Chrome nebo Edge.
2. Pro rychlý přístup k funkcím účtu zvol **Účet → Přihlásit se ukázkovým účtem**. Pro ověření registrace použij vlastní fiktivní e-mail a ukázkové heslo s alespoň osmi znaky.

Web používá HTML, CSS a JavaScript. Obrázky, písma a PDF katalog jsou součástí balíčku. Testovací registrace, objednávky, adresy, recenze a poptávky zůstávají v prohlížeči. Platby a vyhledání firmy jsou simulované. Pro čistý průchod stačí otevřít stejné `index.html` v novém anonymním okně.

## Průchod scénáři k obhajobě

| Scénář | Co vyzkoušet | Očekávaný výsledek |
| --- | --- | --- |
| 1. Vyhledání produktu | Zadej `policovy regal LIGHT` nebo `25424` a stiskni Enter. | Výsledky obsahují Policový regál LIGHT. Hledání přijímá i text bez diakritiky. |
| 2. Registrace firmy | Otevři Účet → Vytvořit nový účet. Vyhledej IČ `12345678`. Doplň ukázkové údaje a potvrď registraci. | Formulář předvyplní ukázkovou firmu. Po vytvoření účtu uvidíš její údaje. Krátké IČ či čistě číselné město formulář odmítne. |
| 3. Přidání do košíku | V detailu produktu nastav dva kusy a přidej je do košíku. V košíku množství změň. | Košík ukazuje správný produkt, množství a součet. Položku lze odebrat nebo celý košík vyprázdnit. |
| 4. Poptávka nabídky | V přihlášeném účtu použij v katalogu ikonu srdce. V účtu otevři Nákupní seznam a poptávky → Žádost o nabídku. Zvol službu a odešli žádost. | Boční panel ukáže vybrané produkty a množství. Po odeslání se poptávka objeví v přehledu s číslem. |
| 5. Detail produktu | Otevři Policový regál LIGHT, přepni fotografii a otevři Parametry. | Vidíš fotografie, informace o produktu, počet kusů skladem a vysvětlení nosnosti. Můžeš přidat recenzi a najít ji v záložce Recenze. |
| 6. Filtrování | Otevři Sklad a dílna. Zaškrtni Regály a použij maximální šířku 1200 mm. | Zobrazí se odpovídající výsledky. Filtr lze uložit, vymazat a znovu použít. |
| 7. PDF katalog | V hlavní navigaci nebo menu Produkty otevři Katalogy a klikni na Stáhnout PDF katalog. | Stáhne se místní PDF se sortimentem. Prohlédnout ho lze i v nové kartě. |
| 8. Sledování objednávky | Po přihlášení otevři Účet → Historie objednávek → detail objednávky. | Uvidíš stav, položky a dodací údaje. Ukázkový účet má několik různých stavů. |
| 9. Vytvoření objednávky | Přidej zboží, otevři košík, vyber dodání a platbu. Použij Pokračovat k potvrzení → Ano, opravdu objednat. | Po prvním kroku se ukáže kontrola údajů. Po druhém kroku se objednávka objeví v historii a košík se vyprázdní. |
| 10. Přidání adresy | Otevři Účet → Má nastavení a dodací adresy → Přidat dodací adresu. | Novou adresu najdeš v nastavení a můžeš ji zvolit v pokladně. |

Přepnutí mřížky a seznamu, přepínač DPH a srovnání produktů ověříš přímo v katalogu. Zaškrtni **Přidat ke srovnání** u dvou výrobků a otevři **Srovnání**.

## Soubory

- `index.html` je vstupní stránka.
- `app.js` obsahuje obrazovky, navigaci a funkce prototypu.
- `catalog.js` obsahuje ukázkové produkty z exportu Figmy.
- `style.css` a `fonts.css` obsahují styly a odkazy na lokální fonty.
- `assets/` obsahuje obrázky, písma včetně licencí a PDF katalog.

Produktové fotografie vycházejí z podkladů projektu. Popisy, ceny, firemní údaje a stavy slouží k demonstraci.

## Úvod, vzorové prostory a poptávka na míru

- Úvodní stránka nabízí vstup do e-shopu, přehled vzorových prostor a individuální poptávku.
- Tlačítko **Produkty** otevře celý sortiment. Jednotlivé kategorie jsou dostupné přímo v navigaci.
- Ze vzorového prostoru můžete otevřít související sortiment nebo formulář s předvybraným typem prostoru.
- Formulář na míru ukládá testovací poptávku pouze v prohlížeči a zobrazí její číslo. Cenová nabídka na vybrané produkty zůstává dostupná z nákupního seznamu.
