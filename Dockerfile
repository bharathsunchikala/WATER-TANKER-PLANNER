# Step 1: build the website
FROM node:24-slim AS website
WORKDIR /website
COPY website/package.json website/package-lock.json ./
RUN npm ci
COPY website/ ./
RUN npm run build

# Step 2: the Python app, with the built website inside
FROM python:3.14-slim
WORKDIR /srv
COPY requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt
COPY app/ app/
COPY --from=website /website/dist website/dist
RUN useradd --system planner
USER planner
# No access log, because it would keep the visitors' addresses and the residents' private links.
# Only Caddy can reach this port, and it always sends the visitor's real address.
CMD ["uvicorn", "app.api:create_app", "--factory", "--host", "0.0.0.0", "--port", "8000", "--no-access-log", "--proxy-headers", "--forwarded-allow-ips", "*"]
