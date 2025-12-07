# LIFF TODO App

LINEログイン機能を持つTODOアプリケーション。React + Vite（フロントエンド）とRuby on Rails 7 API（バックエンド）で構築されています。

## 技術スタック

### フロントエンド
- React 19.2
- TypeScript
- Vite 7.2
- LIFF SDK 2.27
- ngrok（開発用）

### バックエンド
- Ruby 3.0.3
- Rails 7.0
- PostgreSQL 16
- Docker & Docker Compose

## プロジェクト構成

```
LIFF-Sample/
├── src/                    # フロントエンド（Vite + React）
│   ├── components/
│   │   └── TodoList.tsx
│   ├── services/
│   │   └── api.ts
│   └── App.tsx
├── api/                    # バックエンド（Rails API）
│   ├── app/
│   │   ├── controllers/
│   │   ├── models/
│   │   └── services/
│   ├── config/
│   └── db/
├── docker-compose.yml
├── vite.config.ts
└── .env
```

## セットアップ

### 1. 環境変数の設定

#### ルートディレクトリ (`.env`)
```bash
VITE_LIFF_ID=your-liff-id
VITE_API_URL=http://localhost:3000
LINE_CHANNEL_ID=your-line-channel-id
```

#### APIディレクトリ (`api/.env`)
```bash
LINE_CHANNEL_ID=your-line-channel-id
DATABASE_URL=postgres://postgres:postgres@db:5432/liff_todo_development
RAILS_ENV=development
```

**LINE Channel IDの取得方法:**
1. [LINE Developers Console](https://developers.line.biz/console/) にアクセス
2. プロバイダーとチャネルを作成
3. チャネル基本設定からChannel IDをコピー

### 2. データベースのセットアップ

```bash
# Dockerコンテナを起動
docker-compose up -d

# データベース作成とマイグレーション
docker-compose exec api rails db:create db:migrate
```

### 3. 依存関係のインストール

```bash
# フロントエンド
npm install

# バックエンド（既にDockerで実行済み）
# docker-compose exec api bundle install
```

## 起動方法

### ターミナル1: バックエンド（Docker）

```bash
docker-compose up
```

Rails APIサーバーが `http://localhost:3000` で起動します。

### ターミナル2: フロントエンド

```bash
npm run dev
```

開発サーバーが `http://localhost:5173` で起動します。

### ターミナル3: ngrok

LIFFアプリはHTTPS URLが必要なため、ngrokを使用します。

```bash
ngrok http 5173
```

ngrokのHTTPS URL（例: `https://xxxx.ngrok-free.app`）をLINE Developers ConsoleのLIFF Endpoint URLに設定してください。

## API エンドポイント

### 認証
- `POST /api/v1/auth/login` - LINE ID Token検証とJWT発行

### TODO
- `GET /api/v1/todos` - TODO一覧取得
- `POST /api/v1/todos` - TODO作成
- `PATCH /api/v1/todos/:id` - TODO更新
- `DELETE /api/v1/todos/:id` - TODO削除

## 開発フロー

1. **LIFFアプリでアクセス**
   - ngrokのURLにアクセス
   - LINEログインが実行される

2. **認証フロー**
   - LIFF SDKがID Tokenを取得
   - フロントエンドがID TokenをバックエンドAPIに送信
   - バックエンドがLINE APIでID Tokenを検証
   - JWTトークンを発行してフロントエンドに返却

3. **TODO操作**
   - すべてのTODO APIリクエストにJWTトークンを付与
   - バックエンドでJWT検証後、ユーザーのTODOを操作

## データベーススキーマ

### users
| Column | Type | Description |
|--------|------|-------------|
| id | integer | Primary Key |
| line_user_id | string | LINE User ID (unique) |
| display_name | string | 表示名 |
| picture_url | string | プロフィール画像URL |

### todos
| Column | Type | Description |
|--------|------|-------------|
| id | integer | Primary Key |
| user_id | integer | Foreign Key (users) |
| title | string | TODOタイトル |
| completed | boolean | 完了状態 (default: false) |

## トラブルシューティング

### ngrokで"Blocked request"エラー

`vite.config.ts`の`server.allowedHosts`に`.ngrok-free.app`が設定されていることを確認してください。

### バックエンドに接続できない

1. Docker コンテナが起動しているか確認: `docker-compose ps`
2. Rails ログを確認: `docker-compose logs api`
3. CORS設定を確認: `api/config/initializers/cors.rb`

### LINE ログインが失敗する

**症状**: 「Backend login failed」または「Login failed」エラーが表示される

**原因と解決方法**:

1. **LINE_CHANNEL_IDが未設定またはプレースホルダーのまま**
   - `.env`と`api/.env`の両方で`LINE_CHANNEL_ID`を実際のChannel IDに更新
   - Channel IDはLIFF IDの「-」より前の数字部分（例: LIFF ID が `2008645747-yPALkrla` の場合、Channel ID は `2008645747`）
   - 更新後は`docker-compose restart api`でAPIコンテナを再起動

2. LIFF Endpoint URLがngrokのURLと一致していない
   - LINE Developers ConsoleでLIFF Endpoint URLを確認
   - ngrokのHTTPS URL（例: `https://xxxx.ngrok-free.app`）と一致させる

3. LIFF IDが正しくない
   - `.env`の`VITE_LIFF_ID`を確認
   - LINE Developers ConsoleのLIFF設定から正しいIDをコピー

## ライセンス

MIT
