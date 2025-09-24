#!/usr/bin/env bash
# Build & push Docker images for frontend, backend, worker
# Requires DOCKERHUB_USER and DOCKERHUB_TOKEN env vars, and docker login done.
set -e
TAG=${1:-latest}
IMAGE_PREFIX=${DOCKERHUB_USER:-youruser}/product-data-explorer
echo "Building images with tag $TAG and prefix $IMAGE_PREFIX"

docker build -t $IMAGE_PREFIX-backend:$TAG ./backend
docker build -t $IMAGE_PREFIX-frontend:$TAG ./frontend
docker build -t $IMAGE_PREFIX-worker:$TAG ./worker

echo "Pushing..."
docker push $IMAGE_PREFIX-backend:$TAG
docker push $IMAGE_PREFIX-frontend:$TAG
docker push $IMAGE_PREFIX-worker:$TAG

echo "Done."
