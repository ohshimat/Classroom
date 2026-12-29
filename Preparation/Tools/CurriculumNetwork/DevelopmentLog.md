---
layout: default
title: Curriculum Network｜開発履歴
---
# Curriculum Network｜開発履歴

[ツール概要・実行例](index.html) ／ [設計・開発仕様](Design.html) ／ [更新・検証手順](Maintenance.html)

## 2026-12-29｜v1.0 初期開発

### 背景

2027年度シラバス改定を経て5科目の教育内容と接続関係をClassroomに整理した．担当教員の提案により，科目別資料ページと各科目のページに動的なネットワークマップを導入した．

### 実装内容

- 5ノード・10エッジの教育内容ネットワーク
- 教育体系配置と円環配置，アニメーション付き切り替え
- マウス・タッチによるノード移動と関係線の更新
- 科目選択，関連接続の強調，詳細説明とページ移動
- 現在の科目の表示，初期選択，リセット，全体表示
- 画面幅への対応，キーボード選択，動きの軽減，静的リンクによる代替
- HTML，CSS，JavaScriptを共通部品として分離し，科目一覧と5科目ページに組み込んだ．

### 主なコミット

| コミット | 内容 |
|---|---|
| [1eb0a804](https://github.com/ohshimat/Classroom/commit/1eb0a80455cc525adc64a336da56191028f503c2) | 共通HTML |
| [cb634a7a](https://github.com/ohshimat/Classroom/commit/cb634a7a29a21bd67eee986d647677d74f8e7f33) | CSS |
| [861bb151](https://github.com/ohshimat/Classroom/commit/861bb151f0c73a5716d928151eb6156d12ce2a2a) | JavaScript |
| [0d054654](https://github.com/ohshimat/Classroom/commit/0d0546542238f89ff6322d634dc37f7b8758a516) | 線の重なりを軽減 |
| [a00bff33](https://github.com/ohshimat/Classroom/commit/a00bff33064ff80037ed282e9df21d727602680a) | 6ページへの組み込み完了時点 |

### 検証記録

| 対象 | 結果 |
|---|---|
| GitHub登録・再取得 | 共通部品3ファイルと対象6ページを確認 |
| JavaScript構文 | 成功 |
| 模擬DOM操作試験 | 全体表示＋5科目の初期状態×部品幅720px・375px，計12ケース成功 |
| 模擬DOM試験の範囲 | ノード・エッジ生成，初期選択，アニメーション，ドラッグ，キーボード選択，詳細リンク，強調，全体表示，リセット，幅変更 |
| GitHub Pages | [初期実装のビルド・デプロイ](https://github.com/ohshimat/Classroom/actions/runs/52535009260) 成功（再確認済み） |
| 公開ページの動作 | 担当教員から動作確認済みとの報告あり（2026-12-29） |

模擬DOM試験はブラウザそのものの描画試験ではない．担当教員が確認したブラウザ・端末・個別操作の詳細は未記録．網羅的な実機互換性試験や教育効果の検証は未実施．

## 2026-12-29｜授業準備室への統合

担当教員の提案により Preparation Room（授業準備室）を設け，Curriculum Networkを最初の教育支援ツールとして登録する．設計・更新手順・検証結果を保存し，共通部品を利用した実行例を設置する．ソースコードの原本は従来の場所に維持する．既存の表示・操作ロジックを変更しない．

## 今後の記録書式

変更日，版，目的，変更箇所，コミット，検証環境，結果，未確認事項を記録する．計画・実装・動作確認を区別する．

[授業準備室](../../index.html)
