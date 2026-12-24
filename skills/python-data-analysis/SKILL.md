---
name: python-data-analysis
description: >
  Python data analysis stack — pandas / polars / duckdb / numpy / jupyter /
  matplotlib / plotly — exploratory + reproducible workflows. Covers choosing
  the engine, pandas 3 behavior changes, Korean text in charts, KST/UTC handling,
  notebook hygiene. Trigger: pd.read_*, pl.scan_*, duckdb.sql, .groupby/.agg,
  dtype tuning, parquet checkpoint, papermill, nbstripout, plotly/altair charts,
  Korean locale text plotting.
origin: custom
workloads: [python-data]
---

# Python Data Analysis

Behavior below was run on pandas 3.1 and matplotlib 3.11 (2026-12-25).

## Pick the engine

| Situation | Use |
|---|---|
| Fits in memory, or feeds sklearn / statsmodels | pandas |
| Larger than memory, a chain of filters, joins and aggregations | polars, lazy (`scan_*` … `.collect()`) |
| Joins, windows and pivots across files, or against Postgres or S3 | duckdb (`duckdb-patterns`) |

Stay in one engine for a pipeline; each conversion is a copy. DuckDB queries pandas and polars frames in scope by name.

## pandas 3

- **Chained assignment does nothing.** `df["a"][0] = 5` and `sub = df[mask]; sub["a"] = …` leave `df` unchanged (`ChainedAssignmentError` warning). Write once through the parent: `df.loc[mask, "a"] = …`. Defensive `.copy()` is no longer needed.
- **Text columns are `str`, not `object`.** Code that checks `dtype == object` misses them.
- An integer column with a missing value becomes `float64`. Use `Int64`.
- Read with explicit `dtype=` for IDs, codes and money. Inference drops leading zeros and precision.

## Korean text in charts

The default font has no Hangul, so labels come out as boxes. Korean fonts in turn lack the Unicode minus sign.

```python
import matplotlib.pyplot as plt
from matplotlib import font_manager

KOREAN_FONTS = ["Pretendard", "Apple SD Gothic Neo", "AppleGothic", "Malgun Gothic",
                "NanumGothic", "Noto Sans CJK KR", "Noto Sans KR"]
installed = {f.name for f in font_manager.fontManager.ttflist}
font = next((f for f in KOREAN_FONTS if f in installed), None)
if font is None:
    raise RuntimeError("한글 글꼴이 없습니다. Linux: apt-get install -y fonts-nanum 후 matplotlib 캐시를 지우세요.")
plt.rcParams.update({"font.family": font, "axes.unicode_minus": False})
```

- **seaborn's `set_theme()` resets the font.** Call `sns.set_theme(font=font)`, or set the font afterwards.
- plotly: `fig.update_layout(font_family="Pretendard, Noto Sans KR, sans-serif")`. The viewer's machine needs the font.
- Money: `f"{amount:,.0f}원"`. Large axes read better in 만/억 units.

## Time

- Store and compute in UTC with a timezone-aware type; convert to `Asia/Seoul` for display.
- **Daily numbers for Korea need the KST day.** Convert before truncating to a date, or orders from 00:00–09:00 land on the previous day.

## Reproducible work

- `data/raw/` is never edited. Checkpoints go to `data/interim/` as parquet, not pickle.
- Functions live in `src/`; notebooks import them. Number the notebooks in run order.
- **Restart the kernel and run all before reporting a result.** Hidden state is the usual cause of a number nobody can reproduce.
- Strip outputs from git once per repo: `uv add --dev nbstripout && uv run nbstripout --install`. Recurring reports: papermill with parameters.

## Before reporting a number

- State the row count before and after each filter and join. A join that grows the row count has duplicate keys.
- Report an effect size and a confidence interval with any p-value. Welch's t-test (`equal_var=False`) by default.
- Say what was excluded, how missing values were treated, and which period and timezone the numbers cover.
