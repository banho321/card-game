# 🎴 Card Drawing App

Ứng dụng bốc bài với giao diện đẹp và animation, được xây dựng bằng React, Node.js và SQLite.

## ✨ Tính năng

### V1.0 (Hiện tại)
- 🎯 Bốc bài ngẫu nhiên với animation đẹp mắt
- 📊 Lưu lịch sử bốc bài theo session
- 👥 Hỗ trợ nhiều người chơi cùng lúc
- 🎨 Giao diện responsive với animation mượt mà
- 📱 Tương thích mobile và desktop
- 🎲 Hiệu ứng âm thanh và visual effects

### V2.0 (Tương lai)
- 🔐 Hệ thống đăng nhập/đăng ký
- 👥 Tạo nhóm chơi chung
- 🏆 Bảng xếp hạng và thành tích
- ⚙️ Admin panel quản lý nội dung
- 📤 Import/Export dữ liệu
- 🎮 Chế độ chơi đặc biệt

## 🛠️ Tech Stack

- **Frontend**: React 18 + TypeScript + Framer Motion
- **Backend**: Node.js + Express
- **Database**: SQLite (nhẹ, phù hợp máy yếu)
- **Styling**: Tailwind CSS
- **Deployment**: Cloudflare Tunnel

## 🚀 Cài đặt và Chạy

### Phương pháp 1: Docker Compose (Khuyến nghị)

#### Yêu cầu hệ thống
- Docker Desktop
- Docker Compose

#### Chạy ứng dụng
```bash
# Production mode (mặc định)
./scripts/docker-start.sh prod
# hoặc trên Windows
scripts\docker-start.bat prod

# Development mode với hot reload
./scripts/docker-start.sh dev
# hoặc trên Windows
scripts\docker-start.bat dev

# Hoặc chạy trực tiếp
docker-compose up --build
```

#### Truy cập ứng dụng
- **Production**: http://localhost:5000
- **Development**: 
  - Frontend: http://localhost:3000
  - Backend: http://localhost:5000/api

#### Quản lý container
```bash
# Xem logs
docker-compose logs -f

# Dừng ứng dụng
docker-compose down

# Rebuild và restart
docker-compose up --build --force-recreate
```

### Phương pháp 2: Local Development

#### Yêu cầu hệ thống
- Node.js 16+ 
- npm hoặc yarn

#### Bước 1: Clone và cài đặt dependencies
```bash
git clone <repository-url>
cd Card
npm run install-all
```

#### Bước 2: Chạy ứng dụng
```bash
# Chạy cả frontend và backend
npm run dev

# Hoặc chạy riêng lẻ
npm run server    # Backend (port 5000)
npm run client    # Frontend (port 3000)
```

#### Bước 3: Truy cập ứng dụng
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000/api

## 📁 Cấu trúc Project

```
Card/
├── server/                 # Backend Node.js
│   └── index.js           # Server chính
├── client/                # Frontend React
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── types/         # TypeScript types
│   │   └── App.tsx        # Component chính
│   └── public/            # Static files
├── database/              # SQLite database
├── scripts/               # Docker scripts
│   ├── docker-start.sh    # Linux/Mac script
│   └── docker-start.bat   # Windows script
├── docker-compose.yml     # Docker Compose config
├── docker-compose.override.yml  # Development overrides
├── docker-compose.prod.yml      # Production config
├── Dockerfile             # Production Dockerfile
├── Dockerfile.dev         # Development Dockerfile
├── package.json           # Root dependencies
└── README.md
```

## 🗄️ Database Schema

### Bảng `cards`
```sql
CREATE TABLE cards (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  description TEXT,
  image_url TEXT,
  category TEXT,
  rarity TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

### Bảng `drawing_history`
```sql
CREATE TABLE drawing_history (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  session_id TEXT NOT NULL,
  card_id INTEGER NOT NULL,
  drawn_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  player_name TEXT,
  FOREIGN KEY (card_id) REFERENCES cards (id)
);
```

## 🔌 API Endpoints

### Cards
- `GET /api/cards` - Lấy danh sách tất cả lá bài
- `POST /api/draw` - Bốc một lá bài ngẫu nhiên
- `GET /api/history` - Lấy lịch sử bốc bài

### Admin (Tương lai)
- `GET /api/admin/cards` - Quản lý lá bài
- `POST /api/admin/cards` - Thêm lá bài mới

## 🌐 Deployment

### Phương pháp 1: Docker với Cloudflare Tunnel

#### Bước 1: Cài đặt Cloudflare Tunnel
```bash
# Tải cloudflared từ https://developers.cloudflare.com/cloudflare-one/connections/connect-apps/install-and-setup/installation/
```

#### Bước 2: Tạo tunnel
```bash
cloudflared tunnel create card-app
```

#### Bước 3: Cấu hình tunnel
Tạo file `config.yml`:
```yaml
tunnel: <your-tunnel-id>
credentials-file: /path/to/credentials.json

ingress:
  - hostname: your-domain.com
    service: http://localhost:5000
  - service: http_status:404
```

#### Bước 4: Chạy ứng dụng với Docker
```bash
# Chạy ứng dụng
docker-compose up -d

# Chạy tunnel
cloudflared tunnel run card-app
```

### Phương pháp 2: Docker trên VPS

#### Bước 1: Cài đặt Docker trên VPS
```bash
# Ubuntu/Debian
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo usermod -aG docker $USER

# Cài đặt Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/download/v2.20.0/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose
```

#### Bước 2: Deploy ứng dụng
```bash
# Clone repository
git clone <your-repo>
cd Card

# Chạy ứng dụng
docker-compose -f docker-compose.yml -f docker-compose.prod.yml up -d

# Cấu hình reverse proxy (nginx)
sudo apt install nginx
sudo nano /etc/nginx/sites-available/card-app
```

#### Bước 3: Cấu hình Nginx
```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

#### Bước 4: Kích hoạt site
```bash
sudo ln -s /etc/nginx/sites-available/card-app /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

## 🎨 Customization

### Thêm lá bài mới
1. Truy cập database SQLite: `database/cards.db`
2. Thêm vào bảng `cards`:
```sql
INSERT INTO cards (name, description, category, rarity) 
VALUES ('Tên lá bài', 'Mô tả', 'Category', 'Rarity');
```

### Thay đổi giao diện
- Chỉnh sửa components trong `client/src/components/`
- Cập nhật styles trong `client/src/App.css`
- Cấu hình Tailwind trong `client/tailwind.config.js`

## 🤝 Đóng góp

1. Fork project
2. Tạo feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Tạo Pull Request

## 📝 License

MIT License - xem file [LICENSE](LICENSE) để biết thêm chi tiết.

## 🆘 Hỗ trợ

Nếu gặp vấn đề, vui lòng:
1. Kiểm tra console để xem lỗi
2. Đảm bảo Node.js và npm đã cài đặt
3. Kiểm tra port 3000 và 5000 không bị chiếm
4. Tạo issue trên GitHub

## 🎯 Roadmap

- [ ] Hệ thống authentication
- [ ] Multiplayer rooms
- [ ] Admin dashboard
- [ ] Card collection system
- [ ] Achievement system
- [ ] Mobile app
- [ ] Real-time notifications
