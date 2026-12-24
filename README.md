# miniPl
Запуск: GitHub Pages или `python -m http.server`, затем http://localhost:8000

    assets/planet/template.png   ваша развёртка (6 лепестков)
    assets/planet/{grass,sand,water,pattern}/*.png   слои расцветок
    assets/manifest.js           список расцветок
    js/                          состояние, 3D-мир, интерфейс

Новая расцветка: нарисуйте на template.png, сохраните PNG с прозрачностью в папку слоя и запустите
`python tools/update_manifest.py`. Файл base.png — стартовый, его можно заменить своим.
Непрозрачные пиксели слоя воды закрыты для жителей.
