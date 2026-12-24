# 開発者向け仕様書

## 1. MCU映画・ドラマ時系列管理システム

ソースコード：[webpro_06](https://github.com/rruuu-bit/webpro_06)

### 1.1 システム概要

本システムは，MCU（Marvel Cinematic Universe）の映画およびドラマの情報を管理するWebアプリケーションである．作品を時系列順，公開順，フェーズ別に表示することができる．また，各作品の詳細情報の表示，新規登録，編集および削除を行うことができる．作品のデータはJavaScriptの配列を用いて管理する．

### 1.2 データ構造

`app_final.js` の配列 `mcu` に，1作品につき1つのオブジェクトを格納する．ドラマはシリーズごとに1作品として扱う．サーバーを再起動すると，追加・編集・削除した内容は失われ，初期データの映画23作品に戻る．

| 変数名 | データ型 | 内容 |
|---|---|---|
| id | number | 作品を識別する固有の番号 |
| title | string | 作品名 |
| type | string | 映画またはドラマ |
| release_year | number | 公開年 |
| release_order | number | 公開順を表す番号 |
| timeline_order | number | 時系列順を表す番号 |
| phase | number | 所属するフェーズ |

### 1.3 ページ遷移図

```mermaid
stateDiagram-v2
    direction TB

    state "一覧表示" as List
    state "詳細表示" as Detail
    state "新規登録画面" as Create
    state "新規登録処理" as Register
    state "編集画面" as Edit
    state "更新処理" as Update
    state "削除確認" as Confirm
    state "削除処理" as Delete

    [*] --> List
    List --> List: 時系列順・公開順・フェーズ別のリンク
    List --> Detail: 作品名のリンク
    List --> Create: 作品を追加
    Create --> Register: 登録
    Register --> List: 登録完了
    Create --> List: キャンセル
    Detail --> List: 作品一覧に戻る
    Detail --> Edit: 作品情報を編集
    Edit --> Update: 更新
    Update --> List: 更新完了
    Edit --> Detail: キャンセル
    Detail --> Confirm: 作品を削除
    Confirm --> Delete: 削除する
    Delete --> List: 削除完了
    Confirm --> Detail: キャンセル
    Confirm --> List: 作品一覧に戻る
```

トップページ（`GET /`）でMCUのリンクを選ぶと一覧を表示する．一覧の「トップページに戻る」でトップページに戻る．登録・更新・削除が成功すると，サーバーは `/mcu` へリダイレクトし，変更後の一覧を時系列順で表示する．

### 1.4 HTTPメソッドとリソース名一覧
| HTTPメソッド | リソース名 | 機能 |
|---|---|---|
| GET | /mcu | 作品一覧表示 |
| GET | /mcu/create | 新規登録画面 |
| POST | /mcu | 新規登録処理 |
| GET | /mcu/:id | 作品詳細表示 |
| GET | /mcu/edit/:id | 編集画面 |
| POST | /mcu/update/:id | 更新処理 |
| GET | /mcu/delete/:id | 削除確認画面 |
| POST | /mcu/delete/:id | 削除処理 |

### 1.5 リソースごとの機能の詳細

#### GET /mcu

`views/mcu_list.ejs` でID，作品名，種別，公開年，フェーズを表示する．作品名のリンクには作品のIDを使う．

- クエリパラメータ：`sort`
- `timeline`，指定なし，その他の値：時系列順（`timeline_order`）の昇順
- `release`：公開順（`release_order`）の昇順
- `phase`：フェーズの昇順．同じフェーズ内では公開順の昇順

配列 `mcu` の各要素を表示用の配列 `data` に入れ，隣り合う作品の順序が逆なら入れ替える操作を繰り返す．元の配列の並びは変わらない．比較する値が同じ場合は元の順序を保つ．

#### GET /mcu/create

`views/mcu_create.ejs` で新規登録フォームを表示する．種別の初期値は「映画」とする．

登録・編集フォームでは，作品名，公開年，公開順，時系列順，フェーズを必須とし，公開順，時系列順，フェーズの最小値を1とする．これらはブラウザ側の入力制限である．サーバーは数値項目を `Number()` で変換する．公開順や時系列順の重複は検査せず，他作品の番号も自動で変更しない．

- パラメータ：なし
- 処理：作品情報を入力するフォームを表示する．
- 表示内容：新規登録画面

#### POST /mcu

新しい作品を登録する．

- 受信データ：作品名，作品種別，公開年，公開順，時系列順，フェーズ
- 処理：現在の最大IDに1を足した値をIDとし，配列の末尾に追加する．空の場合は1から始める．最大IDの作品を削除すると，次の登録でそのIDを再利用する．
- 表示内容：登録後の作品一覧画面

#### GET /mcu/:id

`views/mcu_detail.ejs` に `deleting: false` を渡し，作品の全7項目と編集・削除確認へのリンクを表示する．

- パスパラメータ：`id`
- 処理：IDに対応する作品情報を配列から取得する．
- 表示内容：作品詳細画面

#### GET /mcu/edit/:id

`views/mcu_edit.ejs` で作品の現在の値を表示し，登録済みの種別を選択した状態にする．

- パスパラメータ：`id`
- 処理：IDに対応する作品情報を取得し，入力フォームに現在の情報を表示する．
- 表示内容：編集画面

#### POST /mcu/update/:id

指定された作品のIDを維持し，残りの6項目を更新する．

- パスパラメータ：`id`
- 受信データ：作品名，作品種別，公開年，公開順，時系列順，フェーズ
- 処理：IDに対応する作品情報を入力された内容で更新する．
- 表示内容：更新後の作品一覧画面

#### GET /mcu/delete/:id

`views/mcu_detail.ejs` に `deleting: true` を渡し，対象作品の情報と「削除する」ボタンを表示する．この時点で配列は変更しない．「キャンセル」は対象作品の詳細に戻る．

#### POST /mcu/delete/:id

「削除する」を押すと，URL内のIDから配列の位置を求め，`mcu.splice(index, 1)` で対象の1件を削除する．削除後は残った作品を時系列順に表示する．

### 1.6 IDの検索とエラー処理

`:id` を含む各処理では，`req.params.id` を数値に変換し，`getMcuIndex(id)` で配列内の位置を求める．削除によって配列の位置が変わるため，各作品の `id` と照合する．一致する作品がないときは関数が `-1` を返す．この場合は処理を終了し，HTTP 404と「作品が見つかりません」を返す．

### 1.7 表示に使用する技術と採用理由

MCUの4つのEJSファイルから共通のスタイルシート `/public/final.css` を読み込む．CSSの `:nth-child(even)` は偶数番目の行を選ぶ指定で，長い一覧でも同じ行の作品名と公開年を追いやすくするために使う．`@media` は画面幅などの条件に応じてスタイルを切り替える仕組みで，幅600px以下では表の余白と文字を小さくし，作品名の表示幅を確保する．
