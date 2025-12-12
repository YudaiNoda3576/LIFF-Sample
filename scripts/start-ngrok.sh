#!/bin/bash

# ngrok起動スクリプト for LIFF Application
# このスクリプトはフロントエンドとAPIの両方のngrokトンネルを起動します

echo "========================================="
echo "  LIFF Application - ngrok Setup"
echo "========================================="
echo ""

# ngrokのインストール確認
if ! command -v ngrok &> /dev/null; then
    echo "❌ ngrokがインストールされていません。"
    echo ""
    echo "インストール方法:"
    echo "  macOS: brew install ngrok"
    echo "  Linux: snap install ngrok"
    echo "  または https://ngrok.com/download からダウンロード"
    echo ""
    exit 1
fi

# ngrok認証確認
if [ ! -f ~/.ngrok2/ngrok.yml ] && [ ! -f ~/Library/Application\ Support/ngrok/ngrok.yml ]; then
    echo "⚠️  ngrokの認証が必要です。"
    echo ""
    echo "以下のコマンドで認証してください:"
    echo "  ngrok authtoken YOUR_AUTH_TOKEN"
    echo ""
    echo "Auth Tokenは https://dashboard.ngrok.com/get-started/your-authtoken で取得できます"
    echo ""
    exit 1
fi

echo "どのサービスのngrokトンネルを起動しますか？"
echo ""
echo "1) フロントエンド (ポート 5173)"
echo "2) API (ポート 3000)"
echo "3) 両方（フロントエンド → API の順で起動）"
echo ""
read -p "選択 (1-3): " choice

case $choice in
    1)
        echo ""
        echo "📡 フロントエンド用ngrokトンネルを起動中..."
        echo "   ポート: 5173"
        echo ""
        ngrok http 5173
        ;;
    2)
        echo ""
        echo "📡 API用ngrokトンネルを起動中..."
        echo "   ポート: 3000"
        echo ""
        ngrok http 3000
        ;;
    3)
        echo ""
        echo "⚠️  両方を起動するには、2つのターミナルで別々に実行してください:"
        echo ""
        echo "ターミナル1:"
        echo "  npm run ngrok:frontend"
        echo "  または"
        echo "  ngrok http 5173"
        echo ""
        echo "ターミナル2:"
        echo "  npm run ngrok:api"
        echo "  または"
        echo "  ngrok http 3000"
        echo ""
        echo "========================================="
        echo "📋 設定手順"
        echo "========================================="
        echo ""
        echo "1. 上記のコマンドでngrokを起動"
        echo "2. 表示されたURLをコピー"
        echo "3. .env ファイルを更新:"
        echo "   VITE_API_URL=https://your-api-ngrok-url"
        echo ""
        echo "4. フロントエンドコンテナを再起動:"
        echo "   docker-compose -f docker-compose.dev.yml restart frontend"
        echo ""
        echo "5. LINE Developers Console で LIFF Endpoint URL を更新:"
        echo "   https://your-frontend-ngrok-url"
        echo ""
        ;;
    *)
        echo "無効な選択です。"
        exit 1
        ;;
esac
