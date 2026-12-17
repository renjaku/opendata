# Renjaku / Open Data

日本の社会保険・雇用保険・源泉徴収に関する公的な書類を構造化データに変換し、API から使いやすい形で提供するためのリポジトリです。

## バージョン別の保守方針

新規利用には `v0.1` を推奨します。

バージョン | 保守状況 | 制度改定への対応
--- | --- | ---
`v0.1` | 保守中（Maintained） | 収録対象の制度改定に合わせて更新します。
`v0.0` | 非推奨（Deprecated） | 既存データの公開は継続しますが、制度改定に伴う更新は行いません。

`v0.0` では、適用期間の終了日が `end: null` のままでも、制度改定後は古い表が選ばれることがあります。
2027 年 1 月分以降の源泉徴収月額表と、2027 年 9 月分以降の厚生年金の標準報酬月額表を参照する場合は、`v0.1` をご利用ください。

## 収録データ

分類 | 内容 | パス例
--- | --- | ---
年金 | 標準報酬月額表 | `public/v0.1/jp/pension/standard-monthly-remuneration-tables/2027-09.yaml`
年金 | 区分（料率） | `public/v0.1/jp/pension/insured-person-types/general.yaml`
健康保険 | 標準報酬月額表 | `public/v0.1/jp/health-insurance/standard-monthly-remuneration-tables/2016-04.yaml`
健康保険 | 保険者（例：協会けんぽ東京、ITS） | `public/v0.1/jp/health-insurance/insurers/kyoukaikenpo-tokyo.yaml`
雇用保険 | 区分（料率） | `public/v0.1/jp/employment-insurance/business-types/general.yaml`
源泉徴収 | 月額表 | `public/v0.1/jp/withholding-tax/monthly-tables/2027-01-01.yaml`

## API

公開 API エンドポイントは `https://opendata.renjaku.co.jp` です。

リポジトリ内のソースファイルは `npm run build` により API リソースとして公開されます。 基本的なルールとして YAML ソースは JSON ファイルに変換されます。

```sh
# 最初に標準報酬月額表の一覧を取得
curl https://opendata.renjaku.co.jp/v0.1/jp/pension/standard-monthly-remuneration-tables.json

# 例として 2027 年 9 月分に適用される表の ID を指定
TARGET=2027-09

# 目当ての月額表を取得
curl https://opendata.renjaku.co.jp/v0.1/jp/pension/standard-monthly-remuneration-tables/$TARGET.json
```

JavaScript の場合:

```javascript
const API_ENDPOINT = 'https://opendata.renjaku.co.jp/v0.1/jp';

async function get(resource) {
  const resp = await fetch(API_ENDPOINT + resource);
  return await resp.json();
}

async function getPensionTable(yearMonth) {
  const tables = await get('/pension/standard-monthly-remuneration-tables.json');
  const table = tables.find(({ start, end }) =>
    start <= yearMonth && (end === undefined || yearMonth < end)
  );
  if (!table) throw new RangeError(`対象年月に該当する表がありません: ${yearMonth}`);
  return get(`/pension/standard-monthly-remuneration-tables/${table.id}.json`);
}

const pensionTable = await getPensionTable('2027-09');
```
