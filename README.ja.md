<div align="center">

# my_harness_for_claude_code

**必要なスキルだけを選んで入れる Claude Code ハーネス**

[![License](https://img.shields.io/github/license/TeiNam/my_harness_for_claude_code)](LICENSE)
![Platform](https://img.shields.io/badge/platform-macOS%20%7C%20Linux%20%7C%20Windows-555)

![Claude Code](https://img.shields.io/badge/Claude%20Code-D97757?logo=claude&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-%3E%3D22-5FA04E?logo=nodedotjs&logoColor=white)

[![Buy Me A Coffee](https://img.shields.io/badge/Buy%20Me%20A%20Coffee-FFDD00?logo=buy-me-a-coffee&logoColor=black)](https://buymeacoffee.com/teinam)

[Quick Start](#quick-start) · [収録内容](#収録内容) · [作業の流れ](#作業の流れ) · [コマンド](#よく使うコマンド) · [ドキュメント](#ドキュメント)

[English](README.md) · [한국어](README.ko.md) · **日本語**

<img src="docs/assets/demo.gif" alt="install.sh のメニューで開発とデータを選ぶとアセットがリンクされ、check-drift が差分 0 件を確認するターミナル画面" width="800">

</div>

Claude Code に追加するエージェント、スキル、スラッシュコマンド、フック、ルールのセットです。メニューで自分の作業を選ぶと、
その作業に必要なものだけが `~/.claude/` にリンクされます。Python・Rust・TypeScript の開発、AWS・Bedrock、
データ、文章作成を行き来する個人の作業に合わせて調整しています。

エージェントをワークツリーごとに並列で動かす [Orca](https://github.com/stablyai/orca) と、ログイン済みのブラウザーを共有する [ego-browser](https://github.com/citrolabs/ego-lite) に最適化しています。どちらもなくても動作します。

> [!IMPORTANT]
> 韓国語話者向けに作っています。インストールメニューと多くのスキルは韓国語で、必ず入るルールによって
> Claude は韓国語で答えます。無効にするには、インストール後に
> `~/.claude/rules/_harness/common/korean-language.md` を削除してください。

## 特長

- **選んだものだけが入る。** MongoDB だけを選べば、DynamoDB のガイドは入りません。
- **編集がすぐ反映される。** コピーではなくシンボリックリンクなので、リポジトリの変更がそのまま使われます。
- **危険な git コマンドだけを止める。** フックは 2 つだけです。コミットやプッシュの検査を飛ばすコマンドを止め、`main` へのプッシュは事前に確認します。
- **2 つのモデルが別々にレビューする。** `/cross-review` は同じ変更を Claude と Codex に読ませ、結果を突き合わせます。
- **高価なモデルは必要な場面だけで使う。** エージェントごとに、作業に合ったモデルを割り当てています。
- **既存の設定を守る。** フックの統合時に他のツールのフックはそのまま残し、`settings.json` をバックアップします。

## Quick Start

Node.js 22 以降と [Claude Code](https://code.claude.com/docs) が必要です。`~/.claude` フォルダーが先に存在している必要があります。

```bash
git clone https://github.com/TeiNam/my_harness_for_claude_code.git
cd my_harness_for_claude_code
./install.sh
```

メニューでは `space` で選び、`enter` で進みます。終わったら結果を確認します。

```bash
npm run check-drift
```

`No drift` と表示されれば成功です。次の Claude Code セッションからスキルとコマンドが使えます。

新しいバージョンに上げるときは次のコマンドだけで済みます。リポジトリを取得し、最初に選んだワークロードのままメニューなしで更新します（macOS・Linux）。

```bash
npm run update
```

> [!NOTE]
> リンクで入るため、クローンしたフォルダーを移動または削除すると動かなくなります。先に `./install.sh --uninstall` で削除してください。

<details>
<summary><b>メニューを使わないインストール · Windows · アンインストール</b></summary>

```bash
./install.sh --dry-run --all             # 変更せずに確認
./install.sh --dev=frontend,python       # フロントエンド + Python バックエンド
./install.sh --cloud=infra --ai=llm      # AWS インフラ + LLM
./install.sh --all --with-hooks          # すべて + フック
./install.sh --uninstall                 # アンインストール
```

Windows では開発者モードまたは管理者権限が必要です。

```powershell
.\install.ps1
```

すべてのフラグと環境変数は [docs/install-menu.md](docs/install-menu.md)(韓国語)にあります。

</details>

## 収録内容

| 種類 | 数 | 内容 |
|---|---:|---|
| [スキル](docs/harness-assets.md) | 62 | FastAPI、Rust、React・Vite、Obsidian プラグイン、AWS・Bedrock、DuckDB・MongoDB、技術文書、スライド、LinkedIn 投稿 |
| [コマンド](docs/COMMAND-REGISTRY.json) | 24 | 計画、レビュー、ビルド修正、セッション保存、学びの記録 |
| [エージェント](docs/harness-assets.md) | 10 | コードレビュー 2、調査 3、技術文書 5 |
| [ルール](docs/rules-reference/README.md) | 8 | 常に読み込む共通 4、該当言語のファイルを扱うときだけ読み込む 4 |
| [フック](hooks/README.md) | 2 | git の検査、サブエージェントへの指示 |
| [MCP](mcp-configs/README.md) | 5 | ウェブ検索 2 種、AWS ドキュメント、Obsidian、Terraform。1 つの Docker プロキシにまとめて実行(任意) |

## 作業の流れ

<p align="center">
  <img src="docs/assets/workflow.ja.svg" alt="作業を依頼すると Claude Code が計画を立て、自分が承認すると実装する。Claude と Codex が別々にレビューし、指摘があれば修正して実装に戻る。合格すると git チェックを経て PR とマージに進み、最後に学びを保存する" width="640">
</p>

計画を承認するまで実装は始まりません。指摘を直したら、もう一度レビューします。git チェックは、フックも入れた場合に動作します。

## よく使うコマンド

| やりたいこと | コマンド |
|---|---|
| 作業を始める | `/plan`, `/feature-dev` |
| コードレビュー | `/cross-review`(PR 番号も指定可) |
| ビルド・テスト | `/build-fix`, `/rust-test`, `/test-coverage` |
| 整理・点検 | `/refactor-clean`, `/security-scan`, `/quality-gate` |
| 学びを残す | `/lessons`, `/learn`, `/skill-create` |
| セッションの再開 | `/save-session`, `/resume-session`, `/checkpoint` |

`/cross-review` で Codex を使うには、[codex プラグイン](docs/plugin.md)を別途インストールしてください。

## モデルの使い分け

すべての作業を Opus で実行し、effort だけを変えます。単純な作業は `high`、それ以外は `xhigh` です。

| 任せる作業 | モデル | effort |
|---|---|---|
| コーディング、設計、原因調査、文章作成 | Opus 5.6 | `xhigh` |
| コードレビュー | Opus 5.6 + Codex | `xhigh` |
| 検索、ドキュメント確認、機械的な編集 | Opus 5.6 | `high` |
| Opus で解けなかった問題、複数エージェントの指揮 | Fable 5.2 | `high` |

詳しい基準は [model-routing.md](docs/rules-reference/model-routing.md) にあります。

## ドキュメント

ほとんどが韓国語です。

- [インストールメニュー・フラグ・環境変数](docs/install-menu.md)
- [スキル・エージェント一覧と Bedrock の作業手順](docs/harness-assets.md)
- [一緒に使うプラグイン](docs/plugin.md)
- [MCP プロキシと API キー](mcp-configs/README.md)
- [フックの方針](docs/hooks-policy.md) · [セキュリティメモ](SECURITY.md)

## コントリビュート

個人用のハーネスなので、構成は頻繁に変わります。フォークして必要な部分だけ使うことをおすすめします。
テストとコードスタイルは [CONTRIBUTING.md](CONTRIBUTING.md) にあります。

## ライセンス

[MIT](LICENSE)。他のプロジェクトから取り込んだスキルは、各フォルダーのライセンスに従います。
