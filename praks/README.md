# Праки: решения практических туров отбора

Здесь решения практических туров квалификационных тестов сборной России
по астрономии за 2023–2027 годы, серии Q23S1–Q27S1. Условия и данные взяты
с [astroedu.ru](https://astroedu.ru/hq/problems/).

## Как запустить

1. Поставить библиотеки:
   ```
   python -m pip install numpy pandas scipy matplotlib astropy jupyter openpyxl
   ```
2. Скачать условия и данные (около 130 МБ, в git они не хранятся):
   ```
   python get_data.py
   ```
3. Открыть нужный ноутбук, например `Q24S1/D1.ipynb`, в Jupyter или VS Code.

## PDF для чтения

`python tools/make_pdf.py` собирает в `pdf/` по файлу на задачу: сначала страницы
условия этой задачи, потом решение. Ноутбук экспортируется так же, как
«Save and Export as → PDF» в Jupyter (через LaTeX), только со шрифтами с кириллицей.
На Mac шрифты берутся из установленного Microsoft Word, на Windows — системные.
Нужны xelatex (MiKTeX или MacTeX), pandoc (`python -m pip install pypandoc_binary`) и `pypdf`.
Папка `pdf/` в git не хранится.

## Что где лежит

- `QxxSy/Dn.ipynb`: готовые решения с графиками.
- `src/`: исходники решений, из них собираются ноутбуки.
- `tools/py2nb.py`: собирает и прогоняет ноутбук из исходника.
- `TEXT_GUIDE.md`: как писать тексты решений.
- `tools/check_text.py`: сравнивает тексты с прошлой версией в git: не изменился ли код,
  не пропали ли числа из ответа, совпадают ли русская и английская версии.
- `tools/apply_text.py`: обновляет ноутбук после правки одного текста. Код не запускается, данные не нужны.
  Если менялся код, нужен `py2nb.py`.
- `tools/make_pdf.py`: делает PDF «условие + решение».
- `tools/build_site.py`: собирает решения для сайта в `public/praks/`.
- `src/cheatsheet.py`: шпаргалка по Python. После правки: `python tools/py2nb.py src/cheatsheet.py cheatsheet.ipynb`,
  потом `python tools/build_site.py cheatsheet`.
- `get_data.py`: скачивает данные в `data/`.

## Английская версия

Английские исходники лежат в `src/en/` под теми же именами. Код в них тот же, переведены
только текст, подписи графиков и `print`. Если меняется русское решение, нужно поправить и английское.

- Ноутбук: `python tools/py2nb.py src/en/Q24S1_D1.py Q24S1/D1.en.ipynb`.
- Q23S3/D3 и Q26S3/D3 рассчитаны на серверы жюри, которые сейчас недоступны. Их английские
  ноутбуки собираются без запуска, с выводом русских: `python tools/reuse_outputs.py Q23S3/D3`.
  Сами решения сервер не вызывают, а считают по имитации с `np.random.seed(0)`, поэтому графики
  с английскими подписями можно перерисовать: прогнать `src/en/…` во временную папку, убедиться,
  что текст вывода совпал, и перенести в `D3.en.ipynb` только картинки.
- Шпаргалка: `python tools/py2nb.py src/en/cheatsheet.py cheatsheet.en.ipynb`.
- Для сайта: `python tools/build_site.py --lang en` (решения) и
  `python tools/build_site.py cheatsheet --lang en`. Всё попадает в `public/praks/en/`.
  Русский `public/praks/index.json` должен быть уже собран: из него берутся официальные названия задач.
