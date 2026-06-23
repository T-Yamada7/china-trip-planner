# 🏮 中国旅行プランナー

友人グループ（ホスト + 友人4人、うち1人は上海・復旦大学に留学中）で中国旅行を計画するための Web アプリ。
各メンバーが行きたい都市を選ぶと、**上海を起点**に最適なルートと旅程・予算を提案します。

ステップ式の体験：
**① 都市を知る → ② みんなで選ぶ → ③ 提案・投票 → ④ ルート確認 → ⑤ 予算確認**

## 主な機能

- **都市カード**（8都市）— 各都市の**実写真**（Wikimedia Commons）+ 観光地・名物グルメ・
  移動しやすさ★・予算感¥・友達情報タグ。写真が読めない環境ではグラデーション表示に自動フォールバック
- **中国地図ビジュアル** — 省境入りの中国地図に8都市をプロット。①都市ページでは位置関係を、
  ④ルートページでは上海起点の行程を線で描画。**移動方法ごとに線の色を変える**
  （🚄高鉄=緑 / ✈️飛行機=青 / 🚌バス=橙）。訪問順の番号つき、ホスト延長区間は破線
- **メンバー設定 & 都市投票** — メンバーごとに行きたい都市を選択（上海は全員必須）。
  ホストは「7日以上OK」。**行きたい都市ランキング**を得票バーで可視化
- **プラン提案・投票** — 誰でも自由にルート案を投稿し、いいと思う案に投票（得票順に並ぶ）。
  「おすすめルートを案として追加」でアルゴリズム結果をたたき台にできる
- **端末横断の共有（ルーム）** — URL の `?room=xxxx` を共有すると、メンバー選択・提案・投票が
  **全員のスマホでリアルタイム同期**（約4秒間隔でポーリング）。「招待リンクをコピー」ボタンつき。
  バックエンド（Upstash Redis）未接続時は自動で **localStorage 単独モード**（この端末のみ）に退避
- **ルート最適化**（決定論的アルゴリズム）— 上海起点・地理的な近さ・7日制約で
  「全員参加ルート」と「ホスト単独延長プラン」に自動振り分け。総合スコア付き
- **予算可視化** — 移動/宿泊/食費/観光のカテゴリ別棒グラフ、節約/普通/快適の3モード、
  1人あたり ⇄ 友人合計の切替、航空券は別枠の目安
- **旅のTips** — 友人からのアドバイス（決済・通信・移動・言語・注意・地図・バッテリー）
- **AI推薦コメント**（任意）— Claude Haiku でルートの推薦文を生成（キー未設定でも他機能は動作）

> 写真は Wikimedia Commons（各 CC ライセンス）の画像を `Special:FilePath?width=` でリサイズ配信。
> ルーム共有を有効にすると投票・提案は Upstash Redis に保存され、未設定時は localStorage に保存されます。

## セットアップ

```bash
npm install
npm run dev      # http://localhost:5173（使用中なら自動で 5174… にフォールバック）
```

> 起動時にブラウザが自動で開きます。ポートが埋まっている場合はターミナルに表示される
> 実際の URL（例: `http://localhost:5174/`）を確認してください。

ビルド：

```bash
npm run build    # dist/ に出力
npm run preview
```

## LLM 推薦文（任意）

ルート最適化はアルゴリズムで完結するため、**API キーは無くても全機能が動作**します。
AI推薦コメントを使う場合のみ `ANTHROPIC_API_KEY` を設定してください。

- 使用モデル: `claude-haiku-4-5-20251001`
- 呼び出し: `api/route-suggest.js`（Vercel サーバーレス関数。キーはサーバー側のみ・クライアント非露出）
- キー未設定・エラー時は定型のフォールバック文を返します
- ローカル `npm run dev`（Vite）では `api/` 関数は動かないため、AI推薦は Vercel 上または `vercel dev` でお試しください

```bash
cp .env.example .env   # ANTHROPIC_API_KEY を記入
```

## 端末横断の共有（任意・ルーム同期）

各自のスマホから投票・提案をリアルタイム共有したい場合のみ、KV（Upstash Redis）を接続します。
未設定でも「この端末のみ」モードで動作します。

1. Vercel のプロジェクト → **Storage** タブ → **Marketplace Database Providers** から **Upstash → Redis** を作成・接続
2. 接続すると `KV_REST_API_URL` / `KV_REST_API_TOKEN` が自動でプロジェクトに注入されます
   （Upstash 直契約の場合は `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` でも可）
3. **Redeploy** すると `api/state.js` が有効化され、ヘッダーの状態が「同期中（端末横断）」になります
4. 画面上の **「🔗 招待リンクをコピー」** で出る URL（`?room=xxxx` 付き）をグループに共有 → 全員で同じルームを編集

> 仕組み: ルームごとに 1 つの JSON ドキュメントを KV に保存し、約 4 秒間隔でポーリング同期。
> 投票はサーバー側でトグル適用するため通常の操作では競合しません（極端な同時書き込み時のみ稀に上書きの可能性）。

## デプロイ（Vercel 推奨）

```bash
npm i -g vercel
vercel login
vercel --prod
```

- Vercel ダッシュボードの **Environment Variables** に `ANTHROPIC_API_KEY` を登録
- `api/route-suggest.js` が自動でサーバーレス関数として配信されます

## 構成

```
├── api/
│   ├── route-suggest.js     # LLM 推薦文（任意）
│   └── state.js             # ルーム共有の保存（任意・Upstash Redis）
└── src/
    ├── data/cities.js          # 8都市データ（写真URL + 地理座標 coord + thumb ヘルパー）
    ├── data/routes.js          # 都市間移動グラフ（移動方法ごとの色 MODE_INFO.color）
    ├── data/chinaGeo.js        # 中国省パス + 緯度経度→SVG投影 project()
    ├── lib/optimizer.js        # ルート最適化（上海起点・2-opt・7日制約）
    ├── lib/budget.js           # 予算計算（3モード・カテゴリ別）
    ├── lib/useLocalStorage.js  # localStorage 同期フック
    ├── lib/useSharedRoom.js    # ルーム共有フック（KV同期 ⇄ localStマ退避）
    └── components/             # ChinaMap / CityCard / MemberSetup / ProposalBoard / RoomBar / RoutePlan / BudgetView / TravelTips ほか
```

## メモ

- 移動費・予算はすべて目安です。最新の運賃・予約状況は Trip.com 等でご確認ください。
- 南京大虐殺記念館はセンシティブな歴史の場所のため「任意訪問」として扱っています。
- 8〜9月は繁忙期。人気スポット・高鉄チケットは事前予約を推奨します。

---

*HANDOFF.md の要件をもとに作成。2026年6月時点の情報。*

## Claude session
claude --resume 13e49901-a8a0-47dc-bd78-d7b8a985c1d9