#!/bin/bash

TOKEN=$1
API=$2

echo "---- GET /me ----"
curl -H "Authorization: Bearer $TOKEN" $API/me
echo ""

echo "---- GET /me/games ----"
curl -H "Authorization: Bearer $TOKEN" $API/me/games
echo ""

echo "---- POST /reviews ----"
curl -X POST \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "gameId": "game1",
    "title": "Amazing game",
    "body": "One of the best RPGs ever.",
    "rating": 9
  }' \
  $API/reviews
echo ""

echo "---- GET /games/game1/reviews ----"
curl -H "Authorization: Bearer $TOKEN" \
$API/games/game1/reviews
echo ""