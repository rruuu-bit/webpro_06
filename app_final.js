
"use strict";

const express = require("express");
const app = express();

app.set("view engine", "ejs");
app.use("/public", express.static(__dirname + "/public"));
app.use(express.urlencoded({ extended: true }));

// 作品名・選手名・人物名の前後の空白を取り除く
function readName(value) {
  if (typeof value != "string") {
    return "";
  }
  return value.trim();
}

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

// 起動時にだけ初期作品の最大IDを調べる
let nextMcuId = 1;
for (let row of mcu) {
  if (row.id >= nextMcuId) {
    nextMcuId = row.id + 1;
  }
}

app.get("/", (req, res) => {
  res.render("final_index");
});



// MCUの作品一覧

app.get("/mcu", (req, res) => {
  let sort = "timeline";
  if (typeof req.query.sort == "string") {
    sort = req.query.sort;
  }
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

      if (sort == "release") {
        swap = left.release_order > right.release_order;
      } else if (sort == "phase") {
        if (left.phase == right.phase) {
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
  const title = readName(req.body.title);
  if (title == "") {
    return res.status(400).send("作品名を入力してください。");
  }

  const newData = {
    id: nextMcuId,
    title: title,
    type: req.body.type,
    release_year: Number(req.body.release_year),
    release_order: Number(req.body.release_order),
    timeline_order: Number(req.body.timeline_order),
    phase: Number(req.body.phase)
  };

  mcu.push(newData);
  nextMcuId = nextMcuId + 1;

  res.redirect("/mcu");
});


// IDに一致する作品の位置を返す
function getMcuIndex(id) {
  for (let i = 0; i < mcu.length; i++) {
    if (mcu[i].id == id) {
      return i;
    }
  }
  return -1;
}

// MCUの作品詳細
app.get("/mcu/:id", (req, res) => {
  const id = Number(req.params.id);
  const index = getMcuIndex(id);

  if (index == -1) {
    return res.status(404).send("作品が見つかりません");
  }

  res.render("mcu_detail", { data: mcu[index], deleting: false });
});
// MCUの編集画面
app.get("/mcu/edit/:id", (req, res) => {
  const id = Number(req.params.id);
  const index = getMcuIndex(id);

  if (index == -1) {
    return res.status(404).send("作品が見つかりません");
  }

  res.render("mcu_edit", { data: mcu[index] });
});

// MCUの更新処理
app.post("/mcu/update/:id", (req, res) => {
  const id = Number(req.params.id);
  const index = getMcuIndex(id);

  if (index == -1) {
    return res.status(404).send("作品が見つかりません");
  }

  const title = readName(req.body.title);
  if (title == "") {
    return res.status(400).send("作品名を入力してください。");
  }

  const detail = mcu[index];
  detail.title = title;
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

  if (index == -1) {
    return res.status(404).send("作品が見つかりません");
  }

  res.render("mcu_detail", { data: mcu[index], deleting: true });
});

// MCUの削除処理
app.post("/mcu/delete/:id", (req, res) => {
  const id = Number(req.params.id);
  const index = getMcuIndex(id);

  if (index == -1) {
    return res.status(404).send("作品が見つかりません");
  }

  mcu.splice(index, 1);

  res.redirect("/mcu");
});

// NBAの選手とシーズン成績
const players = [];
let nextPlayerId = 1;
const seasons = [];
const stats = [
  { key: "pts", label: "得点", code: "PTS" },
  { key: "reb", label: "リバウンド", code: "REB" },
  { key: "ast", label: "アシスト", code: "AST" },
  { key: "stl", label: "スティール", code: "STL" },
  { key: "blk", label: "ブロック", code: "BLK" },
  { key: "fg3m", label: "3ポイントシュート成功数", code: "3PM" }
];

function nbaError(res, status, message) {
  res.status(status).render("nba_error", { message: message });
}

function getPlayer(id) {
  for (let player of players) {
    if (player.id == Number(id)) {
      return player;
    }
  }
  return false;
}

function getSeasonIndex(id, year) {
  for (let i = 0; i < seasons.length; i++) {
    if (seasons[i].player_id == id) {
      if (seasons[i].year == year) {
        return i;
      }
    }
  }
  return -1;
}

// 数字だけで書かれた整数を確認する
function validNumber(value, minimum) {
  if (typeof value != "string") {
    return false;
  }
  if (value == "") {
    return false;
  }
  for (let digit of value) {
    if (digit < "0") {
      return false;
    }
    if (digit > "9") {
      return false;
    }
  }
  // JavaScriptで整数を1ずつ正確に区別できる上限
  const maxInteger = 9007199254740991;
  const number = Number(value);
  if (number < minimum) {
    return false;
  }
  return number <= maxInteger;
}

// 隣同士を比べて並べ替える．同じ値なら元の順序を保つ
function sortNbaRows(rows, order) {
  for (let end = rows.length - 1; end > 0; end--) {
    for (let i = 0; i < end; i++) {
      const left = rows[i];
      const right = rows[i + 1];
      let swap = false;
      if (order == "total") {
        swap = left.total < right.total;
      } else if (order == "start") {
        swap = left.start < right.start;
      } else if (order == "year") {
        swap = left.year > right.year;
      }
      if (swap) {
        rows[i] = right;
        rows[i + 1] = left;
      }
    }
  }
}

// 年代内に出場記録がある選手だけを集計する
function makeRanking(decade, key) {
  const rows = [];
  for (let player of players) {
    let total = 0;
    let played = false;
    for (let season of seasons) {
      if (season.player_id == player.id) {
        if (season.year >= decade) {
          if (season.year < decade + 10) {
            if (key == "pts") {
              total = total + season.pts;
            } else if (key == "reb") {
              total = total + season.reb;
            } else if (key == "ast") {
              total = total + season.ast;
            } else if (key == "stl") {
              total = total + season.stl;
            } else if (key == "blk") {
              total = total + season.blk;
            } else if (key == "fg3m") {
              total = total + season.fg3m;
            }
            played = true;
          }
        }
      }
    }
    if (played) {
      rows.push({ id: player.id, name: player.name, total: total });
    }
  }

  // 選手はID順に登録されているので，同点のときは入れ替えない
  sortNbaRows(rows, "total");
  for (let i = 0; i < rows.length; i++) {
    rows[i].rank = i + 1;
    if (i > 0) {
      if (rows[i].total == rows[i - 1].total) {
        rows[i].rank = rows[i - 1].rank;
      }
    }
  }
  return rows;
}

// 開始年の一の位を引く．2019年なら2019 - 9で2010年代になる
function getDecade(year) {
  let lastDigit = 0;
  for (let digit of "" + year) {
    lastDigit = Number(digit);
  }
  return year - lastDigit;
}

app.get("/nba", (req, res) => {
  const decades = [];
  for (let season of seasons) {
    const start = getDecade(season.year);
    let registered = false;
    for (let decade of decades) {
      if (decade.start == start) {
        registered = true;
      }
    }
    if (registered == false) {
      decades.push({ start: start });
    }
  }
  sortNbaRows(decades, "start");
  let decade = 0;
  if (decades.length > 0) {
    decade = decades[0].start;
  }
  if (typeof req.query.decade != "undefined") {
    if (validNumber(req.query.decade, 0) == false) {
      return nbaError(res, 400, "年代には2010のように10の倍数を指定してください。");
    }
    if (getDecade(Number(req.query.decade)) != Number(req.query.decade)) {
      return nbaError(res, 400, "年代には2010のように10の倍数を指定してください。");
    }
    decade = Number(req.query.decade);
  }
  let selected = stats[0];
  if (typeof req.query.stat != "undefined") {
    if (typeof req.query.stat != "string") {
      return nbaError(res, 400, "成績項目は一覧の6項目から選んでください。");
    }
    let found = false;
    for (let stat of stats) {
      if (stat.key == req.query.stat) {
        selected = stat;
        found = true;
      }
    }
    if (found == false) {
      return nbaError(res, 400, "成績項目は一覧の6項目から選んでください。");
    }
  }
  res.render("nba_ranking", {
    decades: decades, decade: decade, stats: stats, selected: selected,
    rows: makeRanking(decade, selected.key)
  });
});

// 選手情報
app.get("/nba/players", (req, res) => {
  res.render("nba_players", { players: players });
});

app.get("/nba/create", (req, res) => {
  res.render("nba_player", { player: false });
});

app.post("/nba", (req, res) => {
  const name = readName(req.body.name);
  if (name == "") {
    return nbaError(res, 400, "選手名を入力してください。");
  }
  players.push({ id: nextPlayerId, name: name });
  nextPlayerId = nextPlayerId + 1;
  res.redirect("/nba/players");
});

// 正の数と0を四捨五入する
function roundNbaNumber(value) {
  const fraction = value % 1;
  const integer = value - fraction;
  if (fraction >= 0.5) {
    return integer + 1;
  }
  return integer;
}

// 10倍して四捨五入し，整数部分と小数部分を分けて表示する
function nbaAverage(total, games) {
  const average = roundNbaNumber(total * 10 / games) / 10;
  const fraction = average % 1;
  const integer = average - fraction;
  const digit = roundNbaNumber(fraction * 10);
  return integer + "." + digit;
}

// 全シーズンを開始年の古い順に並べる
function playerSeasons(id) {
  const rows = [];
  for (let season of seasons) {
    if (season.player_id == id) {
      rows.push(season);
    }
  }
  sortNbaRows(rows, "year");
  return rows;
}

app.get("/nba/:id", (req, res) => {
  const player = getPlayer(req.params.id);
  if (player == false) {
    return nbaError(res, 404, "選手が見つかりません。");
  }
  res.render("nba_detail", { player: player, rows: playerSeasons(player.id), stats: stats, average: nbaAverage });
});

app.get("/nba/edit/:id", (req, res) => {
  const player = getPlayer(req.params.id);
  if (player == false) {
    return nbaError(res, 404, "選手が見つかりません。");
  }
  res.render("nba_player", { player: player });
});

app.post("/nba/update/:id", (req, res) => {
  const player = getPlayer(req.params.id);
  if (player == false) {
    return nbaError(res, 404, "選手が見つかりません。");
  }
  const name = readName(req.body.name);
  if (name == "") {
    return nbaError(res, 400, "選手名を入力してください。");
  }
  player.name = name;
  res.redirect("/nba/" + player.id);
});

app.get("/nba/delete/:id", (req, res) => {
  const player = getPlayer(req.params.id);
  if (player == false) {
    return nbaError(res, 404, "選手が見つかりません。");
  }
  res.render("nba_delete", { player: player, count: playerSeasons(player.id).length, season: false });
});

app.post("/nba/delete/:id", (req, res) => {
  const player = getPlayer(req.params.id);
  if (player == false) {
    return nbaError(res, 404, "選手が見つかりません。");
  }
  // 削除で位置がずれるので後ろから調べる
  for (let i = seasons.length - 1; i >= 0; i--) {
    if (seasons[i].player_id == player.id) {
      seasons.splice(i, 1);
    }
  }
  for (let i = 0; i < players.length; i++) {
    if (players[i].id == player.id) {
      players.splice(i, 1);
      return res.redirect("/nba/players");
    }
  }
});

// シーズン成績の登録・編集
app.get("/nba/:id/seasons/create", (req, res) => {
  const player = getPlayer(req.params.id);
  if (player == false) {
    return nbaError(res, 404, "選手が見つかりません。");
  }
  res.render("nba_season", { player: player, season: false });
});

app.get("/nba/:id/seasons/edit/:year", (req, res) => {
  const player = getPlayer(req.params.id);
  const index = getSeasonIndex(Number(req.params.id), Number(req.params.year));
  if (player == false) {
    return nbaError(res, 404, "対象のシーズン成績が見つかりません。");
  }
  if (index == -1) {
    return nbaError(res, 404, "対象のシーズン成績が見つかりません。");
  }
  res.render("nba_season", { player: player, season: seasons[index] });
});

// 新規登録は -1，更新は変更前の配列の位置を渡す
function saveSeason(req, res, index) {
  const id = Number(req.params.id);
  if (getPlayer(id) == false) {
    return nbaError(res, 404, "選手が見つかりません。");
  }
  if (validNumber(req.body.year, 1) == false) {
    return nbaError(res, 400, "開始年は1以上の整数で入力してください。");
  }
  if (validNumber(req.body.games, 1) == false) {
    return nbaError(res, 400, "出場試合数は1以上の整数で入力してください。");
  }
  const year = Number(req.body.year);
  const duplicate = getSeasonIndex(id, year);
  if (duplicate != -1) {
    if (duplicate != index) {
      return nbaError(res, 400, "この選手の指定した開始年の成績は登録済みです。");
    }
  }

  if (validNumber(req.body.pts, 0) == false) {
    return nbaError(res, 400, "得点は0以上の整数で入力してください。");
  }
  if (validNumber(req.body.reb, 0) == false) {
    return nbaError(res, 400, "リバウンドは0以上の整数で入力してください。");
  }
  if (validNumber(req.body.ast, 0) == false) {
    return nbaError(res, 400, "アシストは0以上の整数で入力してください。");
  }
  if (validNumber(req.body.stl, 0) == false) {
    return nbaError(res, 400, "スティールは0以上の整数で入力してください。");
  }
  if (validNumber(req.body.blk, 0) == false) {
    return nbaError(res, 400, "ブロックは0以上の整数で入力してください。");
  }
  if (validNumber(req.body.fg3m, 0) == false) {
    return nbaError(res, 400, "3ポイントシュート成功数は0以上の整数で入力してください。");
  }

  const record = {
    player_id: id,
    year: year,
    games: Number(req.body.games),
    pts: Number(req.body.pts),
    reb: Number(req.body.reb),
    ast: Number(req.body.ast),
    stl: Number(req.body.stl),
    blk: Number(req.body.blk),
    fg3m: Number(req.body.fg3m)
  };

  if (index == -1) {
    seasons.push(record);
  } else {
    seasons[index] = record;
  }
  res.redirect("/nba/" + id);
}

app.post("/nba/:id/seasons", (req, res) => {
  saveSeason(req, res, -1);
});

app.post("/nba/:id/seasons/update/:year", (req, res) => {
  const index = getSeasonIndex(Number(req.params.id), Number(req.params.year));
  if (index == -1) {
    return nbaError(res, 404, "対象のシーズン成績が見つかりません。");
  }
  saveSeason(req, res, index);
});

// シーズン成績の削除
app.get("/nba/:id/seasons/delete/:year", (req, res) => {
  const player = getPlayer(req.params.id);
  const index = getSeasonIndex(Number(req.params.id), Number(req.params.year));
  if (player == false) {
    return nbaError(res, 404, "対象のシーズン成績が見つかりません。");
  }
  if (index == -1) {
    return nbaError(res, 404, "対象のシーズン成績が見つかりません。");
  }
  res.render("nba_delete", { player: player, season: seasons[index] });
});

app.post("/nba/:id/seasons/delete/:year", (req, res) => {
  const id = Number(req.params.id);
  const index = getSeasonIndex(id, Number(req.params.year));
  if (index == -1) {
    return nbaError(res, 404, "対象のシーズン成績が見つかりません。");
  }
  seasons.splice(index, 1);
  res.redirect("/nba/" + id);
});

// VIVANTの登場人物
const characters = [];
let nextCharacterId = 1;

function getCharacterIndex(id) {
  for (let i = 0; i < characters.length; i++) {
    if (characters[i].id == id) {
      return i;
    }
  }
  return -1;
}

app.get("/vivant", (req, res) => {
  res.render("vivant_list", { characters: characters });
});

app.get("/vivant/create", (req, res) => {
  res.render("vivant_create");
});

app.post("/vivant", (req, res) => {
  const name = readName(req.body.name);
  if (name == "") {
    return res.status(400).send("人物名を入力してください。");
  }

  characters.push({
    id: nextCharacterId,
    name: name,
    actor: req.body.actor,
    affiliation: req.body.affiliation,
    description: req.body.description
  });
  nextCharacterId = nextCharacterId + 1;
  res.redirect("/vivant");
});

app.get("/vivant/:id", (req, res) => {
  const id = Number(req.params.id);
  const index = getCharacterIndex(id);
  if (index == -1) {
    return res.status(404).send("登場人物が見つかりません");
  }

  res.render("vivant_detail", { character: characters[index] });
});

app.get("/vivant/edit/:id", (req, res) => {
  const id = Number(req.params.id);
  const index = getCharacterIndex(id);
  if (index == -1) {
    return res.status(404).send("登場人物が見つかりません");
  }

  res.render("vivant_edit", { character: characters[index] });
});

app.post("/vivant/update/:id", (req, res) => {
  const id = Number(req.params.id);
  const index = getCharacterIndex(id);
  if (index == -1) {
    return res.status(404).send("登場人物が見つかりません");
  }

  const name = readName(req.body.name);
  if (name == "") {
    return res.status(400).send("人物名を入力してください。");
  }

  const character = characters[index];
  character.name = name;
  character.actor = req.body.actor;
  character.affiliation = req.body.affiliation;
  character.description = req.body.description;
  res.redirect("/vivant");
});

app.get("/vivant/delete/:id", (req, res) => {
  const id = Number(req.params.id);
  const index = getCharacterIndex(id);
  if (index == -1) {
    return res.status(404).send("登場人物が見つかりません");
  }

  res.render("vivant_delete", { character: characters[index] });
});

app.post("/vivant/delete/:id", (req, res) => {
  const id = Number(req.params.id);
  const index = getCharacterIndex(id);
  if (index == -1) {
    return res.status(404).send("登場人物が見つかりません");
  }

  characters.splice(index, 1);
  res.redirect("/vivant");
});

app.listen(8080, () => {
  console.log("Server started: http://localhost:8080");
});
