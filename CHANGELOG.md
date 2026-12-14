# Changelog

Each version has English and Japanese notes written for users, so a block can be copied into the Chrome Web Store listing as is. Keep library and tool names out of these notes: the store treats them as keyword spam.

各バージョンに、ユーザー向けの英語と日本語のリリースノートがあります。Chrome ウェブストアの掲載情報にそのまま貼り付けられます。ストアではキーワードスパムとみなされるため、ライブラリ名やツール名は書かないでください。

## [0.3.0] - 2026-12-14

### English

**Added**
- Bypass list: sites you add in Settings always connect directly, whichever PAC is active (#5). "example.com" also covers its subdomains; wildcards like "*.local" work too.
- Toolbar badge: the extension icon shows the active PAC's initial in its tag colour, "OFF" on sites in the bypass list, and nothing for System Default.

**Fixed**
- Pasting multi-line code into the PAC editor no longer splits it into separate blocks.
- A PAC can be saved even when its proxy server is unreachable; only a broken PAC script blocks saving.
- Fixed an editor issue that could cause problems when editing a text PAC.

### 日本語

**追加**
- 除外リスト：設定画面で登録したサイトは、どの PAC を使っていても常に直接接続します (#5)。「example.com」はサブドメインも含みます。「*.local」のようなワイルドカードも使えます。
- ツールバーのバッジ：拡張機能のアイコンに使用中の PAC の頭文字をタグの色で表示します。除外リストのサイトでは「OFF」を表示し、System Default では何も表示しません。

**修正**
- 複数行のコードを PAC エディタに貼り付けても、複数のブロックに分割されなくなりました。
- プロキシサーバーに接続できない場合でも PAC を保存できるようになりました。保存できないのは PAC スクリプト自体に問題がある場合だけです。
- テキスト PAC の編集時に問題が起きることがあるエディタの不具合を修正しました。

## [0.2.6] - 2026-12-14

Not published to the Chrome Web Store; these changes ship in 0.3.0.
Chrome ウェブストアでは公開されていません。これらの変更は 0.3.0 に含まれています。

### English

**Fixed**
- Text editor: the cursor no longer jumps to the end on every keystroke when the PAC contains "&", "<" or ">" (#8).
- Changes to the active PAC are now saved without switching to System Default first, and renaming it keeps it active (#9).

**Changed**
- Updated internal libraries for stability and security.

### 日本語

**修正**
- テキストエディタ：PAC に「&」「<」「>」が含まれていても、入力のたびにカーソルが末尾へ移動しなくなりました (#8)。
- 使用中の PAC の変更が、System Default に切り替えなくても保存されるようになりました。名前を変更しても使用中のままです (#9)。

**変更**
- 安定性とセキュリティ向上のため、内部ライブラリを更新しました。

## [0.2.5] - 2026-05-26

### English

**Added**
- PAC check: verifies that a PAC configuration is valid before it is saved.
- Shows your current public IP address.

### 日本語

**追加**
- PAC チェック：保存する前に PAC の設定が正しいかどうかを確認します。
- 現在のグローバル IP アドレスを表示します。

## [0.2.4] - 2026-05-25

### English

**Added**
- BirdProxies referral link.

**Changed**
- Updated internal libraries.

### 日本語

**追加**
- BirdProxies の紹介リンクを追加しました。

**変更**
- 内部ライブラリを更新しました。
