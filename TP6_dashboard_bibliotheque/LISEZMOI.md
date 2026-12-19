# لوحة متابعة مكتبة اقرأ معي · Tableau de bord de la bibliothèque Iqraa Ma3i

<div dir="rtl" lang="ar">

## بالعربية

### ما هي هذه اللوحة؟

موقع من 7 صفحات يعرض: **الملخص**، **الرصيد**، **الاستخدام** (ماذا نشتري)، **الإعارات عبر الزمن**، **الرفوف**، **الفهرس** (البحث عن كتاب)، و**الجودة** (البطاقات التي تحتاج تصحيحا).
تعمل على الحاسوب وعلى الهاتف. كل الملفات محلية: لا تحتاج اللوحة أي مكتبة من الإنترنت.

### تحديث اللوحة بعد تغيير الفهرس (books.csv)

1. **لا تفتحوا** ملف `books.csv` في Excel أو LibreOffice ثم تحفظوه: الجدول يحوّل رقم التصنيف `840.10` إلى `840.1` فيضيع الكتاب. عدّلوا الملف بمحرر نصوص، أو صدّروه من جدولكم بصيغة CSV مع جعل عمود `book_id` «نصا».
2. ضعوا ملف `books.csv` الجديد في مجلد `data/` مكان القديم (الاسم نفسه بالضبط).
3. افتحوا نافذة الأوامر في هذا المجلد، ثم اكتبوا:
   `python mettre_a_jour.py`
   (على ويندوز يمكن أيضا النقر مرتين على `mettre_a_jour.bat`).
4. انتظروا رسالة **TERMINÉ** وقائمة الأرقام الرئيسية. إذا ظهرت رسالة **ÉCHEC**، فلم يتغير شيء في اللوحة: أرسلوا الرسالة إلى من يتابع اللوحة.
5. **للنسخة على الإنترنت:** ارفعوا محتوى مجلد `site/` إلى المستودع على GitHub (أو اسحبوا مجلد `site/data` الجديد إلى المستودع عبر واجهة GitHub)، ثم انتظروا دقيقة أو دقيقتين.
6. افتحوا اللوحة وأعيدوا تحميل الصفحة: كل العناوين والأرقام تُحسب من جديد، دون تعديل أي سطر من البرنامج.

### فتح اللوحة على الحاسوب دون إنترنت

1. افتحوا نافذة الأوامر في مجلد `site/`.
2. اكتبوا: `python -m http.server 8000`
3. افتحوا المتصفح على العنوان: `http://localhost:8000`
   (فتح `index.html` مباشرة بنقرتين لا يكفي: المتصفح يمنع قراءة ملفات البيانات).

### ملاحظات

- **الإعارات** وعدد الكتب في الرفوف في صفحة «الاستخدام» تأتي من ملف `data/categories.csv`، وهي لا تتغير بتغيير `books.csv`. لتحديث الإعارات: استبدلوا ملفات `categories.csv` و`prets-mois.csv` و`prets-jour.csv` و`durees.csv` ثم أعيدوا الخطوات 3 إلى 6.
- تاريخ البيانات المعروض يأتي من `prep.py` (السطر `date_donnees`).
- أسماء معدّي اللوحة في الملف `site/js/config.js`.
- صفحة `site/tests.html` تتحقق من أن البحث يعمل (يجب أن تعرض: كل الاختبارات ناجحة).

</div>

---

## En français

### Ce que c'est

Un site statique de 7 pages, en arabe, de droite à gauche : الملخص (Synthèse), الرصيد (Fonds), الاستخدام (Fonds et usage), الإعارات عبر الزمن (Prêts dans le temps), الرفوف (Rayons), الفهرس (Catalogue), الجودة (Qualité).
Il est fait en React + D3, sans étape de compilation, et tout est local (`site/lib/`, `site/fonts/`) : aucune bibliothèque n'est chargée depuis Internet.

### Mettre à jour après un changement de `books.csv`

1. **N'ouvrez pas** `books.csv` dans un tableur pour l'enregistrer : la cote `840.10` deviendrait `840.1` (376 livres prendraient la cote d'un autre). Modifiez-le avec un éditeur de texte, ou exportez-le en CSV avec la colonne `book_id` au format Texte.
2. Remplacez `data/books.csv` par le nouveau fichier (même nom).
3. Dans ce dossier, lancez : `python mettre_a_jour.py` (sous Windows : double-clic sur `mettre_a_jour.bat`).
   Le script relance `prep.py data dashboard_data`, recopie les 17 tables dans `site/data/` et affiche les chiffres clés.
4. Attendez **TERMINÉ**. En cas d'**ÉCHEC**, le tableau de bord n'est pas modifié ; le message dit ce qui manque.
5. **Version en ligne (GitHub Pages)** : publiez le contenu de `site/` (au minimum le dossier `site/data/`) sur le dépôt, puis attendez une à deux minutes.
6. Rechargez le tableau de bord : tous les titres-phrases et tous les chiffres sont recalculés à l'ouverture, sans retouche de code.

Test fait : 200 lignes supprimées au hasard dans une copie de `books.csv`, puis étapes 2 à 6. Les 7 pages ont suivi (4 047 → 3 847 exemplaires, 64 → 55 titres en 3 exemplaires ou plus, 143 → 137 fiches à vérifier), sans erreur, et `tests.html` est resté à 17 / 17.

### Ouvrir le tableau de bord en local

```
cd site
python -m http.server 8000
```
puis http://localhost:8000. (Un double-clic sur `index.html` ne suffit pas : le navigateur bloque la lecture des CSV en `file://`.)

### Publier sur GitHub Pages

1. Créez un dépôt et envoyez-y le contenu du dossier `site/` (le fichier `index.html` doit être à la racine du dépôt, ou dans `docs/`).
2. Settings › Pages › Deploy from a branch › branche `main`, dossier `/ (root)` (ou `/docs`).
3. Vérifiez le lien dans une fenêtre de navigation privée.

### Organisation des fichiers

| Fichier | Rôle |
|---|---|
| `data/` | fichiers bruts de la bibliothèque (on ne les modifie pas, sauf pour remplacer `books.csv`) |
| `prep.py` | fabrique les 17 tables (fourni avec le TP) |
| `mettre_a_jour.py`, `mettre_a_jour.bat` | la chaîne de mise à jour, en une commande |
| `dashboard_data/` | les 17 tables produites par `prep.py` |
| `site/index.html` | le tableau de bord (`dir="rtl"`, `lang="ar"`) |
| `site/js/app.js` | le composant parent : il tient l'état (`page`, `famille`, `categorie`, `langue`, `saisie`, `survol`) ; les vues le lisent et ne se parlent jamais |
| `site/js/pages/*.js` | une page par fichier |
| `site/js/normaliser.js` | `normaliser()` de `prep.py` réécrite en JavaScript (identique sur les 6 244 titres et auteurs du catalogue) |
| `site/js/donnees.js` | lit les CSV **en texte** (les cotes ne sont jamais converties en nombres) |
| `site/js/config.js` | les noms des auteurs du tableau de bord |
| `site/tests.html` | tests de la recherche et de la normalisation |
| `site/data/` | copie des 17 tables lue par le site |

Données : bibliothèque Iqraa Ma3i, Nouakchott, CC BY 4.0. Police IBM Plex Sans Arabic (SIL Open Font License, `site/fonts/OFL.txt`). React, htm et D3 : licences MIT / ISC.
