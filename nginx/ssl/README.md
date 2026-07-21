# SSL Certificates

Place your SSL certificate files here for the optional `nginx` production profile:

- `fullchain.pem` — your certificate + intermediate chain
- `privkey.pem` — your private key

## Using Let's Encrypt (free, recommended)

```bash
sudo apt install certbot
sudo certbot certonly --standalone -d yourdomain.com
sudo cp /etc/letsencrypt/live/yourdomain.com/fullchain.pem ./nginx/ssl/
sudo cp /etc/letsencrypt/live/yourdomain.com/privkey.pem   ./nginx/ssl/
```

Then uncomment the HTTPS `server` block in `nginx/nginx.conf` and run:

```bash
docker compose --profile production up -d
```
