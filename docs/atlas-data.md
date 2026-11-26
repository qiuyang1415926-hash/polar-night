# 记忆地图的地图数据

`public/atlas/` 里的文件由 `scripts/build-atlas.mjs` 生成，网页只在需要时载入：

| 文件 | 内容 | 何时载入 |
| --- | --- | --- |
| `world.json` | 陆地、国界（按中国认定的国界）、中国省界与九段线、美国等国家的州界 | 打开地图时 |
| `cn-cities.json` | 中国地级市边界 | 放大到一定程度 |
| `cn-counties.json` | 中国区县边界 | 放大到区县级 |
| `places.json` | 约 2.9 万个地名：中国所有省会、地级市、区县；美国所有建制市镇（含 2023 年人口）；世界其他地区的主要城市（多数有中文名） | 打开地图或后台选地点时 |

## 重新生成

把以下数据下载到同一个目录（例如 `raw/`），然后运行 `node scripts/build-atlas.mjs raw`：

- `cn/100000_full.json` 及每个省的 `cn/<省代码>_full.json`：`https://geo.datav.aliyun.com/areas_v3/bound/<代码>_full.json`
- `cnc/<地级市代码>_full.json`：每个有下辖区县的地级市，同一地址
- `2023_Gaz_place_national.txt`：美国人口普查局 Gazetteer（places，2023）
- `pop.csv`：美国人口普查局 `sub-est2023.csv`（城市人口估计）
- Natural Earth（公有领域）GeoJSON：`ne_50m_land`、`ne_50m_admin_0_countries`、`ne_50m_admin_0_boundary_lines_land`、`ne_50m_admin_1_states_provinces_lines`、`ne_10m_populated_places`，来自 `github.com/nvkelso/natural-earth-vector/geojson/`
