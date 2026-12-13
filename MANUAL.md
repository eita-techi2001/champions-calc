# Pokemon Champions ダメージ計算ツール 説明書

ポケモン Champions (Regulation M-C) 向けのダメージ計算 Web アプリです。Next.js 16 + React 19 + TypeScript で実装され、内部の計算エンジンには `@smogon/calc` (Gen 9) を採用しています。

---

## 1. 全体アーキテクチャ

```
src/
├── app/                      Next.js App Router のエントリ
│   ├── page.tsx              トップページ（Server Component）
│   ├── layout.tsx            ルートレイアウト
│   ├── actions.ts            Server Actions（種族/技/翻訳 など）
│   └── globals.css           Tailwind v4 のグローバル CSS
│
├── components/               React UI 層
│   ├── DamageCalculator.tsx  画面全体の組み立て（クライアント・コンポーネント）
│   └── damageCalc/
│       ├── useDamageCalculator.tsx 状態・計算・保存の連携
│       ├── useTeamManagement.ts    チーム操作・PokePaste入出力
│       ├── usePokemonStatFields.tsx SP・ランク入力
│       ├── TeamPicker.tsx          チーム選択・作成
│       ├── PokemonEditor.tsx       ポケモン入力フォーム
│       ├── OpponentList.tsx        相手一覧・並べ替え
│       ├── FieldSettings.tsx       環境・サポート設定
│       ├── CalculationResults.tsx  結果タブ・CSV/TSV操作
│       ├── BoxDialogs.tsx          チーム作成・名前変更・入出力ダイアログ
│       ├── AutocompleteInput.tsx   日本語入力対応サジェスト
│       ├── ResultsTable.tsx        結果テーブル（行ポップアップ付き）
│       ├── RowDetailPopup.tsx      ダメージ詳細ダイアログ
│       └── constants.ts            ヘッダー定義・許可アイテムリストなど
│
├── core/                     ドメインロジック
│   ├── calculator.ts         @smogon/calc のラッパー（Champions 仕様補正）
│   ├── lineExplorer.ts       SP（努力値）二分探索：火力ライン・耐久ライン
│   └── translator.ts         英 ⇆ 日本語 双方向辞書
│
├── lib/                      アプリ補助
│   ├── logic.ts              バリアント展開・結果集計（約 2,000 行）
│   ├── pokepaste.ts          PokePaste 形式の import/export
│   └── storage.ts            localStorage 永続化（Box / ユーザー既定値）
│
├── data/                     データ（JSON + TS 定義）
│   ├── pokemon_data_full.json     全種族の種族値・特性・タイプ
│   ├── pokedex_multilang.json     日英ポケモン名
│   ├── moves_multilang.json       日英技名
│   ├── abilities_multilang.json   日英特性名
│   ├── learnsets.json             Showdown 由来の汎用学習技
│   ├── ma_learnsets.json          Champions (M-C) 専用学習技
│   ├── ma_pokemon_database.ts     M-C レギュ用ポケモンDB（メガ込み）
│   ├── meta_pokemons.ts           デフォルト相手リスト（Tera）
│   ├── meta_definitions.ts        M-C 相手リスト
│   ├── mega_definitions.ts        メガシンカ相手
│   ├── z_definitions.ts           Z技ルール相手
│   ├── dynamax_definitions.ts     ダイマックス相手
│   ├── mega_evolutions.ts         メガ後の種族値・タイプ・特性
│   ├── meta_ranking.ts            メタ順位
│   └── ability_branches.ts        天候/フィールド/威嚇 などの特性分岐
│
└── types.ts                  共通の型定義
```

画面の責務ごとにコンポーネントを分け、状態の連携は専用フックにまとめています。

---

## 2. 主要画面・機能（UI）

トップは [src/app/page.tsx](src/app/page.tsx) → [DamageCalculator.tsx](src/components/DamageCalculator.tsx) のみ。タブ単一画面で以下を切り替えます。

