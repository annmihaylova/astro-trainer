"""
Сверяет числа в ответах задач с расчётом из theory/checks.

    python theory/check.py            все туры
    python theory/check.py Q27S1      один тур

Расчёт кладёт значения в словарь answers: по списку на задачу,
в том же порядке, в каком числовые ответы стоят в её файле.
"""
import contextlib
import importlib
import io
import os
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
CONTENT = ROOT.parent / 'src' / 'content' / 'theory'
NUMBER = re.compile(r'(-?[\d.]+(?:e-?\d+)?)\s*~\s*([\d.]+)(%?)')


def read_answers(path):
    result = []

    for line in path.read_text(encoding='utf-8').splitlines():
        if not line.startswith('@'):
            break

        label, value = re.split(r'\s\|(?:\s|$)', line)[:2]
        found = [NUMBER.fullmatch(part.strip())
                 for part in value.split(' или ')]

        if all(found):
            number, spread, percent = found[0].groups()
            number, spread = float(number), float(spread)
            result.append((label[2:], number,
                           abs(number) * spread / 100 if percent else spread))

    return result


def check(series):
    os.chdir(ROOT / 'checks')

    with contextlib.redirect_stdout(io.StringIO()):
        answers = importlib.import_module(series).answers

    bad = 0

    for path in sorted((CONTENT / series).glob('T*.md')):
        written = read_answers(path)
        computed = answers.get(path.stem, [])

        if len(written) != len(computed):
            print(f'{series} {path.stem}: в файле {len(written)} чисел, '
                  f'в расчёте {len(computed)}')
            bad += 1
            continue

        for (label, number, tolerance), value in zip(written, computed):
            # записанный ответ сам не дальше половины допуска от расчёта
            if abs(number - value) > tolerance / 2 + 1e-12:
                print(f'{series} {path.stem} {label}: '
                      f'{number:g}, расчёт {value:.5g}')
                bad += 1

    print(f'{series}:', 'есть расхождения' if bad else 'всё сходится')

    return bad


if __name__ == '__main__':
    sys.path.insert(0, str(ROOT / 'checks'))
    names = sys.argv[1:] or sorted(
        path.stem for path in (ROOT / 'checks').glob('Q*.py'))
    sys.exit(1 if sum(check(name) for name in names) else 0)
