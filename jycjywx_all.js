// Quantumult X / Scripts / jycjywx_all.js
// 单文件合并版: 3 条重写规则共用本文件, 按 $request.url 分支
// 对应 config/info (script-response-body), game-data/save (script-request-body),
// game-data/multi-get (script-response-body)
var url = String(($request && $request.url) || "");
var body = "";

if (typeof $response === "object" && $response !== null && $response.body !== undefined) {
  body = $response.body;
} else if ($request && $request.body !== undefined) {
  body = $request.body;
}

try {
  // 1. config/info: 注入 GM=1, noAD=1; 清零广告次数; 开启 speedUp/modeSwitch
  if (url.indexOf("/common/config/info") !== -1) {
    try {
      var obj = JSON.parse(body);
      if (obj && obj.data && typeof obj.data === "object") {
        var d = obj.data;
        d.GM = 1;
        d.noAD = 1;
        d.startWinFullScreenAd = 0;
        d.spaceWinFullScreenAd = 0;
        d.spaceWinFullScreenAdND = 0;
        d.startLevelWinFullScreenAds = 0;
        d.spaceLevelWinFullScreenAd = 0;
        d.ReplayStartScreenAd = 0;
        d.BackHomeAd = 0;
        d.speedUp = 1;
        d.modeSwitch = 1;
        body = JSON.stringify(obj);
      }
    } catch (e1) {
      if (typeof body === "string") {
        var rules = [
          [/"GM":0/g, '"GM":1,"noAD":1'],
          [/"startWinFullScreenAd":5/g, '"startWinFullScreenAd":0'],
          [/"spaceWinFullScreenAd":1/g, '"spaceWinFullScreenAd":0'],
          [/"spaceWinFullScreenAdND":1/g, '"spaceWinFullScreenAdND":0'],
          [/"startLevelWinFullScreenAds":12/g, '"startLevelWinFullScreenAds":0'],
          [/"spaceLevelWinFullScreenAd":1/g, '"spaceLevelWinFullScreenAd":0'],
          [/"ReplayStartScreenAd":5/g, '"ReplayStartScreenAd":0'],
          [/"BackHomeAd":5/g, '"BackHomeAd":0'],
          [/"speedUp":0/g, '"speedUp":1'],
          [/"modeSwitch":0/g, '"modeSwitch":1']
        ];
        for (var i = 0; i < rules.length; i++) {
          body = body.replace(rules[i][0], rules[i][1]);
        }
      }
      console.log("[jycjywx] config parse fallback:", e1);
    }
  }
  // 2. game-data/save: 仅 cardPiece 回填 999999 (字段顺序无关)
  else if (url.indexOf("/common/game-data/save") !== -1) {
    body = String(body || "");
    var parts = body.split("&");
    var isCardPiece = false;
    for (var a = 0; a < parts.length; a++) {
      if (parts[a].indexOf("d_key=cardPiece") === 0) {
        isCardPiece = true;
        break;
      }
    }
    if (isCardPiece) {
      for (var b = 0; b < parts.length; b++) {
        if (parts[b].indexOf("d_data=") === 0) {
          parts[b] = "d_data=999999";
        }
      }
      body = parts.join("&");
    }
  }
  // 3. game-data/multi-get: 响应 data 缺 noAD 时注入 "noAD":"1"
  else if (url.indexOf("/common/game-data/multi-get") !== -1) {
    try {
      var obj2 = JSON.parse(body);
      if (obj2 && obj2.data && typeof obj2.data === "object" &&
          !Object.prototype.hasOwnProperty.call(obj2.data, "noAD")) {
        obj2.data.noAD = "1";
        body = JSON.stringify(obj2);
      }
    } catch (e2) {
      if (typeof body === "string" && /"data":\{(?![^}]*"noAD")/.test(body)) {
        body = body.replace(/"data":\{(?![^}]*"noAD")/, '"data":{"noAD":"1",');
      }
      console.log("[jycjywx] multiget parse fallback:", e2);
    }
  }
} catch (e) {
  console.log("[jycjywx] script error:", e);
}
$done({ body: body });
