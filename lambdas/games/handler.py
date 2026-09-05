import json
import os
from datetime import datetime, timezone
from decimal import Decimal

import boto3
from boto3.dynamodb.conditions import Key

TABLE_NAME = os.environ["TABLE_NAME"]

dynamodb = boto3.resource("dynamodb")
table = dynamodb.Table(TABLE_NAME)


def convert_decimals(obj):
    if isinstance(obj, list):
        return [convert_decimals(i) for i in obj]
    if isinstance(obj, dict):
        return {k: convert_decimals(v) for k, v in obj.items()}
    if isinstance(obj, Decimal):
        if obj % 1 == 0:
            return int(obj)
        return float(obj)
    return obj


def json_response(status_code: int, body: dict):
    return {
        "statusCode": status_code,
        "headers": {
            "Content-Type": "application/json"
        },
        "body": json.dumps(convert_decimals(body))
    }


def utc_now_iso():
    return datetime.now(timezone.utc).isoformat()


def get_user_id_from_event(event: dict) -> str:
    return event["requestContext"]["authorizer"]["jwt"]["claims"]["sub"]


def lambda_handler(event, context):
    try:
        user_id = get_user_id_from_event(event)
        method = event["requestContext"]["http"]["method"]

        if method == "GET":
            response = table.query(
                KeyConditionExpression=Key("PK").eq(f"USER#{user_id}") & Key("SK").begins_with("GAME#")
            )
            return json_response(200, {"items": response.get("Items", [])})

        if method == "POST":
            body = json.loads(event.get("body", "{}"))

            game_id = body["gameId"]
            title = body["title"]
            platform = body.get("platform", "Unknown")
            status = body.get("status", "backlog")
            rating = body.get("rating", 0)
            hours_played = body.get("hoursPlayed", 0)

            item = {
                "PK": f"USER#{user_id}",
                "SK": f"GAME#{game_id}",
                "entityType": "UserGame",
                "userId": user_id,
                "gameId": game_id,
                "title": title,
                "platform": platform,
                "status": status,
                "rating": rating,
                "hoursPlayed": hours_played,
                "createdAt": utc_now_iso()
            }

            table.put_item(Item=item)
            return json_response(201, item)

        return json_response(405, {"error": "Method not allowed"})

    except Exception as e:
        return json_response(500, {"error": str(e)})