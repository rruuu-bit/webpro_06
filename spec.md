# 開発者向け仕様書

## 1. MCU映画・ドラマ時系列管理システム

### 1.1 システム概要
本システムは，MCU（Marvel Cinematic Universe）の映画およびドラマの情報を管理するWebアプリケーションである．作品を時系列順，公開順，フェーズ別に表示することができる．また，各作品の詳細情報の表示，新規登録，編集および削除を行うことができる．作品のデータはJavaScriptの配列を用いて管理する．
### 1.2 データ構造
作品情報はJavaScriptの配列で管理する．配列の各要素は1つの作品を表すオブジェクトとし，以下のデータ項目を持つ
ドラマはシリーズごとに1つとして管理する

| 変数名 | データ型 | 内容 |
|---|---|---|
| id | number | 作品を識別する固有の番号 |
| title | string | 作品名 |
| type | string | 映画またはドラマ |
| release_year | number | 公開年 |
| release_order | number | 公開順を表す番号 |
| timeline_order | 	number | 時系列順を表す番号 |
| phase | 	number | 所属するフェーズ |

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

    state "一覧表示" as List1
    state "一覧表示" as List2
    state "一覧表示" as List3
    state "一覧表示" as List4
    state "詳細表示" as Detail1
    state "詳細表示" as Detail2

    [*] --> List

    List --> List: 表示方法の変更
    List --> Create: 追加ボタン
    List --> Detail: 作品名をクリック

    Create --> Register: 登録ボタン
    Register --> List1: 登録完了
    Create --> List1: キャンセル

    Detail --> List2: 戻る
    Detail --> Edit: 編集ボタン
    Detail --> Confirm: 削除ボタン

    Edit --> Update: 更新ボタン
    Update --> List3: 更新完了
    Edit --> Detail1: キャンセル

    Confirm --> Delete: OK
    Delete --> List4: 削除完了
    Confirm --> Detail2: キャンセル
```

### 1.4 HTTPメソッドとリソース名一覧
| HTTPメソッド | リソース名 | 機能 |
|---|---|---|
| GET | /mcu | 作品一覧表示 |
| GET | /mcu/create | 新規登録画面 |
| POST | /mcu | 新規登録処理 |
| GET | /mcu/:id | 作品詳細表示 |
| GET | /mcu/edit/:id | 編集画面 |
| POST | /mcu/update/:id | 更新処理 |
| GET | /mcu/delete/:id | 削除処理 |
### 1.5 リソースごとの機能の詳細

### 1.5 リソースごとの機能の詳細

#### GET /mcu

作品の一覧を表示する．

- クエリパラメータ：`sort`
- 処理：指定された表示方法に従って作品情報を並べ替える．
- 表示内容：作品一覧画面
- 表示方法が指定されていない場合は時系列順で表示する．

#### GET /mcu/create

作品の新規登録画面を表示する．

- パラメータ：なし
- 処理：作品情報を入力するフォームを表示する．
- 表示内容：新規登録画面

#### POST /mcu

新しい作品を登録する．

- 受信データ：作品名，作品種別，公開年，公開順，時系列順，フェーズ
- 処理：重複しないIDを割り当て，入力された作品情報を配列に追加する．
- 表示内容：登録後の作品一覧画面

#### GET /mcu/:id

指定された作品の詳細情報を表示する．

- パスパラメータ：`id`
- 処理：IDに対応する作品情報を配列から取得する．
- 表示内容：作品詳細画面

#### GET /mcu/edit/:id

指定された作品の編集画面を表示する．

- パスパラメータ：`id`
- 処理：IDに対応する作品情報を取得し，入力フォームに現在の情報を表示する．
- 表示内容：編集画面

#### POST /mcu/update/:id

指定された作品の情報を更新する．

- パスパラメータ：`id`
- 受信データ：作品名，作品種別，公開年，公開順，時系列順，フェーズ
- 処理：IDに対応する作品情報を入力された内容で更新する．
- 表示内容：更新後の作品一覧画面

#### GET /mcu/delete/:id

指定された作品を削除する．

- パスパラメータ：`id`
- 処理：削除確認後，IDに対応する作品情報を配列から削除する．
- 表示内容：削除後の作品一覧画面

