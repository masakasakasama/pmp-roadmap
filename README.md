# PMP 学習ロードマップ

日本語のPMP学習管理アプリです。2026年7月版の[PMI試験内容概要（ECO）](https://www.pmi.org/certifications/project-management-pmp/new-exam)に対応しています。ブラウザで動作し、既定では進捗をこの端末の localStorage に保存します。

画面下部の「ホーム」「教材」「図解」「演習」で切り替えます。「図解」では全体図とフェーズ別の図を直接開けます。右上の月・太陽ボタンでライトとダークを切り替えられます。初回は端末の表示設定に従い、変更後は選んだテーマをブラウザに保存します。

## 学習計画

設定で目標試験日を入力します。既定は週9時間（平日1時間ずつ、週末合計4時間）です。試験日までの枠にタスクを割り振り、模試を期間の約55%と85%に置きます。98時間は計画用の目安です。資格要件確認3時間、研修35時間、申請8時間、ECO学習30時間、模試・復習18時間、受験準備4時間で構成します。模試の既定目標75%は学習用の目安です。

週次の計画累計・実績累計は試験までのチェック項目数を基準にし、全体進捗は合格後の更新項目も含めます。「今日から計画を作り直す」を選ぶと、当日の完了済み項目を基準に、残りを再配分します。同じ週に実行するタスクは週次計画で確認できます。

## 学習教材と図版

トップの「学習を始める」から今週の最初の未完了単元へ進めます。「教材の目次」では、全フェーズの単元、ケース演習、学習全体図に移動できます。29のチェック項目には、図解、学習の要点、実践課題、解答付きセルフチェックを付けました。3つの試験ドメインには、[2026年版ECO（2026年8月11日改訂）](https://www.pmi.org/-/media/pmi/documents/public/pdf/certifications/pmp/pmp-examination-content-outline.pdf?rev=b8e1618215b74dfc926f5b406567f072)の全26タスク（人8、プロセス10、ビジネス環境8）に沿ったオリジナルの四択問題と解説があります。教材の問題で判断を練習し、試験前は2026年版の形式に沿った未見の通し模試で時間配分と弱点を確認してください。

SVGは計65枚です。細部は拡大しても鮮明に表示されます。各単元の資料はチェック項目の下から開けます。完了後はアーカイブの「教材を見直す」から再読できます。

| 配置 | `assets/` の図版 |
| --- | --- |
| 学習教材の最初に置く全体図 | `learning/overview.svg` |
| フェーズ1の進捗バーの下 | `01-eligibility.svg` |
| フェーズ2の進捗バーの下 | `02-training.svg` |
| フェーズ3の進捗バーの下 | `03-application.svg` |
| フェーズ4の進捗バーの下 | `04-learning-overview.svg` |
| フェーズ5の進捗バーの下 | `05-mock.svg` |
| フェーズ6の進捗バーの下 | `06-exam-renewal.svg` |
| フェーズ4のPeopleの説明の下 | `07-people.svg` |
| フェーズ4のProcessの説明の下 | `08-process.svg` |
| フェーズ4のBusiness Environmentの説明の下 | `09-business-environment.svg` |
| チェック項目ごとの29枚 | `learning/{タスクID}.svg` |
| ECOタスクごとの26枚 | `learning/people-01.svg`〜`people-08.svg`、`process-01.svg`〜`process-10.svg`、`business-01.svg`〜`business-08.svg` |

SVGの説明文と学習本文・設問は `study-content.js`、教材の表示は `study.js` にあります。配布元のPNGはリポジトリにありません。既存9図については、同じ名前のPNGを追加して `app.js` の `pngDiagrams` に登録すると、読み込みに失敗した場合にSVGへ切り替わります。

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
