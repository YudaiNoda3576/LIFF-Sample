# ngrok検証ガイド

このガイドでは、Docker環境でLIFFアプリケーションをngrokで公開し、LINEアプリから検証する手順を説明します。

## 目次

1. [前提条件](#前提条件)
2. [セットアップ手順](#セットアップ手順)
3. [ngrokトンネル起動](#ngrokトンネル起動)
4. [環境変数設定](#環境変数設定)
5. [LINE Developers Console設定](#line-developers-console設定)
6. [動作確認](#動作確認)
7. [トラブルシューティング](#トラブルシューティング)

## 前提条件

### 必要なツール

- Docker Desktop
- ngrok（インストール方法は下記参照）
- LINE Developers アカウント

### ngrokのインストール

#### macOS
```bash
brew install ngrok
```

#### Linux
```bash
snap install ngrok
```

#### Windows
[ngrok公式サイト](https://ngrok.com/download)からダウンロード

### ngrok認証

1. [ngrok Dashboard](https://dashboard.ngrok.com/get-started/setup)にアクセス
2. Authtokenをコピー
3. ターミナルで認証:
```bash
ngrok authtoken YOUR_AUTH_TOKEN
```

## セットアップ手順

### ステップ1: 環境変数ファイルの準備

`.env.ngrok`ファイルをコピーして`.env`として保存:

```bash
cp .env.ngrok .env
```

`.env`ファイルを編集し、LIFF IDとLINE Channel IDを設定:

```env
VITE_LIFF_ID=your-actual-liff-id
VITE_API_URL=http://localhost:3000  # 後でngrok URLに更新
LINE_CHANNEL_ID=your-actual-channel-id
```

### ステップ2: Docker環境起動

開発環境用のdocker-composeで起動:

```bash
# オプション1: npmスクリプトを使用
npm run dev:docker

# オプション2: 直接docker-composeコマンドを使用
docker-compose -f docker-compose.dev.yml up --build
```

起動完了後、以下のサービスが利用可能になります:
- フロントエンド: http://localhost:5173
- API: http://localhost:3000
- DB: localhost:5432

## ngrokトンネル起動

ngrokで2つのトンネルを起動する必要があります:
1. フロントエンド用（ポート5173）
2. API用（ポート3000）

### 方法1: 対話型スクリプトを使用（推奨）

```bash
npm run ngrok
```

画面の指示に従ってフロントエンドまたはAPIを選択します。

### 方法2: 個別に起動

#### ターミナル1: フロントエンド用ngrok

```bash
npm run ngrok:frontend
# または
ngrok http 5173
```

表示されたURL例:
```
Forwarding    https://xxxx-frontend-ngrok-free.app -> http://localhost:5173
```

#### ターミナル2: API用ngrok（別のターミナルで起動）

```bash
npm run ngrok:api
# または
ngrok http 3000
```

表示されたURL例:
```
Forwarding    https://yyyy-api-ngrok-free.app -> http://localhost:3000
```

## 環境変数設定

ngrok URLを取得したら、`.env`ファイルを更新します。

### 例

```env
VITE_LIFF_ID=2008645747-yPALkrla
VITE_API_URL=https://yyyy-api-ngrok-free.app
LINE_CHANNEL_ID=2008645747
```

### フロントエンドコンテナの再起動

環境変数を更新したら、フロントエンドコンテナを再起動:

```bash
docker-compose -f docker-compose.dev.yml restart frontend
```

または、すべてのコンテナを再起動:

```bash
docker-compose -f docker-compose.dev.yml down
docker-compose -f docker-compose.dev.yml up
```

## LINE Developers Console設定

1. [LINE Developers Console](https://developers.line.biz/)にアクセス
2. プロバイダー → チャネル → LIFF を選択
3. LIFFアプリの設定を更新:
   - **Endpoint URL**: フロントエンド用ngrok URL（例: `https://xxxx-frontend-ngrok-free.app`）
   - **Scope**: 必要なスコープを選択（例: profile, openid）

4. 「Update」をクリックして保存

## 動作確認

### ステップ1: LIFF URLを取得

LINE Developers ConsoleのLIFFアプリ設定ページで、LIFF URLをコピーします:

```
https://liff.line.me/YOUR-LIFF-ID
```

### ステップ2: LINEアプリで開く

1. LINEアプリのトークルームでLIFF URLを送信
2. URLをタップして開く
3. LINEログインを求められた場合は許可

### ステップ3: 動作確認

- LIFFアプリが正常に起動するか確認
- APIとの通信が正常に行われるか確認
- TODOの作成・更新・削除などの機能をテスト

## トラブルシューティング

### 1. ngrokトンネルが起動しない

**エラー**: `command not found: ngrok`

**解決策**:
```bash
# macOS
brew install ngrok

# Linux
snap install ngrok
```

### 2. ngrok認証エラー

**エラー**: `ERROR:  authentication failed`

**解決策**:
```bash
ngrok authtoken YOUR_AUTH_TOKEN
```

### 3. フロントエンドからAPIに接続できない

**症状**: ネットワークエラー、CORS エラー

**確認ポイント**:
1. `.env`ファイルの`VITE_API_URL`がngrok API URLに正しく設定されているか
2. フロントエンドコンテナを再起動したか
3. APIのngrokトンネルが起動しているか

**解決策**:
```bash
# 環境変数を確認
cat .env

# フロントエンドコンテナを再起動
docker-compose -f docker-compose.dev.yml restart frontend

# ログを確認
docker-compose -f docker-compose.dev.yml logs frontend
```

### 4. LIFFアプリが起動しない

**症状**: "LIFF init failed" エラー

**確認ポイント**:
1. LINE Developers ConsoleのEndpoint URLが正しいか
2. LIFF IDが正しく設定されているか
3. ngrokトンネルが起動しているか

**解決策**:
```bash
# フロントエンドのログを確認
docker-compose -f docker-compose.dev.yml logs -f frontend

# 環境変数を確認
docker-compose -f docker-compose.dev.yml exec frontend printenv | grep VITE
```

### 5. ngrok無料プランの制限

ngrok無料プランでは、同時に2つのトンネルまでしか起動できません。

**解決策**:
- 不要なngrokトンネルを停止
- または有料プランにアップグレード

### 6. "Visit Site"ボタンが表示される（ngrok無料プラン）

ngrok無料プランでは、最初にngrokの警告ページが表示されます。

**解決策**:
- "Visit Site"ボタンをクリック
- または有料プランにアップグレード

### 7. ホットリロードが効かない

**症状**: ソースコード変更が反映されない

**確認ポイント**:
1. ボリュームマウントが正しく設定されているか
2. Dockerコンテナが開発モードで起動しているか

**解決策**:
```bash
# コンテナを再起動
docker-compose -f docker-compose.dev.yml restart frontend

# または完全に再ビルド
docker-compose -f docker-compose.dev.yml down
docker-compose -f docker-compose.dev.yml up --build
```

## 開発フロー

通常の開発フローは以下の通りです:

1. Docker環境を起動: `npm run dev:docker`
2. ngrokトンネルを起動（2つのターミナル）
   - `npm run ngrok:frontend`
   - `npm run ngrok:api`
3. `.env`ファイルでngrok URLを設定
4. フロントエンドコンテナを再起動
5. LINE Developers ConsoleでEndpoint URLを更新
6. LINEアプリで動作確認
7. コード変更 → 自動リロード → 確認のサイクル

## 注意事項

- ngrok URLは一時的なものです。ngrokを再起動するたびにURLが変わります
- ngrok無料プランでは2つのトンネルまで同時起動可能です
- 本番環境では独自ドメインとHTTPS証明書を使用してください
- ngrok URLを他の人に共有する場合は注意してください（一時的な検証用途のみ）

## 参考リンク

- [ngrok公式ドキュメント](https://ngrok.com/docs)
- [LINE LIFF公式ドキュメント](https://developers.line.biz/ja/docs/liff/)
- [Docker Compose公式ドキュメント](https://docs.docker.com/compose/)
