---
layout: default
title: Curriculum Network｜設計・開発仕様
---
# Curriculum Network｜設計・開発仕様

Version 1.1 — 2027-01-01

[ツール概要・実行例](index.html) ／ [授業準備室](../../index.html)

## 1. 設計原則

既存のMarkdownによる教育資料とJekyllによるサイト構造を維持する．共通部品を一箇所で管理し，科目一覧と各科目ページで再利用する．外部ライブラリに依存せず，HTML・SVG・CSS・JavaScriptで構成する．静的な本文とリンクを残し，動的表示が利用できない環境でも情報へアクセスできるようにする．操作を契機とする動きを採用し，常時アニメーションや過度な視覚刺激を避ける．

## 2. ファイル構成と責務

| 原本 | 責務 |
|---|---|
| [`_includes/course-network.html`](https://github.com/ohshimat/Classroom/blob/main/_includes/course-network.html) | 操作ボタン，SVG領域，凡例，詳細欄，静的リンク，Jekyllのinclude引数 |
| [`assets/js/course-network.js`](https://github.com/ohshimat/Classroom/blob/main/assets/js/course-network.js) | ノード・エッジの定義，座標計算，SVGの生成と更新，選択，ドラッグ，配置変更 |
| [`assets/css/course-network.css`](https://github.com/ohshimat/Classroom/blob/main/assets/css/course-network.css) | レイアウト，配色，線種，選択・フォーカスの表現，ダークモード |
| [`Courses/index.md`](https://github.com/ohshimat/Classroom/blob/main/Courses/index.md) と7科目のMarkdown，Curriculum/CurriculumMap.md | 教育内容の原本，共通部品の呼び出し |
| [`_config.yml`](https://github.com/ohshimat/Classroom/blob/main/_config.yml) | Jekyllのサイト設定，baseurl |

Jekyllのrelative_urlフィルタでサイトのベースパスを反映する．HTML内の静的な科目リンクをJavaScriptがdata-course-idで対応づけて取得し，詳細欄のナビゲーションにも利用する．

## 3. データモデル

JavaScriptの nodes 配列は科目ID，正式名称 name，短い表示名 label，役割 sub，分類 type，概要 summary を持つ．現在は CT-Reading，VR，iCG，iVR，MREAL，Seminar，GraduationResearch の7ノード．

edges 配列の各要素は始点 a，終点 b，分類 type，接続の説明 desc を持つ．現在は15本．

| 分類 | 意味 | 関係 |
|---|---|---|
| sequence | 実装の発展（矢印付き） | iCG→iVR，iVR→MREAL，iCG→MREAL |
| theory | 理論と実践（実線） | VRとiCG・iVR・MREAL |
| research | 研究と実践（破線） | CT-ReadingとVR・iCG・iVR・MREAL |
| crystallization | 学びの結晶化（紫色の矢印） | VR・iCG・iVR・MREAL→Seminar，Seminar→GraduationResearch |

教育内容の関係を表現するデータであり，履修条件の機械的な判定には用いない．

## 4. 処理の流れ

1. DOMの準備後，start() が data-course-network 属性を持つ部品を検出する．
2. init() が current 引数と静的リンクを取得し，SVGのノード・エッジと操作イベントを構築する．
3. size() が部品の幅に応じて座標系とノード寸法を決定する．targets() が配置モードごとの目標座標を返す．
4. render() がノード位置とエッジの経路を描画する．boundary() により線の端点をノードの外縁付近に配置する．一部の線は重なりを減らすため曲線とする．
5. select() が選択状態，関連する線の強調，科目の概要，接続の説明，詳細ページへのリンクを更新する．
6. ドラッグではPointer EventsとSVG座標変換を利用する．移動に応じてノードと線を再描画する．
7. move() が requestAnimationFrame により配置を補間する（560ms，イーズアウト）．動きの軽減設定が有効な場合は即時配置する．

## 5. 状態と表示

- 教育体系配置と円環配置を切り替える．現在の科目 current と選択中の科目を区別する．
- 部品幅540px未満では360×620のSVG座標系，それ以外では720×620を使用する．ResizeObserver（またはresizeイベント）で幅の変化を扱う．
- 個別科目ページでは当該科目を初期選択する．全体ページでは全体表示を初期状態とする．
- Enter / Spaceによる科目選択，フォーカス表示，aria-pressed，aria-liveを実装する．
- 初期化できた場合に動的部品を表示し，静的なリンクを非表示にする．初期化に失敗した場合は静的リンクを残す設計である．

## 6. 現状の制約と発展方向

現在は固定された7科目を対象とする．リンクはdata-course-idで対応づける．教育体系配置ではCT-Readingを大学院科目として別置し，学部の知識・技術・実践経験と学びの結晶化の2レイヤーを背景領域で区別する．科目追加時は targets() の両配置，説明文，ナビゲーションも合わせて更新する．任意数のノードを扱う汎用グラフエンジンではない．配置の永続保存，自動力学配置，ズーム・パンは未実装．全ブラウザにおける互換性やアクセシビリティの網羅的な検証は未実施である．

今後ノード数が増える場合は，データ定義の分離，自動配置などを検討する．既存の動作と教育上の意味を維持し，必要性を確認した上で段階的に導入する．

[更新・検証手順](Maintenance.html) ／ [開発履歴](DevelopmentLog.html) ／ [ツール概要](index.html)
