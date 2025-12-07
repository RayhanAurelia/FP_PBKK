#!/bin/bash

# Test Upload Recipe Image Script
# Gunakan script ini untuk test upload gambar dengan benar

echo "================================"
echo "RECIPE IMAGE UPLOAD TEST"
echo "================================"
echo ""

# 1. Login dulu untuk dapat token
echo "Step 1: Login..."
LOGIN_RESPONSE=$(curl -s -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"identifier":"admin@recipehub.com","password":"password123"}')

TOKEN=$(echo $LOGIN_RESPONSE | grep -o '"accessToken":"[^"]*' | cut -d'"' -f4)

if [ -z "$TOKEN" ]; then
  echo "❌ Login failed. Response:"
  echo $LOGIN_RESPONSE
  exit 1
fi

echo "✅ Login success!"
echo "Token: ${TOKEN:0:50}..."
echo ""

# 2. Get first recipe ID
echo "Step 2: Getting first recipe..."
RECIPES_RESPONSE=$(curl -s http://localhost:3000/recipes?page=1&limit=1)
RECIPE_ID=$(echo $RECIPES_RESPONSE | grep -o '"id":"[^"]*' | head -1 | cut -d'"' -f4)

if [ -z "$RECIPE_ID" ]; then
  echo "❌ No recipes found. Response:"
  echo $RECIPES_RESPONSE
  exit 1
fi

echo "✅ Recipe ID: $RECIPE_ID"
echo ""

# 3. Upload image using CORRECT endpoint
echo "Step 3: Uploading image to recipe..."
echo "Using endpoint: POST /upload/recipes/$RECIPE_ID/image"
echo ""

# Cek apakah ada file test
TEST_IMAGE="test-images/test.txt"
if [ ! -f "$TEST_IMAGE" ]; then
  echo "Creating test file..."
  mkdir -p test-images
  echo "This is a test file" > $TEST_IMAGE
fi

UPLOAD_RESPONSE=$(curl -s -X POST "http://localhost:3000/upload/recipes/$RECIPE_ID/image" \
  -H "Authorization: Bearer $TOKEN" \
  -F "image=@$TEST_IMAGE")

echo "Response:"
echo $UPLOAD_RESPONSE | jq . 2>/dev/null || echo $UPLOAD_RESPONSE
echo ""

# 4. Verify - check if image was saved to database
echo "Step 4: Verifying upload..."
IMAGES_RESPONSE=$(curl -s "http://localhost:3000/upload/recipes/$RECIPE_ID/images")
IMAGE_COUNT=$(echo $IMAGES_RESPONSE | grep -o '"id"' | wc -l)

echo "Images for this recipe: $IMAGE_COUNT"
echo ""

if [ "$IMAGE_COUNT" -gt "0" ]; then
  echo "✅ SUCCESS! Image saved to database!"
  echo ""
  echo "Images:"
  echo $IMAGES_RESPONSE | jq . 2>/dev/null || echo $IMAGES_RESPONSE
else
  echo "❌ FAILED! Image not saved to database."
  echo "Response:"
  echo $IMAGES_RESPONSE
fi

echo ""
echo "================================"
echo "Test completed!"
echo "================================"
