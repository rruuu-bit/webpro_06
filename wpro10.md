
# 第10回 Webプログラミング

## 京葉線データベースアプリのページ遷移図

```mermaid
stateDiagram-v2
    [*] --> 一覧

    一覧 : GET /keiyo2
    詳細表示 : GET /keiyo2/:number
    新規登録 : GET /keiyo2/create
    新規登録処理 : POST /keiyo2
    編集 : GET /keiyo2/edit/:number
    更新処理 : POST /keiyo2/update/:number
    削除処理 : GET /keiyo2/delete/:number

    一覧 --> 詳細表示
    詳細表示 --> 一覧
    一覧 --> 新規登録
    新規登録 --> 新規登録処理
    新規登録処理 --> 一覧
    詳細表示 --> 編集
    編集 --> 一覧
    編集 --> 更新処理
    更新処理 --> 一覧
    詳細表示 --> 削除処理
    削除処理 --> 一覧
```

削除機能は詳細表示画面から実行する。
削除処理が完了した後は一覧画面に戻る。
