import json
import os
from datetime import datetime, timezone

import boto3

TABLE_NAME = os.environ["TABLE_NAME"]

dynamodb = boto3.resource("dynamodb")
table = dynamodb.Table(TABLE_NAME)


def json_response(status_code: int, body: dict):
    return {
        "statusCode": status_code,
        "headers": {
            "Content-Type": "application/json"
        },
        "body": json.dumps(body)
    }


def utc_now_iso():
    return datetime.now(timezone.utc).isoformat()


def get_user_id_from_event(event: dict) -> str:
    claims = (
        event.get("requestContext", {})
        .get("authorizer", {})
        .get("jwt", {})
        .get("claims", {})
    )
    return claims["sub"]


def get_email_from_event(event: dict) -> str | None:
    claims = (
        event.get("requestContext", {})
        .get("authorizer", {})
        .get("jwt", {})
        .get("claims", {})
    )
    return claims.get("email")


def get_user_profile(user_id: str):
    response = table.get_item(
        Key={
            "PK": f"USER#{user_id}",
            "SK": "PROFILE"
        }
    )
    return response.get("Item")


def create_user_profile(user_id: str, email: str, username: str, created_at: str):
    table.put_item(
        Item={
            "PK": f"USER#{user_id}",
            "SK": "PROFILE",
            "entityType": "UserProfile",
            "userId": user_id,
            "email": email,
            "username": username,
            "createdAt": created_at
        }
    )


def lambda_handler(event, context):
    try:
        user_id = get_user_id_from_event(event)
        email = get_email_from_event(event) or "unknown@example.com"

        profile = get_user_profile(user_id)

        if not profile:
            username = email.split("@")[0]
            create_user_profile(
                user_id=user_id,
                email=email,
                username=username,
                created_at=utc_now_iso()
            )
            profile = get_user_profile(user_id)

        return json_response(200, profile)

    except Exception as e:
        return json_response(500, {"error": str(e)})