### 2-1. タブ
- **攻撃** : 自分 → 相手リストへの一括ダメージ計算
- **耐久** : 相手 → 自分へのダメージ（被弾側からの見方）
- **耐久ライン** : 目標を耐えるための最少 SP（物理/特殊それぞれ）
- **火力ライン** : 確定 OHKO/2HKO/3HKO/4HKO に必要な最少 SP

### 2-2. モード
- **user モード**（自分編集）：自分のポケモンを編集
- **manage モード**（チーム管理）：Box（=チーム）一覧 → 個体詳細編集

### 2-3. ルール (Battle Rule)
[types.ts](src/types.ts) `BattleRule = 'tera' | 'mega' | 'z' | 'dynamax'`

Box ごとにルールが紐付き、UI（テラスタル選択、メガストーン、Z 結晶など）が切り替わります。`mega` を選ぶと種族・学習技・特性が M-C レギュ準拠に絞られます。

### 2-4. Box（チーム）管理
- localStorage に永続化 ([storage.ts](src/lib/storage.ts))
- 既定 Box：`default`(tera)・`mega`・`z`・`dynamax`
- 新規作成・複製・名前変更・削除・PokePaste 一括 import/export 対応

---

## 3. ドメインロジック

### 3-1. SP（Stat Points）システム — Champions 仕様

ポケモン Champions では努力値が SP に再設計されました。本ツールはこれに合わせ:

| 項目 | 旧 EV (SV) | 新 SP (Champions) |
|---|---|---|
| 1 ステあたり上限 | 252 | **32** |
| 合計上限 | 510 | **66** |
| IV | 0–31 可変 | **常に 31**（UI 非表示） |

