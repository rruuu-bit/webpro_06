
"use strict";

const express = require("express");
const app = express();

app.set("view engine", "ejs");
app.use("/public", express.static(__dirname + "/public"));
app.use(express.urlencoded({ extended: true }));

const mcu = [
  { id: 1, title: "アイアンマン", type: "映画", release_year: 2008, release_order: 1, timeline_order: 3, phase: 1 },
  { id: 2, title: "キャプテン・アメリカ／ザ・ファースト・アベンジャー", type: "映画", release_year: 2011, release_order: 5, timeline_order: 1, phase: 1 },
  { id: 3, title: "キャプテン・マーベル", type: "映画", release_year: 2019, release_order: 21, timeline_order: 2, phase: 3 },
  { id: 4, title: "インクレディブル・ハルク", type: "映画", release_year: 2008, release_order: 2, timeline_order: 5, phase: 1 },
  { id: 5, title: "アイアンマン2", type: "映画", release_year: 2010, release_order: 3, timeline_order: 4, phase: 1 },
  { id: 6, title: "マイティ・ソー", type: "映画", release_year: 2011, release_order: 4, timeline_order: 6, phase: 1 },
  { id: 7, title: "アベンジャーズ", type: "映画", release_year: 2012, release_order: 6, timeline_order: 7, phase: 1 },
  { id: 8, title: "アイアンマン3", type: "映画", release_year: 2013, release_order: 7, timeline_order: 9, phase: 2 },
  { id: 9, title: "マイティ・ソー／ダーク・ワールド", type: "映画", release_year: 2013, release_order: 8, timeline_order: 8, phase: 2 },
  { id: 10, title: "キャプテン・アメリカ／ウィンター・ソルジャー", type: "映画", release_year: 2014, release_order: 9, timeline_order: 10, phase: 2 },
  { id: 11, title: "ガーディアンズ・オブ・ギャラクシー", type: "映画", release_year: 2014, release_order: 10, timeline_order: 11, phase: 2 },
  { id: 12, title: "アベンジャーズ／エイジ・オブ・ウルトロン", type: "映画", release_year: 2015, release_order: 11, timeline_order: 13, phase: 2 },
  { id: 13, title: "アントマン", type: "映画", release_year: 2015, release_order: 12, timeline_order: 14, phase: 2 },
  { id: 14, title: "シビル・ウォー／キャプテン・アメリカ", type: "映画", release_year: 2016, release_order: 13, timeline_order: 15, phase: 3 },
  { id: 15, title: "ドクター・ストレンジ", type: "映画", release_year: 2016, release_order: 14, timeline_order: 18, phase: 3 },
  { id: 16, title: "ガーディアンズ・オブ・ギャラクシー：リミックス", type: "映画", release_year: 2017, release_order: 15, timeline_order: 12, phase: 3 },
  { id: 17, title: "スパイダーマン：ホームカミング", type: "映画", release_year: 2017, release_order: 16, timeline_order: 17, phase: 3 },
  { id: 18, title: "マイティ・ソー バトルロイヤル", type: "映画", release_year: 2017, release_order: 17, timeline_order: 19, phase: 3 },
  { id: 19, title: "ブラックパンサー", type: "映画", release_year: 2018, release_order: 18, timeline_order: 16, phase: 3 },
  { id: 20, title: "アベンジャーズ／インフィニティ・ウォー", type: "映画", release_year: 2018, release_order: 19, timeline_order: 21, phase: 3 },
  { id: 21, title: "アントマン＆ワスプ", type: "映画", release_year: 2018, release_order: 20, timeline_order: 20, phase: 3 },
  { id: 22, title: "アベンジャーズ／エンドゲーム", type: "映画", release_year: 2019, release_order: 22, timeline_order: 22, phase: 3 },
  { id: 23, title: "スパイダーマン：ファー・フロム・ホーム", type: "映画", release_year: 2019, release_order: 23, timeline_order: 23, phase: 3 }

];

  // 以下、残りの作品データ


app.get("/", (req, res) => {
  res.render("final_index");
});



// MCUの作品一覧

app.get("/mcu", (req, res) => {
  const sort = req.query.sort;
  const data = [];
  for (let row of mcu) {
    data.push(row);
  }

  // 隣り合う作品を比較し、番号が大きい作品を後ろに移す
  for (let end = data.length - 1; end > 0; end--) {
    for (let i = 0; i < end; i++) {
      const left = data[i];
      const right = data[i + 1];
      let swap = false;

      if (sort === "release") {
        swap = left.release_order > right.release_order;
      } else if (sort === "phase") {
        if (left.phase === right.phase) {
          swap = left.release_order > right.release_order;
        } else {
          swap = left.phase > right.phase;
        }
      } else {
        swap = left.timeline_order > right.timeline_order;
      }

      if (swap) {
        data[i] = right;
        data[i + 1] = left;
      }
    }
  }

  res.render("mcu_list", { data: data });
});


// MCUの新規登録画面
app.get("/mcu/create", (req, res) => {
  res.render("mcu_create");
});

// MCUの新規登録処理
app.post("/mcu", (req, res) => {
  let maxId = 0;
  for (let row of mcu) {
    if (row.id > maxId) {
      maxId = row.id;
    }
  }
  const id = maxId + 1;

  const newData = {
    id: id,
    title: req.body.title,
    type: req.body.type,
    release_year: Number(req.body.release_year),
    release_order: Number(req.body.release_order),
    timeline_order: Number(req.body.timeline_order),
    phase: Number(req.body.phase)
  };

  mcu.push(newData);

  res.redirect("/mcu");
});


// IDに一致する作品の位置を返す
function getMcuIndex(id) {
  for (let i = 0; i < mcu.length; i++) {
    if (mcu[i].id === id) {
      return i;
    }
  }
  return -1;
}

// MCUの作品詳細
app.get("/mcu/:id", (req, res) => {
  const id = Number(req.params.id);
  const index = getMcuIndex(id);

  if (index === -1) {
    return res.status(404).send("作品が見つかりません");
  }

  res.render("mcu_detail", { data: mcu[index], deleting: false });
});
// MCUの編集画面
app.get("/mcu/edit/:id", (req, res) => {
  const id = Number(req.params.id);
  const index = getMcuIndex(id);

  if (index === -1) {
    return res.status(404).send("作品が見つかりません");
  }

  res.render("mcu_edit", { data: mcu[index] });
});

// MCUの更新処理
app.post("/mcu/update/:id", (req, res) => {
  const id = Number(req.params.id);
  const index = getMcuIndex(id);

  if (index === -1) {
    return res.status(404).send("作品が見つかりません");
  }

  const detail = mcu[index];
  detail.title = req.body.title;
  detail.type = req.body.type;
  detail.release_year = Number(req.body.release_year);
  detail.release_order = Number(req.body.release_order);
  detail.timeline_order = Number(req.body.timeline_order);
  detail.phase = Number(req.body.phase);

  res.redirect("/mcu");
});
// MCUの削除確認
app.get("/mcu/delete/:id", (req, res) => {
  const id = Number(req.params.id);
  const index = getMcuIndex(id);

  if (index === -1) {
    return res.status(404).send("作品が見つかりません");
  }

  res.render("mcu_detail", { data: mcu[index], deleting: true });
});

// MCUの削除処理
app.post("/mcu/delete/:id", (req, res) => {
  const id = Number(req.params.id);
  const index = getMcuIndex(id);

  if (index === -1) {
    return res.status(404).send("作品が見つかりません");
  }

  mcu.splice(index, 1);

  res.redirect("/mcu");
});

app.listen(8080, () => {
  console.log("Server started: http://localhost:8080");
});
