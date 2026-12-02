# PMP 学習ロードマップ

日本語のPMP学習管理アプリです。2026年7月版の[PMI試験内容概要（ECO）](https://www.pmi.org/certifications/project-management-pmp/new-exam)に対応しています。ブラウザで動作し、既定では進捗をこの端末の localStorage に保存します。

## 学習計画

設定で目標試験日を入力します。既定は週9時間（平日1時間ずつ、週末合計4時間）です。試験日までの枠にタスクを割り振り、模試を期間の約55%と85%に置きます。98時間は計画用の目安です。資格要件確認3時間、研修35時間、申請8時間、ECO学習30時間、模試・復習18時間、受験準備4時間で構成します。模試の既定目標75%は学習用の目安です。

週次の計画累計・実績累計は試験までのチェック項目数を基準にし、全体進捗は合格後の更新項目も含めます。「今日から計画を作り直す」を選ぶと、当日の完了済み項目を基準に、残りを再配分します。同じ週に実行するタスクは週次計画で確認できます。

## 図版

リポジトリ初期状態に配布元のPNGはありませんでした。現在は各節の内容に合わせて作成したSVGを表示します。同じファイル名のPNGを追加した場合は、下記の `pngDiagrams` にその拡張子なしの名前を登録できます。PNGの読み込みに失敗した場合はSVGを表示します。

| 配置 | `assets/` の図版 |
| --- | --- |
| フェーズ1の進捗バーの下 | `01-eligibility.svg` |
| フェーズ2の進捗バーの下 | `02-training.svg` |
| フェーズ3の進捗バーの下 | `03-application.svg` |
| フェーズ4の進捗バーの下 | `04-learning-overview.svg` |
| フェーズ5の進捗バーの下 | `05-mock.svg` |
| フェーズ6の進捗バーの下 | `06-exam-renewal.svg` |
| フェーズ4のPeopleの説明の下 | `07-people.svg` |
| フェーズ4のProcessの説明の下 | `08-process.svg` |
| フェーズ4のBusiness Environmentの説明の下 | `09-business-environment.svg` |

## Firebase でPCとスマートフォンを同期する

1. Firebase Console でプロジェクトを作成し、Authentication のログイン方法で Google を有効にします。
2. Realtime Database を作成し、ルールに `firebase-rules.json` の内容を貼り付けて公開します。
3. Firebase にウェブアプリを追加し、その設定を `firebase-config.js` の `firebaseConfig` に貼ります。Realtime Database のURLを `databaseURL` に設定します。
4. `firebaseEnabled = true` に変更します。Authentication の承認済みドメインに GitHub Pages のホスト名（例 `masakasakasama.github.io`）を追加します。
5. 変更をGitHubへプッシュし、公開ページの設定から両端末で同じGoogleアカウントにログインします。

同期先は `/users/{uid}/pmp-roadmap` です。最初のログイン時に、その端末のログアウト中の進捗をアカウントに取り込みます。

## GitHub Pages で公開する

1. `pmp-roadmap` フォルダーの内容をリポジトリのルートへプッシュします。
2. GitHubの **Settings → Pages** で **Deploy from a branch** を選び、**main / (root)** を指定して保存します。
3. デプロイ完了後に **Settings → Pages** で公開URLを確認します。

ローカル確認はルートで `python3 -m http.server 8765` を実行し、`http://localhost:8765/` を開きます。