実装ポイント:
- 型 [`PokemonStats`](src/types.ts#L10) の `evs` フィールドが SP 値（0–32）を保持
- [calculator.ts](src/lib/logic.ts) で `SP × 8 = EV` 相当のステ計算式に変換し、`@smogon/calc` へ橋渡し
- [lineExplorer.ts](src/core/lineExplorer.ts) の二分探索範囲は 0–32
- [pokepaste.ts](src/lib/pokepaste.ts) は import 時に旧 EV（>32）を検出し SP に自動変換、export は `SPs:` ラベル

### 3-2. ダメージ計算 ([core/calculator.ts](src/core/calculator.ts))

`@smogon/calc 0.11.0`（Gen 9 デフォルト、ダイマックスは Gen 8 を併用）を直接呼び出すラッパー。

実装している補正:
- **Z技**：`Z_CRYSTAL_TYPES` で持ち物 → 技タイプに応じた Z 技へ変換
- **ダイマックス / キョダイマックス**：`MAX_MOVE_BY_TYPE` / `GMAX_SPECIES_MOVES`、HP×2 補正
- **メガシンカ**：`mega_evolutions.ts` から種族値・タイプ・特性を上書き
- **多段技**：`FIXED_MULTIHIT_MOVES`（トリプルアクセル等）の固定回数、それ以外は設定可
- **Champions 新特性**：ドラゴンスキン等を手動でパッチ（`@smogon/calc` 未対応のため）
- **タイプ相性ラベル**：4× / 0.25× / 無効を「ばつぐん×2」「いまひとつ×2」「無効」と表示 ([logic.ts](src/lib/logic.ts))

### 3-3. バリアント展開 ([lib/logic.ts](src/lib/logic.ts))

ひとつの相手定義から複数のシナリオへ自動展開します。

- **特性分岐** ([data/ability_branches.ts](src/data/ability_branches.ts))：
  - 天候特性 (`Drought` → 晴れ / なし)
  - フィールド特性 (`Grassy Surge` → グラス / 未発動)
  - 威嚇 (`Intimidate` → 発動 / 未発動)
  - 邪気・古代活性・夸太活性・テラパゴス など
- **テラスタル**：自分・相手それぞれ 2 通り（Tera / 非 Tera）に分岐
- **`forcedField`**：variant 固有の場状態を `MetaPokemonVariant.forcedField` に保持し、計算時に `globalField` にマージ

`CalculationSettings` の `abilityVariantMode` / `teraVariantMode` で発動側・未発動側・両方の表示切り替え可能。

### 3-4. ライン探索 ([core/lineExplorer.ts](src/core/lineExplorer.ts))

- **攻撃ライン (`findOffensiveLine`)**：性格と SP を二分探索し、指定閾値 (OHKO/2HKO/3HKO/4HKO) を満たす最少 SP を返す。攻撃用ステ (`atk` / `spa`) は技分類で自動選択。
- **耐久ライン**：HP + 防御/特防の SP 配分を `hp-bias`（HP 優先）/ `efficient`（最大効率）で探索。`isMaxFallback` で「H32 + 振り切り + 補正性格」でも届かないケースを乱数N発として返却。
- 結果は `LineResult` 型で `description`（"H4 D252 図太い" 風）と `efficientEvs`（比較用）を持ちます。

### 3-5. 翻訳 ([core/translator.ts](src/core/translator.ts))

- 手書きハードコード辞書 + `*_multilang.json` をマージ
- `t(en) → ja` / `toEnglish(ja) → en` / `tType(type)` / `translateText(混合文)`
- 地域フォーム (Alola/Galar/Hisui/Paldea) は dictionary を意図的にスキップし、`t()` 内で動的処理（多言語ファイル側に誤訳が多いため）

### 3-6. PokePaste ([lib/pokepaste.ts](src/lib/pokepaste.ts))

- `parsePokePaste` / `parseMultiplePokePaste`：複数個体の一括 import
- `formatToPokePaste` / `formatMultipleToPokePaste`：チーム全体を出力
- M-A レギュ持ち物のホワイトリストで非合法アイテムを自動 strip
- メガストーン（`-ite` / `ナイト` 接尾辞）を検出してメガ種族を自動補完。`STONE_TO_MEGA` で 1:1 対応

### 3-7. 永続化 ([lib/storage.ts](src/lib/storage.ts))

- キー：`pokemon-damage-calc-boxes`（Box 全体, version 管理）
- キー：`pkd-<Species>`（ユーザー個別既定値）
- 容量超過時はアラート表示

---

## 4. データ取得フロー（Server Actions）

[src/app/actions.ts](src/app/actions.ts) は `'use server'` ファイルで、以下を提供：

| Server Action | 用途 |
|---|---|
| `getAllMoves()` | Gen 9 全技を Champions 風順序でソート（タイプ→分類→威力→名前） |
| `getLearnset(species)` | Showdown 由来の汎用学習技 |
| `getMaLearnset(species)` | M-C レギュの学習技（メガはベース種族を継承） |
| `getAllSpecies()` / `getMaAllSpecies()` | 種族一覧（全体 / M-C） |
| `getPokemonData(species)` / `getMaPokemonData(species)` | 種族値・特性・タイプ |
| `getMetaOpponents()` / `getMegaOpponents()` / `getZOpponents()` / `getDynamaxOpponents()` | ルール別の既定相手 |
| `getTranslationData()` | 日英辞書（種族/技/特性） |
| `calculateCustom(config, globalField, opponents, settings)` | 実際のダメージ計算（`lib/logic.ts` に委譲） |

JSON ファイルはモジュールレベル `jsonCache` で読込み一度きりに最適化されています。

---

## 5. 場の状態 (`GlobalFieldState`)

[types.ts](src/types.ts)

- `weather`：晴れ / 雨 / 砂 / 雪 / 大日照 / 大雨 / 乱気流
- `terrain`：エレキ / グラス / サイコ / ミスト
- `userSide` / `opponentSide`：リフレクター・光の壁・フレンドガード・てだすけ
- `global`：
  - 4 つの邪悪な剣・古代活性 (`isSwordOfRuin` 等)
  - フェアリーオーラ / ダークオーラ / オーラブレイク
  - `isSpreadDamage`：ダブル拡散補正
  - `multiHitCount`：連続技回数
  - `faintedTeammates`：仲間が倒された数（さいごのおくりもの・そうだいしょう用、0–3）

ダイマックス系設定は `CalculationSettings.isDynamaxed` / `isGigantamax`。

---

## 6. 結果テーブル ([components/damageCalc/ResultsTable.tsx](src/components/damageCalc/ResultsTable.tsx))

- 表示制限は 50 件刻みのページング（`hasMore` ボタン）
- 行クリックで [`RowDetailPopup.tsx`](src/components/damageCalc/RowDetailPopup.tsx) に詳細
- ヘッダーは [constants.ts](src/components/damageCalc/constants.ts) で定義:
  - `HEADERS_ATTACK`（攻撃）
  - `HEADERS_DEF_PHYS` / `HEADERS_DEF_SPEC`（耐久 物理/特殊）
  - `HEADERS_OFF_LINE`（火力ライン）
  - `HEADERS_DEF_LINE_PHYS` / `HEADERS_DEF_LINE_SPEC`（耐久ライン）

重複行は `deduplicateResults` / `filterRedundantSameResult` で抑制（[logic.ts](src/lib/logic.ts)）。

---

## 7. セットアップと実行

```bash
npm ci
npm run dev      # 開発サーバ (http://localhost:3000)
npm run build    # 本番ビルド
npm start        # 本番起動
npm run lint     # ESLint（既存の指摘あり）
npm run typecheck # TypeScript
npm test         # データ・保存データ移行の回帰確認
```

- Node 環境変数 `NEXT_PUBLIC_*` は現状未使用
- Next.js 16 / React 19 / Tailwind v4 / TypeScript 5

---

## 8. 拡張時のポイント

| やりたいこと | 触る場所 |
|---|---|
| 新特性の補正を追加 | [core/calculator.ts](src/core/calculator.ts) の "Champions 新特性" 周辺 |
| 新しい特性分岐（天候/状態）を追加 | [data/ability_branches.ts](src/data/ability_branches.ts) |
| デフォルト相手の追加・編集 | [data/meta_definitions.ts](src/data/meta_definitions.ts) ほか各 definitions |
| 翻訳追加・修正 | [core/translator.ts](src/core/translator.ts) の `japaneseDict` |
| メガ種族値の修正 | [data/mega_evolutions.ts](src/data/mega_evolutions.ts) |
| M-A 持ち物の許可リスト変更 | [components/damageCalc/constants.ts](src/components/damageCalc/constants.ts) の `M_A_LEGAL_*` |
| 計算結果テーブルのヘッダー追加 | `constants.ts` の `HEADERS_*` と `logic.ts` の生成箇所 |
| SP/EV 換算式の変更 | [lib/logic.ts](src/lib/logic.ts) の `calcRealStatWithBase`、[core/calculator.ts](src/core/calculator.ts) の SP→EV 変換、[lineExplorer.ts](src/core/lineExplorer.ts) の探索範囲 |

---

## 9. 既知の前提・注意

- 現在の画面は M-C ルール向けです。他ルールは内部実装のみ残しており、ルール選択は非表示です。

- IV は常に 31 固定。UI に出さないだけで内部にもフィールドはありますが定数として扱います。
- メガ種族の学習技は M-A レギュではベース種族の技を継承します（例：Charizard-Mega-X は Charizard の learnset）。例外：`Floette-Mega → Floette-Eternal`、`Meowstic-M-Mega → Meowstic`。
- Terapagos は計算時に `Terapagos-Terastal` に自動置換され、特性「テラスチェンジ」は「テラスシェル」相当として扱われます。
- 多言語ファイル中の地域フォーム翻訳は誤訳が多いため `Alola/Galar/Hisui/Paldea` を含むキーは登録時にフィルタしています。
