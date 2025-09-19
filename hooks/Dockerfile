# --- Stage 1: Build the React Frontend ---
FROM node:18-alpine AS builder

WORKDIR /app

# Copy package.json and lock files
COPY package.json package-lock.json ./

# Install dependencies
RUN npm install

# Copy the rest of the frontend source code
COPY . .

# Build the static files
RUN npm run build

# --- Stage 2: Build the Python Backend ---
FROM python:3.10-slim

WORKDIR /app

# Install Python dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy the Python application code
COPY ./apps ./apps

# Copy the built frontend from the 'builder' stage
COPY --from=builder /app/dist ./dist

EXPOSE 8000

CMD ["uvicorn", "apps.api.main:app", "--host", "0.0.0.0", "--port", "8000"]